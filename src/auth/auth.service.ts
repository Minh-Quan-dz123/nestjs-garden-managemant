import { PrismaService } from "../prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import { LoginDto } from "./dto/login.dto";
import {RegisterDto} from "./dto/register.dto"
import {JwtService} from '@nestjs/jwt';

import { ConflictException, UnauthorizedException } from "@nestjs/common";

import * as bcrypt  from 'bcrypt';

@Injectable()
export class AuthService 
{
    constructor(
        private readonly prismaService: PrismaService,
        private readonly jwtService:  JwtService
    ){}

    // 1. Đăng ký tài khoản
    async register(registerDto: RegisterDto)
    {
        // B1. kiểm tra user đã tồn tại chưa (check email) - exist
        // B2. tạo user (nhưng phải hash password trước)
        // B3. catch trả lỗi
        const emailExist = await this.prismaService.user.findUnique({where: {email: registerDto.email}}); // dùng findFirst cũng được
        if(emailExist) throw new ConflictException(`Email ${registerDto.email} đã tồn tại`);

        const hashedPassword = await bcrypt.hash(registerDto.password, 10);

        try
        {
            return await this.prismaService.user.create({
                data: {
                    name: registerDto.name,
                    email: registerDto.email,
                    password: hashedPassword,
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                }
            })
        }
        catch (err)
        {
            if (typeof err === 'object' && err !== null && 'code' in err && err.code === 'P2002')
            {
                throw new ConflictException('Email đã tồn tại');
            }

            throw err;
        }
    }


    // 2. ĐĂNG NHẬP
    async login(loginDto: LoginDto)
    {
        // B1. lấy User có email đó ra
        // B2. so sánh hashpassword
        // B3. trả về access_token mà mã hóa của id và email và role
        const user = await this.prismaService.user.findUnique({where: {email: loginDto.email}});
        if(!user) throw new UnauthorizedException('Không tồn tại user này trong hệ thống');

        const checkPass = await bcrypt.compare(loginDto.password, user.password);
        if(!checkPass) throw new UnauthorizedException('Email hoặc mật khẩu không đúng');

        const access_Token = await this.jwtService.signAsync({sub: user.id, email: user.email, role: user.role});

        return {
            access_token: access_Token,
            token_type: 'Bearer'
        }
    }
}