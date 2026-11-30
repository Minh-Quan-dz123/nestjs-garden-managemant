import { Controller, Body, Post, HttpStatus, HttpCode} from "@nestjs/common";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { AuthService } from "./auth.service";

import {
    ApiTags,
    ApiOperation,
    ApiCreatedResponse,
    ApiBadRequestResponse,
    ApiOkResponse,
    ApiUnauthorizedResponse,
    ApiConflictResponse,
} from "@nestjs/swagger";

@ApiTags('Authentication')
@Controller('auth')
export class AuthController
{
    constructor(private readonly authService: AuthService){}

    // 1. API: POST auth/register
    @ApiOperation({
        summary: 'Đăng ký tài khoản',
        description: 'Tạo tài khoản người dùng mới trong hệ thống'
    })
    @ApiCreatedResponse({
        description: 'Đăng ký thành công',
        schema: {
            example: {
                id: 1,
                name: 'Nguyen Van Nam',
                email: 'nam@gmail.com'
            }
        }
    })
    @ApiConflictResponse({
        description: 'Email đã tồn tại'
    })
    @ApiBadRequestResponse({
        description: 'Dữ liệu đăng ký không hợp lệ'
    })
    @Post('register')
    register(@Body() dto: RegisterDto)
    {
        return this.authService.register(dto);
    }

    // 2. API: POST auth/login
    @ApiOperation({
        summary: 'Đăng nhập',
        description: 'Xác thực tài khoản và cấp JWT Access Token'
    })
    @ApiOkResponse({
        description: 'Đăng nhập thành công',
        schema: {
            example: {
                access_token: 'eyJhbGciOi...',
                token_type: 'Bearer'
            }
        }
    })
    @ApiUnauthorizedResponse({
        description: 'Email hoặc mật khẩu không chính xác'
    })
    @ApiBadRequestResponse({
        description: 'Dữ liệu đăng nhập không hợp lệ'
    })
    @Post('login')
    @HttpCode(HttpStatus.OK)
    login(@Body() dto: LoginDto)
    {
        return this.authService.login(dto);
    }
}