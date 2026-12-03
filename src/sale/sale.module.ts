import { Module } from "@nestjs/common";
import { SaleService } from "./sale.service";
import { SaleController } from "./sale.controller";
import { PrismaModule } from "../prisma/prisma.module";

@Module({
    imports: [PrismaModule],
    providers: [SaleService],
    controllers: [SaleController],
})
export class SaleModule {}