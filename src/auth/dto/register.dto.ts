import { IsEmail, IsNotEmpty, MinLength, IsString, MaxLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger"; // mô tả dto trên giao diện  

export class RegisterDto
{
    @ApiProperty({
        description: "Tên tài khoản",
        example: "Minh Quân IoT"
    })
    @IsNotEmpty()
    @IsString()
    name!:string;

    @ApiProperty({
        description: "Email của người dùng",
        example: "minhquan@gmail.com"
    })
    @IsEmail()
    email!: string;

    @ApiProperty({
        description: "Mật khẩu của người dùng, có độ dài tối thiểu 8 ký tự",
        example: "abcxyz123"
    })
    @IsString()
    @MinLength(8)
    @MaxLength(64)
    password!: string;
}