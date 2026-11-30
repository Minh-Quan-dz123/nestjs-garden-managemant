import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";

import { PrismaModule } from "../prisma/prisma.module";
import { JwtModule, JwtSignOptions } from "@nestjs/jwt";
import { ConfigModule, ConfigService} from "@nestjs/config";
import { JwtStrategy } from "../guards/JwtAuthGuard/JwtAuth.guard";

@Module({
    imports: [
        PrismaModule,

        JwtModule.registerAsync({
            // imports: [ConfigModule], // bỏ qua vì ở app đã khai báo global rồi
            inject:[ConfigService],
            useFactory: (configService: ConfigService) => ({
                secret: configService.getOrThrow<string>('JWT_SECRET'),
                signOptions: {
                    algorithm: 'HS256',
                    expiresIn: configService.getOrThrow<JwtSignOptions['expiresIn']>('JWT_EXPIRES_IN')
                },
            })
        })
    ],
    controllers: [AuthController],
    providers: [AuthService, JwtStrategy],
    exports: [JwtModule]
})
export class AuthModule {}