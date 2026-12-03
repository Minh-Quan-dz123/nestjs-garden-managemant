import { Module }  from "@nestjs/common";
import { VegetableService } from "./vegetable.service";
import { VegetableController } from "./vegetable.controller";
import { PrismaModule } from "../prisma/prisma.module";

@Module({
    imports: [PrismaModule],
    providers: [VegetableService],
    controllers: [VegetableController],
})
export class VegetableModule{}
