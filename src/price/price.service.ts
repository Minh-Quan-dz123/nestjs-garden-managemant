import { PrismaService } from "../prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import { GetPriceByPeriodDto } from "./dto/getPriceByPeriod.dto"; 
import { BadRequestException } from "@nestjs/common";

@Injectable()
export class PriceService
{
    constructor(private readonly prismaService: PrismaService){}

    // 0 . lấy danh sách price hiện tại theo ngày
    private async getPricesTimeRange(userId: number, startDate: Date, endDate: Date, role: string )
    {
        let prices;
        if(role === 'ADMIN')
        {
            prices = await this.prismaService.price.findMany({
                where: {createdAt: {gte: startDate, lte: endDate},}
            })
        }
        else 
        {
            prices = await this.prismaService.price.findMany({
                where: {
                    createdAt: {gte: startDate, lte: endDate},
                    vegetable: {
                        garden: {ownerId: userId},
                    },
                }
            })
        }
        return prices.map(price => ({
            ...price,
            dayOfWeek: price.createdAt.getDay(),
            day: price.createdAt.getDate(),
            month: price.createdAt.getMonth() + 1,
            year: price.createdAt.getFullYear(),
            hour: price.createdAt.getHours(),
            minute: price.createdAt.getMinutes(),
            second: price.createdAt.getSeconds(),
        }));
    }

    // 0.1. tìm theo ngày
    private async getPricesByDate(userId: number, date: string, role: string)
    {
        // date = '2026-09-15'
        const standarDate = new Date(date); // 2026-09-15T00:00:00.000Z
        standarDate.setHours(0, 0, 0, 0);
        // lấy ra cuối ngày
        
        const endDate = new Date(standarDate);
        endDate.setHours(23,59,59,999);
        // setHours(): Thiết lập giờ theo múi giờ của môi trường chạy Node.js (server).
        // setUTCHours(): Thiết lập giờ theo múi giờ UTC (UTC+0), không phụ thuộc vào múi giờ server.

        return this.getPricesTimeRange(userId, standarDate, endDate, role);
    }

    // 0.1. tìm theo tuần
    private async getPricesByWeek(userId: number, startDateByWeek: string, role: string)
    {
        // startDateByWeek = '2026-09-15'
        const standarDate = new Date(startDateByWeek); // 2026-09-15T00:00:00.000Z
        
        // công thức lấy ra cuối tuần và đầu tuần
        // Sử dụng hàm getDay() để lấy thứ trong tuần từ đối tượng Date.
        // cho x là date => x' là thứ trong tuần này. cần tìm y biết y' và x' cùng 1 tuần
        // có y-x = y'-x' <=> y = x-x' + y' mà y' đang muốn là chủ nhật, thứ y' = 7
        // => y=x-x'+7
        const x = standarDate.getDate();
        let x0 = standarDate.getDay(); 
        // quy đổi nếu x0 là chủ nhật thì đổi về 7.
        if(x0 === 0) x0 = 7;

        // lấy ra cuối tuần
        const endDate =  new Date(standarDate);
        endDate.setDate(x-x0+7);
        endDate.setHours(23,59,59,999);

        // lấy ra đầu tiên
        const startDate = new Date(standarDate);
        startDate.setDate(x-x0+1) // thứ 2
        startDate.setHours(0,0,0,0);

        return this.getPricesTimeRange(userId, startDate, endDate, role);
    }

    // 0.2 lấy theo tháng (input có dạng month = YYYY-MM)
    private async getPricesByMonth(userId: number, month: string, role: string)
    {
        // B1. chuẩn hóa về date thông thường 
        const standarDate = new Date(`${month}-01`);

        // B2. lấy thời điểm đầu và cuối của tháng
        const startDate = new Date(standarDate);
        startDate.setDate(1);
        startDate.setHours(0,0,0,0);

        const endDate = new Date(standarDate);
        endDate.setMonth(endDate.getMonth()+1, 0); // 0 tức là lùi về 1 ngày của tháng trước => lấy được ngày ở cuối tháng này
        endDate.setHours(23,59,59,999);

        return this.getPricesTimeRange(userId, startDate, endDate, role);
    }

    //1. 	GET /price/ lấy danh sách giá theo ngày, tuần, tháng
    // admin thì lấy hết, còn user chỉ lấy của mình
    async getPricesPeriod(userId: number, role: string, dto: GetPriceByPeriodDto)
    {
        // 1. lấy ra period 
        // 2. trích xuất dữ liệu theo period (xây 3 hàm riêng)
        const typePeriod = dto.typePeriod.trim().toLowerCase()

        if(typePeriod === "day" && dto.date != null)
        {
            return await this.getPricesByDate(userId, dto.date, role);
        }
        if(typePeriod === "week" && dto.week != null)
        {
            return await this.getPricesByWeek(userId, dto.week, role);
        }
        if(typePeriod === "month" && dto.month != null)
        {
            return await this.getPricesByMonth(userId, dto.month, role);
        }
        else throw new BadRequestException(`Không hỗ trợ truy vấn này`);
    }

