import { PrismaService } from "../prisma/prisma.service";
import { CreateVegetableDto } from "./dto/createVegetable.dto";
import { UpdateVegetableDto } from "./dto/updateVegetable.dto";
import { CreatePriceVegetableDto } from "./dto/createPriceVegetable.dto";
import { Injectable, NotFoundException, ForbiddenException, BadRequestException, ConflictException } from "@nestjs/common";

@Injectable()
export class VegetableService
{
    constructor(private readonly prismaService: PrismaService){}

    // model Vegetable {
    //   id             Int    @id @default(autoincrement())
    //   name           String
    //   importQuantity Int    @default(0)
    //   soldQuantity   Int    @default(0)
    //   gardenId       Int

    //   garden Garden @relation(fields: [gardenId], references: [id])
    //   sales  Sale[]

    //   // Giá hiện tại
    //   currentPriceId Int?   @unique
    //   currentPrice   Price? @relation("CurrentPrice", fields: [currentPriceId], references: [id], onDelete: SetNull)

    //   // Lịch sử giá
    //   prices Price[] @relation("PriceHistory")

    //   @@unique([gardenId, name])
    // }

    // 0 hàm helper kiểm tra quyền sở hữu
    async checkOwner(gardenId: number, userId: number): Promise<boolean>
    {
        const garden = await this.prismaService.garden.findUnique({where: {id: gardenId}});
        if(!garden) throw new NotFoundException('Không tồn tại vườn này');

        if(garden.ownerId != userId) throw new ForbiddenException('Không có quyền truy cập khu vườn');

        return true;
    }

    // lấy ra loại rau từ name và garden id
    async getVegetableByName(name: string, gardenId: number)
    {
        const veg = this.prismaService.vegetable.findUnique({where: {
            gardenId_name: {
                gardenId: gardenId,
                name:name
            }
        }});
        return veg;
    }

    // 1. POST /vegetables: Thêm loại rau.
    async add(userId: number, dto: CreateVegetableDto)
    {
        // 1. kiểm tra sở hữu
        await this.checkOwner(dto.gardenId, userId);

        // 2. kiểm tra tồn tại loại rau này chưa
        const veg = await this.getVegetableByName(dto.name, dto.gardenId);
        if(veg) throw new ConflictException("Đã tồn tại loại rau này ở khu vườn này rồi");
        
        // 3. tạo
        try
        {
            return await this.prismaService.vegetable.create({
                data: {
                    name: dto.name,
                    gardenId: dto.gardenId,
                    importQuantity: dto.importQuantity ?? 0
                }
            })
        }
        catch (error)
        {
             if (
                error instanceof Error &&
                'code' in error &&
                error.code === 'P2002'
            )
                throw new ConflictException('Loại rau này đã tồn tại trong vườn');
                throw error;
        
        }
    }

    // 2. GET /vegetables: Lấy danh sách rau của 1 userId (cả user đó và admin)
    async gellAll(userId: number, role: string)
    {
        if(role === "ADMIN")  return this.prismaService.vegetable.findMany();
        return this.prismaService.vegetable.findMany({where: {garden: {ownerId: userId}}});
    }

    // 3. PUT /vegetables/:id: Cập nhật số lượng nhập/bán. (id là của veg) (chỉ user đó)
    async update(userId: number, vegId: number, dto: UpdateVegetableDto)
    {
        // 3.1. lấy veg theo id ra -> kiểm tra sở hữu -> kiểu tra tên mới đã tồn tại trong cùng 1 vườn chưa
        const veg = await this.prismaService.vegetable.findUnique({where: {id: vegId}});
        if(!veg) throw new NotFoundException('Không tồn tại lại rau này')

        await this.checkOwner(veg.gardenId ,userId);
        
        
        // 3.2. nếu có tên mới thì kiểm tra
        if(dto.newName && (dto.newName != veg.name))
        {
            const veg2 = await this.getVegetableByName(dto.newName, veg.gardenId);
            if(veg2) throw new ConflictException("Đã tồn tại tên của loại rau này trong khu vườn này");

            // nếu chưa thì lấy tên mới
            veg.name = dto.newName;
        }

        // 3.3. tiếp tục với số lượng nhập và số lượng bán
        veg.importQuantity = dto.importQuantity ?? veg.importQuantity;
        veg.soldQuantity = dto.soldQuantity ?? veg.soldQuantity;

        if(veg.importQuantity < veg.soldQuantity) throw new BadRequestException('Số lượng bán không được vượt quá số lượng nhập');


        // 3.2. oke hết thì cập nhật
        try
        {
            return await this.prismaService.vegetable.update({
                where: {id: veg?.id},
                data: {
                    name: veg.name,
                    importQuantity: veg.importQuantity,
                    soldQuantity: veg.soldQuantity,
                }
            });
        }
        catch (error)
        {
             if ( error instanceof Error && 'code' in error && error.code === 'P2002')
                throw new ConflictException('Loại rau này đã tồn tại trong vườn');
                throw error;
        
        }

    }

