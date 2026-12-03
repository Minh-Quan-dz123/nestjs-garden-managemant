import { Controller, Query, Get, Req, UseGuards } from "@nestjs/common";
import { PriceService } from "./price.service";
import { GetPriceByPeriodDto } from "./dto/getPriceByPeriod.dto";
import { GetJwtAuthGuard } from "../guards/JwtAuthGuard/JwtAuth.guard";
import { RoleGuard } from "../guards/RoleGuard/Role.guard";

import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth,
} from "@nestjs/swagger";

@ApiBearerAuth()
@ApiTags('Price')
@UseGuards(GetJwtAuthGuard, RoleGuard)
@Controller('price')
export class PriceController
{
    constructor(private readonly priceService: PriceService) {}
    
    // 1. 	GET /price/ lấy danh sách giá theo ngày, tuần, tháng
    @Get()
    @ApiOperation({
        summary: 'Lấy danh sách giá theo ngày, tuần, tháng',
        description: `
        Lấy danh sách lịch sử giá của các loại rau theo khoảng thời gian.

        - **ADMIN**: Lấy danh sách giá của tất cả khu vườn.
        - **USER**: Chỉ lấy danh sách giá thuộc khu vườn của mình.
                `,
    })
    @ApiResponse({
        status: 200,
        description: 'Lấy danh sách giá thành công',
    })
    @ApiResponse({
        status: 400,
        description: 'Khoảng thời gian hoặc dữ liệu đầu vào không hợp lệ',
    })
    @ApiResponse({
        status: 401,
        description: 'Người dùng chưa được xác thực',
    })
    getPrices(@Query() dto: GetPriceByPeriodDto, @Req() req: any)
    {
        return this.priceService.getPricesPeriod(req.user.userId, req.user.role, dto);
    }

    // 2.	GET /price/revenue tổng doanh thu theo ngày, tuần, tháng 
    @Get('revenue')
    @ApiOperation({
        summary: 'Thống kê doanh thu theo ngày, tuần, tháng',
        description: `
                Thống kê doanh thu của các khu vườn thuộc người dùng đang đăng nhập.

                Dữ liệu trả về bao gồm:

                - Tổng doanh thu.
                - Danh sách giao dịch bán rau.
                - Tên loại rau.
                - Tên khu vườn.
                - Tên chủ sở hữu khu vườn.
        `,
    })
    @ApiResponse({
        status: 200,
        description: 'Thống kê doanh thu thành công',
    })
    @ApiResponse({
        status: 400,
        description: 'Khoảng thời gian hoặc dữ liệu đầu vào không hợp lệ',
    })
    @ApiResponse({
        status: 401,
        description: 'Người dùng chưa được xác thực',
    })
    getRevenue(@Query() dto: GetPriceByPeriodDto, @Req() req: any)
    {
        return this.priceService.getRevenue(req.user.userId, dto);
    }
}