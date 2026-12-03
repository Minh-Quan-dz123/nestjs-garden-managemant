// model Vegetable {
//   id             Int    @id @default(autoincrement())
//   name           String
//   importQuantity Int    @default(0)
//   soldQuantity   Int    @default(0)
//   gardenId       Int

//   // Giá hiện tại
//   currentPriceId Int?   @unique

// }

// model Price {
//   id          Int      @id @default(autoincrement())
//   unitPrice   Decimal  @db.Decimal(18, 2)
//   createdAt   DateTime @default(now())
//   vegetableId Int

//   // Rau đang sử dụng bản ghi này làm giá hiện tại (chỉ là khai báo trong prisma)
//   currentFor Vegetable? @relation("CurrentPrice")

// }

import {IsNumber, IsNotEmpty, IsDateString } from "class-validator";
import { ApiProperty} from "@nestjs/swagger";

//	POST /vegetables/:id/price  
export class CreatePriceVegetableDto
{
    @ApiProperty({
        description: "Cập nhật giá rau trên 1 kg (vnđ)",
        example: 10000.25,
    })
    @IsNumber({ maxDecimalPlaces: 2 }) // cho phép tối đa 2 chữ số sau dấu thập phân.
    @IsNotEmpty ()
    newUnitPrice!: number;

    @ApiProperty({
        description: "Thời điểm áp dụng giá rau",
        example: "2026-12-02T15:30:00+07:00"
    })
    @IsNotEmpty()
    @IsDateString()
    createAt!: string;
}