    // phục vụ cho 2
    private async getRevenueTimeRange(userId: number, startDate: Date, endDate: Date )
    {
        // lấy danh sách sale
        const sales = await this.prismaService.sale.findMany({
            where: {
                soldAt: {gte: startDate, lte: endDate},
                garden: {ownerId: userId},
            },

            include: {
                // gồm vegetables, garden , user name
                vegetables: {select: {name: true}},
                garden: {
                    select: {
                        name: true,
                        owner: { select: {name: true}}
                    }
                }
            },
            orderBy: {soldAt: `desc`},
        });

        // tính tổng doanh thu
        let revenue = 0;
        for(const sale of sales) revenue += Number(sale.totalAmount ?? 0);
        return {
            totalRevenue: revenue,
            sales: sales,
        }
        
    }

    // 0.1. tìm theo ngày
    private async getRevenueByDate(userId: number, date: string)
    {
        // date = '2026-09-15'
        const standarDate = new Date(date); // 2026-09-15T00:00:00.000Z
        standarDate.setHours(0, 0, 0, 0);
        // lấy ra cuối ngày
        
        const endDate = new Date(standarDate);
        endDate.setHours(23,59,59,999);
        // setHours(): Thiết lập giờ theo múi giờ của môi trường chạy Node.js (server).
        // setUTCHours(): Thiết lập giờ theo múi giờ UTC (UTC+0), không phụ thuộc vào múi giờ server.

        return this.getRevenueTimeRange(userId, standarDate, endDate);
    }

    private  async getRevenueByWeek(userId: number, startDateByWeek: string)
    {
        // startDateByWeek = '2026-09-15'
        const standarDate = new Date(startDateByWeek); // 2026-09-15T00:00:00.000Z
        
        // công thức lấy ra cuối tuần và đầu tuần
        // Sử dụng hàm getDay() để lấy thứ trong tuần từ đối tượng Date.
        // cho x là date => x' là thứ trong tuần này. cần tìm y biết y' và x' cùng 1 tuần
        // có y-x = y'-x' <=> y = x-x' + y' mà y' đang muốn là chủ nhật, thứ y' = 7
        // => y=x-x'+7
        const x = standarDate.getDate();
        let x0 = standarDate.getDay(); 
        // quy đổi nếu x0 là chủ nhật thì đổi về 7.
        if(x0 === 0) x0 = 7;

        // lấy ra cuối tuần
        const endDate =  new Date(standarDate);
        endDate.setDate(x-x0+7);
        endDate.setHours(23,59,59,999);

        // lấy ra đầu tiên
        const startDate = new Date(standarDate);
        startDate.setDate(x-x0+1) // thứ 2
        startDate.setHours(0,0,0,0);

        return this.getRevenueTimeRange(userId, startDate, endDate);
    }

    // 0.2 lấy theo tháng (input có dạng month = YYYY-MM)
    private async getRevenueByMonth(userId: number, month: string)
    {
        // B1. chuẩn hóa về date thông thường 
        const standarDate = new Date(`${month}-01`);

        // B2. lấy thời điểm đầu và cuối của tháng
        const startDate = new Date(standarDate);
        startDate.setDate(1);
        startDate.setHours(0,0,0,0);

        const endDate = new Date(standarDate);
        endDate.setMonth(endDate.getMonth()+1, 0); // 0 tức là lùi về 1 ngày của tháng trước => lấy được ngày ở cuối tháng này
        endDate.setHours(23,59,59,999);

        return this.getRevenueTimeRange(userId, startDate, endDate);
    }

    //2.	GET /price/revenue tổng doanh thu theo ngày, tuần, tháng
    // từ Sale, dùng soldAt ở mỗi bản ghi Sale để lấy ra danh sách Sale thuộc khoảng thời gian đó
    // duyệt từng Sale và tính tổng của totalAmount
    async getRevenue(userId: number, dto: GetPriceByPeriodDto)
    {
        // 1. lấy ra period 
        // 2. trích xuất dữ liệu theo period (xây 3 hàm riêng)
        const typePeriod = dto.typePeriod.trim().toLowerCase()

        if(typePeriod === "day" && dto.date != null)
        {
            return await this.getRevenueByDate(userId, dto.date);
        }
        if(typePeriod === "week" && dto.week != null)
        {
            return await this.getRevenueByWeek(userId, dto.week);
        }
        if(typePeriod === "month" && dto.month != null)
        {
            return await this.getRevenueByMonth(userId, dto.month);
        }
        else throw new BadRequestException(`Không hỗ trợ truy vấn này`);
    }

    // model Sale {
    //     id          Int      @id @default(autoincrement())
    //     quantity    Int      @default(0)
    //     unitPrice   Decimal  @db.Decimal(18, 2)
    //     totalAmount Decimal? @db.Decimal(18, 2)
    //     soldAt      DateTime @default(now())
    //     vegetableId Int
    //     gardenId    Int

    //     vegetables Vegetable @relation(fields: [vegetableId], references: [id])
    //     garden     Garden    @relation(fields: [gardenId], references: [id])
    // }
 
}