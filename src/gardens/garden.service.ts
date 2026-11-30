import { PrismaService } from "../prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import { CreateGardenDto } from "./dto/createGarden.dto";
import { UpdateGardenDto } from "./dto/updateGarden.dto";

import { NotFoundException, ForbiddenException } from "@nestjs/common";

@Injectable()
export class GardenService
{
    constructor(
        private readonly prismaService: PrismaService,
    ){}

    // 1. Tạo garden
    async create(userId: number, dto: CreateGardenDto)
    {
        return await this.prismaService.garden.create({
            data: {
                name: dto.name,
                ownerId: userId,
            }
        })
    }

    // 2. lấy danh sách garden, nếu role là admin thì lấy tất cả
    // còn của user thì chỉ lấy của mình
    async getAll(userId: number, role: string)
    {
        if(role === "ADMIN")
        {
            return await this.prismaService.garden.findMany();
        }

        return await this.prismaService.garden.findMany({where: {ownerId: userId}});
    }

    // 3. lấy chi tiết 1 khu vườn qua id của vườn đó
    async get(gardenId: number, userId: number, role: string)
    {
        const garden = await this.prismaService.garden.findUnique({where: {id: gardenId}});
        if(!garden) throw new NotFoundException('Không tìm thấy garden này');

        // kiểm tra sở hữu
        if(role === "ADMIN") return garden;

        if(garden.ownerId !== userId) throw new ForbiddenException('Không có quyền truy cập');
        return garden;
    }

    // 4. cập nhật khu vườn
    async update(dto: UpdateGardenDto, gardenId: number, userId: number, role: string)
    {
        await this.get(gardenId, userId, role);

        return this.prismaService.garden.update({
            where: {id: gardenId},
            data: {
                name: dto.name,
            }
        });
    }

    // 5. xóa khu vườn
    async delete(gardenId: number, userId: number, role: string)
    {
        await this.get(gardenId, userId, role);
        return this.prismaService.garden.delete({where: {id: gardenId}});
    }

}

