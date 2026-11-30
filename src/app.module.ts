import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { GardenModule } from './gardens/garden.module';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';

// thêm configModule cho các module khác dùng

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        DATABASE_URL: Joi.string().required(),
        JWT_SECRET: Joi.string().min(32).required(),
        JWT_EXPIRES_IN: Joi.string().required(),
        PORT: Joi.number().port().default(3000),
      }),

      validationOptions:  // Cấu hình cách quá trình validation được thực hiện.
      {
        libraryOptions: 
        {  // phiên bản joi này cần có thêm cái này
          allowUnknown: true, // Cho phép xuất hiện các thuộc tính không có trong schema.
          abortEarly: false,  // Không dừng ngay ở lỗi đầu tiên, mà thu thập nhiều lỗi để báo cùng lúc.
        }
      }
    }),

    GardenModule,
    AuthModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
