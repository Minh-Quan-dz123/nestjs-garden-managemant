import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Req,
    UseGuards,
    ParseIntPipe,
} from "@nestjs/common";
import { SetMetadata } from "@nestjs/common";

import { SensorService } from "./sensor.service";
import { CreateSensorDto } from "./dto/createSensor.dto";
import { UpdateSensorDto } from "./dto/updateSensor.dto";

import { GetJwtAuthGuard } from "../guards/JwtAuthGuard/JwtAuth.guard";
import { RoleGuard } from "../guards/RoleGuard/Role.guard";

import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
} from "@nestjs/swagger";

@ApiTags("Sensor")
@ApiBearerAuth()
@UseGuards(GetJwtAuthGuard, RoleGuard)
@Controller("sensor")
@SetMetadata('roles', ['ADMIN', 'USER'])
export class SensorController
{
    constructor( private readonly sensorService: SensorService,) {}

    // 1. Tạo dữ liệu cảm biến
    @Post()
    @ApiOperation({ summary: "Tạo dữ liệu cảm biến" })
    createSensor( @Body() dto: CreateSensorDto, @Req() req: any)
    {
        return this.sensorService.createSensor( req.user.userId, req.user.role, dto);
    }

    // 2. Lấy danh sách dữ liệu cảm biến
    @Get()
    @ApiOperation({ summary: "Lấy danh sách dữ liệu cảm biến" })
    getAllSensors(@Req() req: any)
    {
        return this.sensorService.getAllSensors(req.user.userId, req.user.role);
    }

    // 3. Lấy dữ liệu theo khu vườn
    @Get("garden/:id")
    @ApiOperation({ summary: "Lấy dữ liệu cảm biến theo khu vườn" })
    getSensorsByGarden(@Param("id", ParseIntPipe) gardenId: number, @Req() req: any)
    {
        return this.sensorService.getSensorsByGarden(gardenId, req.user.userId, req.user.role);
    }

    // 4. Lấy bản ghi theo ID
    @Get(":id")
    @ApiOperation({ summary: "Lấy bản ghi cảm biến theo ID" })
    getSensorById(@Param("id", ParseIntPipe) sensorId: number, @Req() req: any)
    {
        return this.sensorService.getSensorById(sensorId, req.user.userId, req.user.role);
    }

    // 5. Cập nhật bản ghi
    @Patch(":id")
    @ApiOperation({ summary: "Cập nhật dữ liệu cảm biến" })
    updateSensor(@Param("id", ParseIntPipe) sensorId: number, @Body() dto: UpdateSensorDto, @Req() req: any)
    {
        return this.sensorService.updateSensor( sensorId, req.user.userId, req.user.role, dto);
    }

    // 6. Xóa bản ghi
    @Delete(":id")
    @ApiOperation({ summary: "Xóa dữ liệu cảm biến" })
    deleteSensor( @Param("id", ParseIntPipe) sensorId: number, @Req() req: any)
    {
        return this.sensorService.deleteSensor( sensorId, req.user.userId, req.user.role);
    }
}