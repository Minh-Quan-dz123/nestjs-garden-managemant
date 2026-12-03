import { IsEnum, IsInt, Min, IsOptional } from "class-validator";
import { LedColor, LedStatus } from "../../../generated/prisma/enums";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateLedDto
{
    @ApiProperty({ example: 1 })
    @IsInt()
    @Min(1)
    gardenId!: number;

    @ApiProperty({
        enum: LedColor,
        example: LedColor.RED,
    })
    @IsEnum(LedColor)
    color!: LedColor;

    @ApiPropertyOptional({
        enum: LedStatus,
        default: LedStatus.UNKNOW,
    })
    @IsOptional()
    @IsEnum(LedStatus)
    status?: LedStatus;
}