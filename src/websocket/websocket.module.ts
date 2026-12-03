import {WebSocketGatewayCustom} from './websocket.gateway'
import { Module } from '@nestjs/common'
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports : [PrismaModule],
    providers: [WebSocketGatewayCustom],
    exports: [WebSocketGatewayCustom],
})
export class WebsocketModule {}