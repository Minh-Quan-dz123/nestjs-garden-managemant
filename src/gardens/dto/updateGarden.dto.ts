import { IsString, IsNotEmpty } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class UpdateGardenDto
{
    @ApiProperty({
        description: 'Tên mới của khu vườn này',
        example: 'Vườn rau số 2'
    })
    @IsNotEmpty()
    @IsString()
    name!:string;
}