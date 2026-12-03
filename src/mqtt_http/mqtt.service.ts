import { Injectable, Inject, ServiceUnavailableException } from "@nestjs/common";
import { ControlLedDto } from "./dto/controlLed.dto";
import { PrismaService } from "../prisma/prisma.service";
import { ClientProxy } from "@nestjs/microservices";
import { NotFoundException, BadRequestException, ForbiddenException } from "@nestjs/common";
import { CommandLedEnum } from "./enum/mqttEnum";

// thêm để bắt lỗi mqtt
import { firstValueFrom , timeout} from "rxjs";

@Injectable()
export class MqttService
{
    constructor(
        @Inject('MQTT_PUBLISHER') private readonly mqttPubliser:  ClientProxy,

        private readonly prismaService: PrismaService,
    ) {}

    // 0. helper
    // 0.1
    async checkOwner(ledId: number, gardenId: number, userId: number): Promise<boolean>
    {
        // kiểm tra xem ledId này có trong garden user Id đó ko
        const led= await this.prismaService.led.findUnique({
            where: {
                id: ledId,
                gardenId: gardenId,
                garden: {ownerId: userId},
            }
        });
        if(!led) throw new NotFoundException('Không tồn tại led này');


        return true;
    }


    // 1. hàm gửi message tới mqtt để điều khiển led, đồng thời cập nhật trạng thái của led
    async executiveLed(userId: number, ledId: number, dto: ControlLedDto )
    {
        // kiểm tra quyền sở hữu userId vs gardenId
        await this.checkOwner(ledId, dto.gardenId, userId);
        
        // nếu là turn_on/off thì tiếp tục gửi lên broker
        try{
            const topic = `iot/garden${dto.gardenId}/led/set`;
            const payload =  {
                userId: userId,
                gardenId: dto.gardenId,
                command: dto.command,
            }

            await firstValueFrom(this.mqttPubliser.emit( topic, payload).pipe(timeout({first: 6000})));
            // Observable là kiểu dữ liệu thuộc thư viện RxJS, dùng để biểu diễn các giá trị hoặc sự kiện được phát ra theo thời gian.
            // pipe() dùng để áp dụng các toán tử RxJS cho Observable.
            // timeout({ first: 5000 }) quy định nếu không có kết quả đầu tiên trong vòng 6 giây, Observable sẽ phát sinh lỗi timeout.
            // firstValueFrom(). Hàm này chuyển Observable thành Promise, lấy giá trị đầu tiên được phát ra.
            
        }
        catch (err)
        {
            throw new ServiceUnavailableException('không xác nhận được việc gửi lệnh MQTT');
        }

        // cập nhật trạng thái
        return  await this.prismaService.led.update({
            where: {id: dto.ledId},
            data: {
                status: (dto.command === CommandLedEnum.TURN_OFF)? 'OFF': 'ON',
            }
        })
    }

    
}