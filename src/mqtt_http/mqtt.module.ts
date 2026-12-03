import { Module } from "@nestjs/common";
import { HttpMqttEventController } from "./http-event.controller";
import { MqttService } from "./mqtt.service";
import { PrismaModule } from "../prisma/prisma.module";

import { ConfigService, ConfigModule } from "@nestjs/config";
import { ClientsModule, Transport } from "@nestjs/microservices";

import { WebsocketModule } from "../websocket/websocket.module";
import { MqttEventWebSocketController } from "./mqtt-event.controller";

@Module({
    imports: [
        PrismaModule,
        WebsocketModule,

        ClientsModule.registerAsync([{
            name: 'MQTT_PUBLISHER',   // Tên tự đặt. NestJS sẽ dùng nó để nhận biết provider nào cần được inject về sau.
            imports: [ConfigModule],
            inject: [ConfigService],

            useFactory: (configService: ConfigService) => ({
                transport: Transport.MQTT,
                options: {
                    url: configService.getOrThrow<string>('MQTT_URL'),
                    username: configService.getOrThrow<string>('MQTT_USERNAME'),
                    password: configService.getOrThrow<string>('MQTT_PASSWORD'),
                    clientId: configService.getOrThrow<string>('MQTT_CLIENT_ID') + '-publisher',

                    clean: true,
                    reconnectPeriod: 2000,
                    connectTimeout: 10000,

                }
            })
        }])
    ],
    controllers: [HttpMqttEventController, MqttEventWebSocketController],
    providers: [MqttService],
})
export class MqttModule{}