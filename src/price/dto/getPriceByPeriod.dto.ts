import { IsIn, IsNotEmpty, IsOptional, IsDateString, IsString, Matches } from "class-validator"
import { ApiProperty , ApiPropertyOptional} from "@nestjs/swagger";

export class GetPriceByPeriodDto
{
    @ApiProperty({
        description: "Điền 1 trong 3 loại là 'day' hoặc 'week' hoặc 'month'",
        example: 'day',
    })
    @IsIn(['day', 'week', 'month'])
    @IsNotEmpty()
    typePeriod!: string;

    @ApiPropertyOptional({
        description: "Nếu muốn trích xuất thông tin theo ngày nào đó thì điền ngày vào",
        example: '2026-12-03, hoặc 2026-12-03T08:00:00Z',
    })
    @IsDateString()
    @IsOptional()
    date?:string; 
    // "2026-12-03" hoặc  "2026-12-03T08:00:00Z"

    @ApiPropertyOptional({
        description: "Nếu muốn trích xuất thông tin theo tuần thì điền tuần vào như ví dụ",
        example: '2026-12-04. trong đó 12-04 là 1 ngày trong tuần đó là được',
    })
    @IsOptional()
    @IsDateString()
    week?: string;

    @ApiPropertyOptional({
        description: "Trích xuất theo tháng",
        example: '2026-09. Hệ thống sẽ lấy danh sách các giá hiện tại của các loại rau ở thời điểm tháng 9',
    })
    @IsOptional()
    @IsString()
    @Matches(/^\d{4}-(0[1-9]|1[0-2])$/)
    month?: string;
}