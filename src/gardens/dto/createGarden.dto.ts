import { IsString, IsNotEmpty } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateGardenDto
{
    @ApiProperty({
        description: 'Tên khu vườn',
        example: 'Vườn rau số 1'
    })
    @IsNotEmpty()
    @IsString()
    name!:string;
}