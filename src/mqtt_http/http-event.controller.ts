import { Controller, Post, UseGuards, Body, Req, Param, SetMetadata, ParseIntPipe } from "@nestjs/common";
import { GetJwtAuthGuard } from "../guards/JwtAuthGuard/JwtAuth.guard";
import { RoleGuard } from "../guards/RoleGuard/Role.guard";
import { MqttService } from "./mqtt.service";
import { ControlLedDto } from "./dto/controlLed.dto";

import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiParam,
    ApiBody,
} from "@nestjs/swagger";

@ApiTags('MQTT-HTTP')
@ApiBearerAuth()
@UseGuards(GetJwtAuthGuard, RoleGuard)
@SetMetadata('roles', ['ADMIN', 'USER'])
@Controller()
export class HttpMqttEventController
{
    constructor(private readonly mqttService: MqttService){}

    @Post('led/:id')
    @ApiOperation({
        summary: 'Điều khiển bật/tắt LED',
        description: `
Kiểm tra quyền sở hữu khu vườn, gửi lệnh điều khiển LED
đến MQTT Broker và cập nhật trạng thái trong Database.

- **TURN_ON**: Bật LED.
- **TURN_OFF**: Tắt LED.
        `,
    })
    @ApiParam({
        name: 'id',
        description: 'ID của LED cần điều khiển',
        type: Number,
        example: 1,
    })
    @ApiBody({ type: ControlLedDto })
    @ApiResponse({
        status: 201,
        description: 'Gửi lệnh MQTT và cập nhật trạng thái thành công',
    })
    @ApiResponse({
        status: 400,
        description: 'Dữ liệu đầu vào không hợp lệ',
    })
    @ApiResponse({
        status: 401,
        description: 'Người dùng chưa được xác thực',
    })
    @ApiResponse({
        status: 403,
        description: 'Không có quyền điều khiển LED',
    })
    @ApiResponse({
        status: 404,
        description: 'Không tìm thấy khu vườn hoặc LED',
    })
    @ApiResponse({
        status: 503,
        description: 'Không xác nhận được việc gửi lệnh MQTT',
    })
    controlLed(@Body() dto: ControlLedDto, @Req() req: any, @Param('id', ParseIntPipe) ledId: number)
    {
        return this.mqttService.executiveLed(req.user.userId, ledId, dto);   
    }
}