import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsInt, IsDecimal, Min, IsDateString, IsOptional } from "class-validator";
// model Sale {
//   id          Int      @id @default(autoincrement())
//   quantity    Int      @default(0)
//   unitPrice   Decimal  @db.Decimal(18, 2)
//   totalAmount Decimal? @db.Decimal(18, 2)
//   soldAt      DateTime @default(now())
//   vegetableId Int
//   gardenId    Int

//   vegetables Vegetable @relation(fields: [vegetableId], references: [id])
//   garden     Garden    @relation(fields: [gardenId], references: [id])
// }

export class PostSaleDto
{
    @ApiProperty({ example: 1 })
    @IsInt()
    @IsNotEmpty()
    vegetableId!: number;

    @ApiProperty({ 
        description: "thời điểm tạo giao dịch mua bán này", 
        example: "2026-12-02T10:30:00+07:00" })
    @IsNotEmpty()
    @IsDateString()
    soldAt!: string;

    @ApiProperty({ 
        description: "Số lượng rau (theo kg) ", 
        example: 4 })
    @IsInt()
    @IsNotEmpty()
    @Min(1)
    quantity!: number;

    

}