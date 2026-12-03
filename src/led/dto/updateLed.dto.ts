import { IsEnum, IsOptional } from "class-validator";
import { LedColor, LedStatus } from "../../../generated/prisma/enums";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdateLedDto
{
    @ApiPropertyOptional({
        enum: LedColor,
        example: LedColor.GREEN,
    })
    @IsOptional()
    @IsEnum(LedColor)
    color?: LedColor;

    @ApiPropertyOptional({
        enum: LedStatus,
        example: LedStatus.ON,
    })
    @IsOptional()
    @IsEnum(LedStatus)
    status?: LedStatus;
}