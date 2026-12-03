import { IsNumber, IsDateString, IsInt, Min, Max, IsOptional} from 'class-validator';
import {ApiProperty, ApiPropertyOptional,} from '@nestjs/swagger';

export class statusSensorDto
{
    @ApiProperty({
        description: 'ID của bản ghi cảm biến',
        example: 1,
        minimum: 1,
    })
    @IsInt()
    @Min(1)
    sensorId!: number;

    @ApiProperty({
        description: 'Nhiệt độ môi trường (°C)',
        example: 30.5,
    })
    @IsNumber()
    temperature!: number;

    @ApiProperty({
        description: 'Độ ẩm môi trường (%)',
        example: 75.5,
        minimum: 0,
        maximum: 100,
    })
    @IsNumber()
    @Min(0)
    @Max(100)
    humidity!: number;

    @ApiProperty({
        description: 'Thời điểm ghi nhận dữ liệu cảm biến',
        example: '2026-12-03T15:30:00+07:00',
        format: 'date-time',
    })
    @IsDateString()
    recordedAt!: string;

    @ApiPropertyOptional({
        description: 'ID của khu vườn',
        example: 1,
        minimum: 0,
    })
    @IsInt()
    @IsOptional()
    @Min(0)
    gardenId?: number;

    @ApiProperty({
        description: 'ID của người dùng',
        example: 2,
        minimum: 0,
    })
    @IsInt()
    @Min(0)
    userId!: number;
}