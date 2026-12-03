import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import {Server, Socket} from 'socket.io'
import { statusSensorDto } from '../mqtt_http/dto/statusSensor.dto';
import { SubscribeMessage, ConnectedSocket, MessageBody } from '@nestjs/websockets';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

// @SubscribeMessage() – Đăng ký nhận sự kiện
// @ConnectedSocket() – Lấy socket của client
// @MessageBody() – Lấy dữ liệu của message

@WebSocketGateway()
export class WebSocketGatewayCustom
{
    @WebSocketServer()
    server!: Server;

    constructor(private readonly prismaService: PrismaService){}

    // 0. viết hàm của sẵn của WebSocket Gateway trong NestJS. mỗi khi có client kết nối thành công thì nest tự gọi
    handleConnection(client: Socket)
    {
        console.log('Client Connected: ', client.id);
    }

    async checkOwner(sensorId: number, gardenId: number, userId: number): Promise<boolean>
    {
        // kiểm tra sở hữu
        const sensor = await this.prismaService.sensorData.findUnique({
            where: {
                id: sensorId,
                gardenId: gardenId,
                garden: {ownerId: userId},
            }
        });
        if(!sensor) throw new NotFoundException('Không tồn tại led này');

        return true;
    }
    

    // 1. hàm nhận dữ liệu từ client
    @SubscribeMessage('check/sensor') 
    checkSensor(@ConnectedSocket() client: Socket, @MessageBody() mess: any)
    {
        console.log(client.id);
        console.log(mess);

        const response = {
            message: 'Server đã nhận được message từ you',
            data: mess
        }
        client.emit('sensor', response);
        // tạm thời là vậy

    }

    // 2. khi nhận được mess về trạng thái của sensor từ mqtt thì cập nhật status trong database và gửi tới client 
    async sendSensor(topic: string, gardenId: number, payload: statusSensorDto )
    {
        console.log(`Topic: ${topic}
                    GardenId: ${gardenId}
                    Payload: ${JSON.stringify(payload, null, 2)}`);
        await this.checkOwner(payload.sensorId, gardenId, payload.userId);

        const sensor = await this.prismaService.sensorData.create({
            data: {
                temperature: payload.temperature,
                humidity: payload.humidity,
                recorderAt: new Date(payload.recordedAt),
                gardenId: gardenId,
            }
        });

        const response = {
            topic: topic,
            payload: sensor,
        }
        this.server.emit('sensor', response);
    }
}