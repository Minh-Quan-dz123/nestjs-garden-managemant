import { Module } from "@nestjs/common";
import { LedController } from "./led.controller";
import { LedService } from "./led.service";
import { PrismaModule } from "../prisma/prisma.module";

@Module({
    imports: [PrismaModule],
    controllers: [LedController],
    providers: [LedService],
    exports: [LedService],
})
export class LedModule {}