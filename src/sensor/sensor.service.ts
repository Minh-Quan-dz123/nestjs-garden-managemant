import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";
import { CreateSensorDto } from "./dto/createSensor.dto";
import { UpdateSensorDto } from "./dto/updateSensor.dto";
import { Prisma } from "../../generated/prisma/client";

@Injectable()
export class SensorService
{
    constructor(private readonly prismaService: PrismaService) {}

    // 0. HELPER

    // 0.1. Kiểm tra quyền sở hữu khu vườn
    private async checkOwner(gardenId: number, userId: number, role: string )
    {
        const garden = await this.prismaService.garden.findUnique({where: { id: gardenId }, });

        if (!garden) throw new NotFoundException("Không tồn tại khu vườn");

        if (role !== "ADMIN" && garden.ownerId !== userId) throw new ForbiddenException("Không có quyền truy cập");

        return garden;
    }

    // 0.2. Kiểm tra quyền truy cập bản ghi cảm biến
    private async checkSensor(sensorId: number,userId: number, role: string)   
    {
        const sensor = await this.prismaService.sensorData.findUnique({
            where: { id: sensorId },
            include: { garden: true },
        });

        if (!sensor) throw new NotFoundException("Không tồn tại bản ghi cảm biến");

        if (role !== "ADMIN" && sensor.garden.ownerId !== userId) throw new ForbiddenException("Không có quyền truy cập");

        return sensor;
    }

    // 1. Tạo dữ liệu cảm biến
    async createSensor( userId: number,role: string, dto: CreateSensorDto)
    {
        await this.checkOwner(dto.gardenId, userId, role);

        const data: Prisma.SensorDataUncheckedCreateInput = {
            gardenId: dto.gardenId,
            temperature: dto.temperature,
            humidity: dto.humidity,
        };

        if (dto.recorderAt != null)
        {
            data.recorderAt = new Date(dto.recorderAt);
        }

        return this.prismaService.sensorData.create({
            data: data,
        });
    }

    // 2. Lấy danh sách dữ liệu cảm biến
    async getAllSensors(userId: number, role: string)
    {
        if (role === "ADMIN")
        {
            return this.prismaService.sensorData.findMany({
                orderBy: { recorderAt: "desc" },
            });
        }
        else
        {
            return this.prismaService.sensorData.findMany({
                where: {
                    garden: { ownerId: userId,},
                },
                orderBy: { recorderAt: "desc" },
            });
        }
    }

    // 3. Lấy bản ghi cảm biến theo ID
    async getSensorById(sensorId: number,userId: number,role: string)   
    {
        return this.checkSensor(sensorId, userId, role);
    }

    // 4. Lấy dữ liệu cảm biến theo khu vườn
    async getSensorsByGarden(gardenId: number, userId: number,role: string)
    {
        await this.checkOwner(gardenId, userId, role);

        if (role === "ADMIN")
        {
            return this.prismaService.sensorData.findMany({
                where: { gardenId: gardenId, },
                   
               
                orderBy: { recorderAt: "desc" },
            });
        }
        else
        {
            return this.prismaService.sensorData.findMany({
                where: {
                    gardenId: gardenId,
                    garden: { ownerId: userId,},
                },
                orderBy: { recorderAt: "desc" },
            });
        }
    }

    // 5. Cập nhật bản ghi cảm biến
    async updateSensor(sensorId: number,userId: number,role: string,dto: UpdateSensorDto)
    {
        await this.checkSensor(sensorId, userId, role);

        const where: Prisma.SensorDataWhereUniqueInput = { id: sensorId,};

        if (role !== "ADMIN") where.garden = {  ownerId: userId, };

        const data: Prisma.SensorDataUpdateInput = {};

        if (dto.temperature != null)
        {
            data.temperature = dto.temperature;
        }

        if (dto.humidity != null)
        {
            data.humidity = dto.humidity;
        }

        if (dto.recorderAt != null)
        {
            data.recorderAt = new Date(dto.recorderAt);
        }

        return this.prismaService.sensorData.update({
            where: where,
            data: data,
        });
    }

    // 6. Xóa bản ghi cảm biến
    async deleteSensor(sensorId: number, userId: number, role: string)
    {
        await this.checkSensor(sensorId, userId, role);

        const where: Prisma.SensorDataWhereUniqueInput = { id: sensorId, };

        if (role !== "ADMIN")where.garden = {ownerId: userId, };

        return this.prismaService.sensorData.delete({ where: where,  }); 
    }
}