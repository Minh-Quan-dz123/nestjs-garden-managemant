import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() 
{
  const app = await NestFactory.create(AppModule);

  // 1. Đăng ký kiểm tra request đầu vào cho toàn api
  app.useGlobalPipes(new ValidationPipe({whitelist: true, forbidNonWhitelisted: false, transform: true}))

  // 2. Đăng ký Swagger
  // 2.1. tạo đối tượng Swagger
  // 2.2. tiếp theo là "nhúng" các thông tin swagger của controller vào swagger
  // 2.3. đăng ký vào app
  const swagger = new DocumentBuilder()
  .setTitle("Server NestJS IoT Garden của Minh Quân ĐZ")
  .setDescription("Mô tả: đây là hệ thống quản lý doanh thu bán rau của một user có nhiều garden")
  .setVersion("1.0")
  .addBearerAuth()
  .build()

  const apiSwagger = () => SwaggerModule.createDocument(app, swagger);

  SwaggerModule.setup('api', app, apiSwagger);

  // 

  await app.listen(process.env.PORT ?? 3000);
  console.log('Server đã chạy')
}
bootstrap();
