import { Controller,
    Get, Post, Put, Delete,
    Body, Param, Req, ParseIntPipe,
    UseGuards, SetMetadata
 } from "@nestjs/common";

import { GardenService } from "./garden.service";
import { CreateGardenDto } from "./dto/createGarden.dto";
import { UpdateGardenDto } from "./dto/updateGarden.dto";
import { GetJwtAuthGuard } from "../guards/JwtAuthGuard/JwtAuth.guard";
import { RoleGuard } from "../guards/RoleGuard/Role.guard";


import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiParam
} from "@nestjs/swagger";

// thêm swagger
@ApiTags('Gardens')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'JWT không hợp lệ hoặc hết hạn' })
@ApiResponse({ status: 403, description: 'Không có quyền truy cập' }) 
// ---- End ----
@UseGuards(GetJwtAuthGuard, RoleGuard)
@SetMetadata('roles', ['ADMIN', 'USER'])
@Controller('gardens')
export class GardenController
{
    constructor(private readonly gardenService: GardenService){}

    // 1. POST /gardens: Tạo khu vườn (chỉ User sở hữu hoặc Admin).
    @Post()
    @ApiOperation({ summary: 'Tạo khu vườn' })
    @ApiResponse({ status: 201, description: 'Tạo thành công' })
    @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
    create(@Body() dto: CreateGardenDto, @Req() req: any)
    {
        return this.gardenService.create(req.user.userId,dto);
    }

    // 2. GET /gardens: Lấy danh sách khu vườn (User chỉ thấy của mình, Admin thấy tất cả).
    @Get()
    @ApiOperation({
        summary: 'Lấy danh sách khu vườn',
        description: 'ADMIN thấy tất cả, USER chỉ thấy vườn của mình'
    })
    @ApiResponse({ status: 200, description: 'Lấy danh sách thành công' })
    getAll(@Req() req)
    {
        return this.gardenService.getAll(req.user.userId, req.user.role);
    }

	// 3. GET /gardens/:id: Lấy chi tiết khu vườn.
    @Get(':id')
    @ApiOperation({ summary: 'Lấy chi tiết khu vườn' })
    @ApiParam({ name: 'id', type: Number, example: 1 })
    @ApiResponse({ status: 200, description: 'Lấy chi tiết thành công' })
    @ApiResponse({ status: 404, description: 'Không tìm thấy khu vườn' })
    getOne(@Param('id', ParseIntPipe) id: number,  @Req() req: any)
    {
        return this.gardenService.get(id, req.user.userId, req.user.role); 
    }

	// 4. PUT /gardens/:id: Cập nhật khu vườn.
    @Put(':id')
    @ApiOperation({ summary: 'Cập nhật khu vườn' })
    @ApiParam({ name: 'id', type: Number, example: 1 })
    @ApiResponse({ status: 200, description: 'Cập nhật thành công' })
    @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
    @ApiResponse({ status: 404, description: 'Không tìm thấy khu vườn' })
    update(@Body() dto: UpdateGardenDto, @Req() req: any, @Param('id', ParseIntPipe) id: number)
    {
        return this.gardenService.update(dto,id, req.user.userId, req.user.role );
    }

	// 5. DELETE /gardens/:id: Xóa khu vườn.
    @Delete(':id')
    @ApiOperation({ summary: 'Xóa khu vườn' })
    @ApiParam({ name: 'id', type: Number, example: 1 })
    @ApiResponse({ status: 200, description: 'Xóa thành công' })
    @ApiResponse({ status: 404, description: 'Không tìm thấy khu vườn' })
    delete(@Req() req, @Param('id', ParseIntPipe) id: number)
    {
        return this.gardenService.delete(id, req.user.userId, req.user.role);
    }

}
