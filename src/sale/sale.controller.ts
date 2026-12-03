import { Controller, Post, Body, Req, UseGuards, SetMetadata } from "@nestjs/common";

import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
    ApiResponse
} from "@nestjs/swagger";

import { GetJwtAuthGuard } from "../guards/JwtAuthGuard/JwtAuth.guard";
import { RoleGuard } from "../guards/RoleGuard/Role.guard";

import { SaleService } from "./sale.service";
import { PostSaleDto } from "./dto/postSale.dto";

@ApiTags('Sales')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'JWT không hợp lệ hoặc hết hạn' })
@ApiResponse({ status: 403, description: 'Không có quyền thực hiện giao dịch' })

@UseGuards(GetJwtAuthGuard, RoleGuard)
@SetMetadata('roles', ['ADMIN', 'USER'])
@Controller('sales')
export class SaleController
{
    constructor(private readonly saleService: SaleService){}

    // POST /sales: Tạo giao dịch bán rau
    @Post()
    @ApiOperation({
        summary: 'Tạo giao dịch bán rau',
        description: 'Tạo giao dịch và tự động cập nhật số lượng rau đã bán. Chỉ chủ sở hữu được thực hiện.'
    })
    @ApiResponse({ status: 201, description: 'Tạo giao dịch thành công' })
    @ApiResponse({ status: 400, description: 'Không đủ số lượng, chưa có giá hoặc dữ liệu không hợp lệ' })
    @ApiResponse({ status: 404, description: 'Không tìm thấy loại rau' })
    create(@Req() req: any, @Body() dto: PostSaleDto)
    {
        return this.saleService.create(req.user.userId, dto);
    }
}