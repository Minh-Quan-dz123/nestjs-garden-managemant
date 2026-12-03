import {
    IsNumber,
    IsOptional,
    IsDateString,
    Min,
    Max,
} from "class-validator";

import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdateSensorDto
{
    @ApiPropertyOptional({ example: 32.5 })
    @IsOptional()
    @IsNumber()
    temperature?: number;

    @ApiPropertyOptional({ example: 80 })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    humidity?: number;

    @ApiPropertyOptional({
        example: "2026-12-03T16:30:00+07:00",
    })
    @IsOptional()
    @IsDateString({ strict: true })
    recorderAt?: string;
}