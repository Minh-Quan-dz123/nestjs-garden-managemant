import {Controller, Get, Post, Patch, Delete, Body, Param, Req, ParseIntPipe, UseGuards,} from "@nestjs/common";

import { LedService } from "./led.service";
import { CreateLedDto } from "./dto/createLed.dto";
import { UpdateLedDto } from "./dto/updateLed.dto";

import { GetJwtAuthGuard } from "../guards/JwtAuthGuard/JwtAuth.guard";
import { RoleGuard } from "../guards/RoleGuard/Role.guard";

import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
} from "@nestjs/swagger";

@ApiTags("Led")
@ApiBearerAuth()
@UseGuards(GetJwtAuthGuard, RoleGuard)
@Controller("led")
export class LedController
{
    constructor(private readonly ledService: LedService) {}

    // 1. Tạo LED
    @Post()
    @ApiOperation({ summary: "Tạo LED cho khu vườn" })
    createLed(@Body() dto: CreateLedDto, @Req() req: any)
    {
        return this.ledService.createLed(req.user.userId, req.user.role, dto);
    }

    // 2. Lấy danh sách LED
    @Get()
    @ApiOperation({ summary: "Lấy danh sách LED" })
    getAllLeds(@Req() req: any)
    {
        return this.ledService.getAllLeds(req.user.userId, req.user.role);
    }

    // 3. Lấy LED theo khu vườn
    @Get("garden/:id")
    @ApiOperation({ summary: "Lấy danh sách LED theo khu vườn" })
    getLedsByGarden( @Param("id", ParseIntPipe) gardenId: number,  @Req() req: any)
    {
        return this.ledService.getLedsByGarden(  gardenId, req.user.userId,  req.user.role);
    }

    // 4. Lấy LED theo ID
    @Get(":id")
    @ApiOperation({ summary: "Lấy thông tin LED theo ID" })
    getLedById(@Param("id", ParseIntPipe) ledId: number, @Req() req: any)
    {
        return this.ledService.getLedById( ledId, req.user.userId, req.user.role);
    }

    // 5. Cập nhật LED
    @Patch(":id")
    @ApiOperation({ summary: "Cập nhật thông tin LED" })
    updateLed(@Param("id", ParseIntPipe) ledId: number, @Body() dto: UpdateLedDto, @Req() req: any)
    {
        return this.ledService.updateLed(  ledId, req.user.userId,req.user.role,dto);
    }

    // 6. Xóa LED
    @Delete(":id")
    @ApiOperation({ summary: "Xóa LED" })
    deleteLed( @Param("id", ParseIntPipe) ledId: number,@Req() req: any)
    {
        return this.ledService.deleteLed(
            ledId,
            req.user.userId,
            req.user.role
        );
    }
}