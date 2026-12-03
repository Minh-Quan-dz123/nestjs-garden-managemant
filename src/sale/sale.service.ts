import { PrismaService } from "../prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import { PostSaleDto } from "./dto/postSale.dto";
import { Prisma } from "../../generated/prisma/client";

import {NotFoundException, ForbiddenException, BadRequestException, ConflictException } from "@nestjs/common";

// model Sale {
//   id          Int      @id @default(autoincrement())
//   quantity    Int      @default(0)
//   totalAmount Decimal? @db.Decimal(18, 2)
//   unitPrice   Decimal  @db.Decimal(18, 2)
//   soldAt      DateTime @default(now()) // thời điểm tạo giao dịch mua bán này
//   vegetableId Int
//   gardenId    Int

//   vegetables Vegetable @relation(fields: [vegetableId], references: [id])
//   garden     Garden    @relation(fields: [gardenId], references: [id])
// }

// có thêm hành vi mua hàng

@Injectable()
export class SaleService
{
    constructor(private readonly prismaService: PrismaService) {}

    async create(userId: number, dto: PostSaleDto)
    {
        // 1. kiểm tra quyền sở hữu (chỉ user đó)
        // 2. kiểm tra theo quy trình dưới đây
        // giả sử vegetable có tổng nhập vào là x, và đã bán là y, => còn lại z = x-y
        // x > 0 và y mặc định là 0 hoặc dương
        // khi có 1 postSale tới, ta kiểm tra
        // 2.1. so sánh: z >= quanity

        // 3. tạo sale
        // 4. cập nhật soldQuantity tự động cho Vegetable

        // B1. kiểm tra owner
        const veg = await this.prismaService.vegetable.findUnique({
            where: {id: dto.vegetableId},
            include: {
                garden: {
                    select: {
                        ownerId: true
                    }
                },
                currentPrice: true // để yêu cầu Prisma lấy thêm bản ghi Price mà Vegetable đang tham chiếu tới thông qua currentPriceId.
            }
        });

        if(!veg) throw new NotFoundException('Không tìm lấy loại rau này hoặc vườn này')
        if(veg.garden.ownerId !== userId) throw new ForbiddenException('Bạn không có quyền thực hiện');

        // B2. kiểm tra điều kiện để bán
        if(veg.importQuantity - veg.soldQuantity < dto.quantity) throw new BadRequestException('không đủ số lượng để bán');

        if(!veg.currentPrice) throw new BadRequestException('Loại rau này chưa có giá bán');
        
        const unitPrice = veg.currentPrice.unitPrice;
        const totalAmount = unitPrice.mul(dto.quantity);

        // B3 - B4 // cần đặt trong &transaction()
        try
        {
            const [sale] = await this.prismaService.$transaction([

                this.prismaService.sale.create({
                    data: {
                        quantity: dto.quantity,
                        totalAmount: totalAmount,
                        unitPrice: unitPrice,
                        soldAt: new Date(dto.soldAt),
                        vegetableId: dto.vegetableId,
                        gardenId: veg.gardenId
                    }
                }),

                this.prismaService.vegetable.update({
                    where: {id: dto.vegetableId},
                    data: {
                        soldQuantity: {increment: dto.quantity}
                    }
                })

            ]);
            return sale;
        }
        catch (err)
        {
            if(err instanceof Prisma.PrismaClientKnownRequestError) // là class đại diện cho những lỗi khi thực hiện truy vấn mà Prisma nhận diện được và có mã lỗi cụ thể.
            {
                if(err.code === 'P2004') throw new BadRequestException('vi phạm ràng buộc dữ liệu');
                if(err.code === 'P2025') throw new NotFoundException('Ko tìm thấy bản ghi cần cập nhật');
            }
            throw err
        }
    }
}