    // 4. POST /vegetables/:id/price  Tạo 1 giá mới (chỉ user đó)
    async createPrice(userId: number, vegId: number, dto: CreatePriceVegetableDto) // newUnitPrice!: number; và createAt: string
    {
        // 4.1. check ban đầu
        const veg = await this.prismaService.vegetable.findUnique({where: {id: vegId}});
        if(!veg) throw new NotFoundException('Không tồn tại lại rau này')

        await this.checkOwner(veg.gardenId ,userId);

        // 4.2. tạo 1 price mới và cập nhật vegetables => transaction
        return this.prismaService.$transaction(
            async function(pris)
            {
                const price = await pris.price.create({
                    data: {
                        vegetableId: vegId,
                        unitPrice: dto.newUnitPrice,
                        createdAt: new Date(dto.createAt)
                    }
                });

                await pris.vegetable.update({
                    where: {id: vegId},
                    data: {
                        currentPriceId: price.id
                    }
                });
                
                return price;
                
            }
        )
    }

    // 5. PUT /vegetables/:id/price Sửa giá của rau (chỉ user đó)
    async updatePrice(userId: number, vegId: number, dto: CreatePriceVegetableDto)
    {
        // 5.1. check ban đầu
        const veg = await this.prismaService.vegetable.findUnique({where: {id: vegId}});
        if(!veg) throw new NotFoundException('Không tồn tại lại rau này')

        await this.checkOwner(veg.gardenId , userId);

        if(veg.currentPriceId === null) throw new NotFoundException('Rau này chưa có giá');

        // 5.2. dùng PUT khi đã có giá của rau
        return this.prismaService.$transaction(
            async function(pris)
            {
                const price = await pris.price.create({
                    data: {
                        vegetableId: vegId,
                        unitPrice: dto.newUnitPrice,
                        createdAt: new Date(dto.createAt)
                    }
                });

                await pris.vegetable.update({
                    where: {id: vegId},
                    data: {
                        currentPriceId: price.id
                    }
                });
                
                return price;
            }
        )
    }

    // 6. DELETE /vegetables/:id/price  Xoá giá của rau (chỉ user đó)
    async deletePrice(userId: number, vegId: number)
    {
        const veg = await this.prismaService.vegetable.findUnique({where: {id: vegId}});
        if(!veg) throw new NotFoundException('Không tồn tại lại rau này')

        await this.checkOwner(veg.gardenId ,userId);

        return await this.prismaService.vegetable.update({
            where: {id: vegId},
            data: {currentPriceId: null},
        })
    }

    // 7. GET /vegetables/:id/price  Lấy giá của rau (cả user, admin)
    async getPrice(userId: number, vegId: number, role: string)
    {
        const veg = await this.prismaService.vegetable.findUnique({where: {id: vegId}});
        if(!veg) throw new NotFoundException('Không tồn tại lại rau này')

        if(role !== "ADMIN") await this.checkOwner(veg.gardenId, userId);

        if(veg.currentPriceId === null)  throw new NotFoundException('Rau này chưa có giá');

        return this.prismaService.price.findUnique({
            where: { id: veg.currentPriceId}
        });
    }

}