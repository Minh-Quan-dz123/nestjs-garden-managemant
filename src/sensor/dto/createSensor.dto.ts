import {
    IsNumber,
    IsInt,
    IsOptional,
    IsDateString,
    Min,
    Max,
} from "class-validator";

import {
    ApiProperty,
    ApiPropertyOptional,
} from "@nestjs/swagger";

export class CreateSensorDto
{
    @ApiProperty({ example: 30.5 })
    @IsNumber()
    temperature!: number;

    @ApiProperty({ example: 75 })
    @IsNumber()
    @Min(0)
    @Max(100)
    humidity!: number;

    @ApiPropertyOptional({
        example: "2026-12-03T15:30:00+07:00",
    })
    @IsOptional()
    @IsDateString({ strict: true })
    recorderAt?: string;

    @ApiProperty({ example: 1 })
    @IsInt()
    @Min(1)
    gardenId!: number;
}