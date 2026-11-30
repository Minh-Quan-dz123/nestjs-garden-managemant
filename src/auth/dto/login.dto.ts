import { IsEmail, MinLength, MaxLength, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger"; // mô tả dto trên giao diện  

export class LoginDto
{
    @ApiProperty({
            description: "Email của người dùng",
            example: "minhquan@gmail.com"
        })
    @IsEmail()
    email!:string;


    @ApiProperty({
        description: "Nhập mật khẩu của người dùng, có độ dài tối thiểu 8 ký tự",
        example: "abcxyz123"
    })
    @IsString()
    @MinLength(8)
    @MaxLength(64)
    password!: string;
}