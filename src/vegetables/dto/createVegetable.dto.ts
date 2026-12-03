// model Vegetable {
//   id             Int    @id @default(autoincrement())
//   name           String
//   importQuantity Int    @default(0)
//   soldQuantity   Int    @default(0)
//   gardenId       Int

//   garden Garden @relation(fields: [gardenId], references: [id])
//   sales  Sale[]

//   // Giá hiện tại
//   currentPriceId Int?   @unique
//   currentPrice   Price? @relation("CurrentPrice", fields: [currentPriceId], references: [id], onDelete: SetNull)

//   // Lịch sử giá
//   prices Price[] @relation("PriceHistory")

//   @@unique([gardenId, name])
// }

import { IsString, IsInt, IsNotEmpty, IsOptional, Min } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateVegetableDto
{
    @ApiProperty({
        description: "Tên loại rau",
        example: "Rau cải thìa",
    })
    @IsNotEmpty()
    @IsString()
    name!: string;

    @ApiProperty({
        description: "Id của Garden",
        example: "2",
    })
    @IsNotEmpty()
    @IsInt()
    gardenId!: number;

    @ApiProperty({
        description: "Số lượng nhập (có thể để rỗng)",
        example: "1100",
    })
    @IsInt()
    @IsOptional()
    @Min(0)
    importQuantity?: number | null;
}