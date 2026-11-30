import { PassportStrategy } from "@nestjs/passport";

import { Strategy, ExtractJwt  } from "passport-jwt";
import { AuthGuard } from "@nestjs/passport";
import { Injectable } from "@nestjs/common";

import { ConfigService } from "@nestjs/config";

import { PrismaService } from "../../prisma/prisma.service";

import { UnauthorizedException} from "@nestjs/common";


@Injectable()
export class GetJwtAuthGuard extends AuthGuard('GetJwtAndValidate') {}


class JwtPayload
{
    sub!: number;
    email!: string;
    role!: string;
    iat?: number;
    exp?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'GetJwtAndValidate')
{
    constructor(
        configService: ConfigService,
        private readonly prismaService: PrismaService
    )
    {
        // cấu hình JWT cho lớp cha
        super({
            // 1. hàm lấy JWT 
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            // 2. Khóa dùng để xác minh chữ ký JWT
            secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
            // 3. các loại JWT được chấp nhận
            algorithms:  ['HS256'],
            // 4. ignoreExpiration có bỏ qua kiểm tra thời hạn ko
            ignoreExpiration: false
        });
    }

    // override hàm validate
    async validate(payload: JwtPayload)
    {
        // B1. kiểm tra dữ liệu 
        // payload rỗng ko, sub < 0 ? là được
        if((!payload) || payload.sub <= 0) throw new UnauthorizedException('JWT Payload không hợp lệ');

        // B2. lấy user ra từ databaser rồi so sánh với thông tin của payload
        const user = await this.prismaService.user.findUnique({
            where: {email: payload.email}, // dùng sub cũng được
            select: {
                id: true,
                email: true,
                role: true,
            }
        });  

        if((!user) || (user.id != payload.sub) || (user.role != payload.role)) throw new UnauthorizedException('tài khoản không hợp lệ');

        // B3. return về thông tin của user
        return {
            userId: user.id,
            email: user.email,
            role: user.role,
        };

    } // JwtAuthGuard tự động lấy object mà validate() trả về và gán vào request.user.
}



