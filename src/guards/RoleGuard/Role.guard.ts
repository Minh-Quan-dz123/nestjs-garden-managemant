// context: ExecutionContext (làm việc với context của request)
// Phương thức	Giá trị trả về
// context.getClass()	Class Controller đang được gọi
// context.getHandler()	Phương thức Controller đang được gọi
// context.getType()	Loại ngữ cảnh: HTTP, RPC, WebSocket...
// context.getArgs()	Mảng các đối số của ngữ cảnh thực thi
    // [request, response, next]
// context.getArgByIndex(index)	Đối số tại vị trí index
// context.switchToHttp()	Đối tượng hỗ trợ truy cập ngữ cảnh HTTP
    // Phương thức này trả về một đối tượng có ba phương thức:
    // Phương thức	Giá trị trả về
    // getRequest()	HTTP Request
    // getResponse()	HTTP Response
    // getNext()	Hàm next của HTTP adapter, nếu có
// context.switchToRpc()	Đối tượng hỗ trợ truy cập ngữ cảnh RPC
// context.switchToWs()	Đối tượng hỗ trợ truy cập ngữ cảnh WebSocket


// Reflector (đọc metadata của 1 api) có bốn phương thức đọc metadata chính:
// Phương thức	Chức năng
// get()	    Đọc metadata của một đối tượng
// getAll()	    Đọc metadata của nhiều đối tượng
// getAllAndOverride()	Lấy metadata đầu tiên khác undefined theo thứ tự ưu tiên
// getAllAndMerge()	    Gộp metadata từ nhiều đối tượng

import { Reflector } from "@nestjs/core";
import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { ForbiddenException } from "@nestjs/common";

@Injectable()
export class RoleGuard implements CanActivate
{
    constructor(private readonly reflector: Reflector) {}

    // canActivate(context: ExecutionContext): boolean
    canActivate(context: ExecutionContext): boolean 
    {
        // B1. lấy danh sách Role được api cho phép truy cập (từ @SetMetada('role': [....])) 
        // B2. kiểm tra nếu api này ko yêu cầu role thì return true;
        // B3. lấy thông tin role của user sau bước jwtAuthGuard ra để so sánh với danh sách Role trên rồi trả kết quả
        const roles = this.reflector.getAllAndOverride<string[]>('roles', [context.getHandler(), context.getClass()]);

        if(!roles || roles.length === 0) return true;

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if(!user || !roles.includes(user.role)) throw new ForbiddenException('Không có quyền truy cập');

        return true; 
    }
}