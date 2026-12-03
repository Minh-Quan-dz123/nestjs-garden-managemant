import { Controller, Post, Get, Delete, Put, Body, Req, Param } from "@nestjs/common";
import { ParseIntPipe } from "@nestjs/common";
import { GetJwtAuthGuard } from "../guards/JwtAuthGuard/JwtAuth.guard";
import { RoleGuard } from "../guards/RoleGuard/Role.guard";
import { SetMetadata, UseGuards } from "@nestjs/common";
import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiParam
} from "@nestjs/swagger";

import { CreateVegetableDto } from "./dto/createVegetable.dto";
import { UpdateVegetableDto } from "./dto/updateVegetable.dto";
import { CreatePriceVegetableDto } from "./dto/createPriceVegetable.dto";
import { VegetableService } from "./vegetable.service";


@ApiTags('Vegetables')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'JWT không hợp lệ hoặc hết hạn' })
@ApiResponse({ status: 403, description: 'Không có quyền truy cập' }) 
// ---- End ----
@UseGuards(GetJwtAuthGuard, RoleGuard)
@SetMetadata('roles', ['ADMIN', 'USER'])
@Controller('vegetables')
export class VegetableController
{
    constructor(private readonly vegetableService: VegetableService ){}
    // 1.	POST /vegetables: Thêm loại rau.
    @ApiOperation({
        summary: 'Thêm loại rau',
        description: 'Chỉ chủ sở hữu khu vườn được thêm rau'
    })
    @ApiResponse({ status: 201, description: 'Thêm rau thành công' })
    @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
    @ApiResponse({ status: 404, description: 'Không tìm thấy khu vườn' })
    @ApiResponse({ status: 409, description: 'Tên rau đã tồn tại trong vườn' })
    @Post()
    addVegetables(@Body() dto: CreateVegetableDto, @Req() req: any)
    {
        return this.vegetableService.add(req.user.userId, dto);
    }

    // 2.	GET /vegetables: Lấy danh sách rau.
    @Get()
    @ApiOperation({
        summary: 'Lấy danh sách rau',
        description: 'ADMIN thấy tất cả, USER chỉ thấy rau trong vườn của mình'
    })
    @ApiResponse({ status: 200, description: 'Lấy danh sách thành công' })
    getAll(@Req() req: any)
    {
        return this.vegetableService.gellAll(req.user.userId, req.user.role);
    }

    // 3.	PUT /vegetables/:id: Cập nhật số lượng nhập/bán.
    @Put(':id')
    @ApiOperation({
        summary: 'Cập nhật thông tin rau như tên rau, số lượng nhập/bán',
        description: 'Cập nhật tên, tổng số lượng nhập và tổng số lượng bán'
    })
    @ApiParam({ name: 'id', type: Number, example: 1, description: 'ID loại rau' })
    @ApiResponse({ status: 200, description: 'Cập nhật thành công' })
    @ApiResponse({ status: 400, description: 'Dữ liệu hoặc số lượng không hợp lệ' })
    @ApiResponse({ status: 404, description: 'Không tìm thấy loại rau' })
    @ApiResponse({ status: 409, description: 'Tên rau đã tồn tại trong vườn' })
    update(@Req() req: any, @Body() dto: UpdateVegetableDto, @Param('id', ParseIntPipe) id: number)
    {
        return this.vegetableService.update(req.user.userId, id, dto);
    }

    // 4.	POST /vegetables/:id/price  Nhập giá của rau
    @Post(':id/price')
    @ApiOperation({
        summary: 'Nhập giá rau lần đầu',
        description: 'Chỉ thực hiện khi rau chưa có giá'
    })
    @ApiParam({ name: 'id', type: Number, example: 1, description: 'ID loại rau' })
    @ApiResponse({ status: 201, description: 'Nhập giá thành công' })
    @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
    @ApiResponse({ status: 404, description: 'Không tìm thấy loại rau' })
    @ApiResponse({ status: 409, description: 'Rau này đã có giá' })
    createPrice(@Req() req: any, @Body() dto: CreatePriceVegetableDto, @Param('id', ParseIntPipe) id: number)
    {
        return this.vegetableService.createPrice(req.user.userId, id, dto );
    }

    // 5.	PUT /vegetables/:id/price Sửa giá của rau
    @Put(':id/price')
    @ApiOperation({
        summary: 'Cập nhật giá rau',
        description: 'Chỉ thực hiện khi rau đã có giá'
    })
    @ApiParam({ name: 'id', type: Number, example: 1, description: 'ID loại rau' })
    @ApiResponse({ status: 200, description: 'Cập nhật giá thành công' })
    @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
    @ApiResponse({ status: 404, description: 'Không tìm thấy rau hoặc rau chưa có giá' })
    updatePrice(@Req() req: any, @Body() dto: CreatePriceVegetableDto, @Param('id', ParseIntPipe) id: number)
    {
        return this.vegetableService.updatePrice(req.user.userId, id, dto );
    }

    // 6.	DELETE /vegetables/:id/price  Xoá giá của rau
    @Delete(':id/price')
    @ApiOperation({
        summary: 'Xóa giá rau',
        description: 'Đặt currentPriceId thành null, giữ nguyên lịch sử giá',
    })
    @ApiParam({ name: 'id', type: Number, example: 1, description: 'ID loại rau' })
    @ApiResponse({ status: 200, description: 'Xóa giá thành công' })
    @ApiResponse({ status: 400, description: 'ID không hợp lệ' })
    @ApiResponse({ status: 404, description: 'Không tìm thấy loại rau' })
    deletePrice(@Req() req: any, @Param('id', ParseIntPipe) id: number)
    {
        return this.vegetableService.deletePrice(req.user.userId, id);
    }

    // 7.	GET /vegetables/:id/price  Lấy giá của rau
    @Get(':id/price')
    @ApiOperation({
        summary: 'Lấy giá rau',
        description: 'ADMIN xem được mọi loại rau, USER chỉ xem rau của mình'
    })
    @ApiParam({ name: 'id', type: Number, example: 1, description: 'ID loại rau' })
    @ApiResponse({ status: 200, description: 'Lấy giá thành công, giá có thể là null' })
    @ApiResponse({ status: 400, description: 'ID không hợp lệ' })
    @ApiResponse({ status: 404, description: 'Không tìm thấy rau hoặc rau chưa có giá' })
    getPrice(@Req() req: any, @Param('id', ParseIntPipe) id: number)
    {
        return this.vegetableService.getPrice(req.user.userId, id, req.user.role);
    }



}