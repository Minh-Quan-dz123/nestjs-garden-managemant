// {
    //     Id
    //     Name
    //     importQuantity	 	(tổng số lượng nhập)
    //     soldQuantity 		(tổng số lượng đã bán)
    //     unitPrice		(coi như mỗi loại rau chỉ cố định 1 loại giá)
    //     gardenId 		(khóa ngoại tới Garden)
    // }

import { IsInt, IsOptional, IsString, Min } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdateVegetableDto
{

    @ApiPropertyOptional({
        description: "Tên mới của loại rau này",
        example: "Rau cải thìa 2",
    })
    @IsString()
    @IsOptional()
    newName?: string | null;
        

    @ApiPropertyOptional({
        description: "Số lượng nhập cần cập nhật (có thể để rỗng)",
        example: "300",
    })
    @IsInt()
    @IsOptional()
    @Min(0)
    importQuantity?: number | null;


    @ApiPropertyOptional({
        description: "Số lượng đã bán cần cập nhật (có thể để rỗng)",
        example: "990",
    })
    @IsInt()
    @IsOptional()
    @Min(0)
    soldQuantity?: number  | null;
}