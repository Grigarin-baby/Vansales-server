import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../users/entities/user.entity';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.get<UserRole[]>('roles', context.getHandler());
        if (!requiredRoles) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        console.log(`[ROLES GUARD] Required roles: ${JSON.stringify(requiredRoles)}`);
        console.log(`[ROLES GUARD] User role: ${user.role} (type: ${typeof user.role})`);
        console.log(`[ROLES GUARD] Match: ${requiredRoles.some((role) => user.role === role)}`);

        return requiredRoles.some((role) => user.role === role);
    }
}
