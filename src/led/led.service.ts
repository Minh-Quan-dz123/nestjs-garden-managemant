import { Injectable, NotFoundException, ForbiddenException, ConflictException,
} from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";
import { CreateLedDto } from "./dto/createLed.dto";
import { UpdateLedDto } from "./dto/updateLed.dto";
import { Prisma } from "../../generated/prisma/client";

@Injectable()
export class LedService
{
    constructor( private readonly prismaService: PrismaService) {}

    // 0. Helper

    // 0.1. Kiểm tra quyền truy cập khu vườn
    private async checkOwner(gardenId: number, userId: number, role: string)
    {
        const garden = await this.prismaService.garden.findUnique({where: { id: gardenId },});
        if (!garden) throw new NotFoundException("Không tồn tại khu vườn");

        if (role !== "ADMIN" && garden.ownerId !== userId) throw new ForbiddenException("Không có quyền truy cập khu vườn");

        return garden;
    }

    // 0.2. Kiểm tra quyền truy cập LED
    private async checkLed(ledId: number, userId: number, role: string)
    {
        const led = await this.prismaService.led.findUnique({
            where: { id: ledId },
            include: { garden: true },
        });

        if (!led) throw new NotFoundException("Không tồn tại LED");

        if (role !== "ADMIN" && led.garden.ownerId !== userId) throw new ForbiddenException("Không có quyền truy cập LED");

        return led;
    }

    // 1. Tạo LED
    async createLed(userId: number, role: string, dto: CreateLedDto)
    {
        await this.checkOwner(dto.gardenId, userId, role);

        try
        {
            return await this.prismaService.led.create({
                data: {
                    gardenId: dto.gardenId,
                    color: dto.color,
                    status: dto.status ?? "UNKNOW",
                },
            });
        }
        catch (err)
        {
            if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002")
            {
                throw new ConflictException( "Khu vườn đã tồn tại LED màu này");
            }

            throw err;
        }
    }

    // 2. Lấy danh sách LED
    async getAllLeds(userId: number, role: string)
    {
        return this.prismaService.led.findMany({
            where: role === "ADMIN" ? {} : { garden: { ownerId: userId } },

            include: {
                garden: {
                    select: {
                        name: true,
                        ownerId: true,
                    },
                },
            },

            orderBy: { id: "asc" },
        });
    }

    // 3. Lấy LED theo ID
    async getLedById( ledId: number, userId: number, role: string)
    {
        return this.checkLed(ledId, userId, role);
    }

    // 4. Lấy danh sách LED thuộc một khu vườn
    async getLedsByGarden(gardenId: number, userId: number, role: string)
    {
        await this.checkOwner(gardenId, userId, role);

        if (role === "ADMIN")
        {
            return this.prismaService.led.findMany({
                where: {gardenId: gardenId,},
                orderBy: { id: "asc" },
            });
        }
        else
        {
            return this.prismaService.led.findMany({
                where: {
                    gardenId: gardenId,
                    garden: {ownerId: userId, },
                },
                orderBy: { id: "asc" },
            });
        }
    }

    // 5. Cập nhật LED
    async updateLed( ledId: number, userId: number, role: string, dto: UpdateLedDto)
    {
        await this.checkLed(ledId, userId, role);

        const where: Prisma.LedWhereUniqueInput = {id: ledId,};

            const data: Prisma.LedUpdateInput = {};

            // 1. Kiểm tra quyền truy cập
            if (role !== "ADMIN") where.garden = { ownerId: userId };
  
            // 2. Xác định thuộc tính cần cập nhật
            if (dto.color != null) data.color = dto.color;
            if (dto.status != null) data.status = dto.status;

        try
        {
            return await this.prismaService.led.update({
                where: where,
                data: data,
            });
        }
        catch (err)
        {
            if ( err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002")
            {
                throw new ConflictException( "Khu vườn đã tồn tại LED màu này");     
            }

            throw err;
        }
    }

    // 6. Xóa LED
    async deleteLed( ledId: number, userId: number, role: string)
    {
        await this.checkLed(ledId, userId, role);

        return this.prismaService.led.delete({
            where: {
                id: ledId,
                ...(role !== "ADMIN" ? { garden: { ownerId: userId } }: {}),
            },
        });
    }
}