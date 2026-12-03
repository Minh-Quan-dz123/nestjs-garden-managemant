import { Controller   } from "@nestjs/common";
import { EventPattern, Payload, Ctx , MqttContext } from "@nestjs/microservices";
import { MqttService } from "./mqtt.service";
import { WebSocketGatewayCustom } from "../websocket/websocket.gateway";
import { statusSensorDto } from "./dto/statusSensor.dto";

@Controller()
export class MqttEventWebSocketController
{
    constructor(private readonly mqttService: MqttService,
        private readonly webSocketGatewayCustom: WebSocketGatewayCustom
    ){}

    
    @EventPattern('iot/gardens/+/sensors')
    handleSensor(@Payload() payload: statusSensorDto, @Ctx() context: MqttContext)
    {
        const topic = context.getTopic();
        const gardenId = Number(topic.split('/')[2]);
        return this.webSocketGatewayCustom.sendSensor(topic, gardenId, payload);
    }


}