import {IsNotEmpty, IsEnum, IsString, IsNumber} from "class-validator";

import { ApiProperty } from "@nestjs/swagger";
import { CommandLedEnum } from "../enum/mqttEnum";

export class ControlLedDto
{
    @ApiProperty({
        description: 'Lệnh điều khiển bật hoặc tắt LED',
        enum: CommandLedEnum,
        example: CommandLedEnum.TURN_ON,
    })
    @IsString()
    @IsEnum(CommandLedEnum)
    @IsNotEmpty()
    command!: CommandLedEnum;

    @ApiProperty({
        description: 'ID của khu vườn',
        example: 1,
    })
    @IsNumber()
    @IsNotEmpty()
    gardenId!: number;

    @ApiProperty({
        description: 'ID của LED cần điều khiển',
        example: 2,
    })
    @IsNotEmpty()
    @IsNumber()
    ledId!: number;
}