import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { UserRoutesService } from './user-routes.service';
import { AllocateRoutesDto } from './dto/allocate-routes.dto';
import { DeallocateRoutesDto } from './dto/deallocate-routes.dto';
import { ReplaceRoutesDto } from './dto/replace-routes.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('user-routes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UserRoutesController {
  constructor(private readonly userRoutesService: UserRoutesService) {}

  // Admin: Allocate routes to a user
  @Post('allocate')
  @Roles(UserRole.ADMIN)
  allocateRoutes(@Body() allocateDto: AllocateRoutesDto) {
    return this.userRoutesService.allocateRoutes(allocateDto);
  }

  // Admin: Deallocate routes from a user
  @Post('deallocate')
  @Roles(UserRole.ADMIN)
  deallocateRoutes(@Body() deallocateDto: DeallocateRoutesDto) {
    return this.userRoutesService.deallocateRoutes(deallocateDto);
  }

  // Admin: Get all allocations
  @Get()
  @Roles(UserRole.ADMIN)
  getAllAllocations() {
    return this.userRoutesService.getAllAllocations();
  }

  // Admin: Get routes allocated to a specific user
  @Get('user/:userId')
  @Roles(UserRole.ADMIN)
  getUserRoutes(@Param('userId') userId: string) {
    return this.userRoutesService.getUserRoutes(userId);
  }

  // Sales: Get my allocated routes
  @Get('my-routes')
  @Roles(UserRole.SALES, UserRole.ADMIN)
  getMyRoutes(@Request() req) {
    const userId = req.user.userId;
    return this.userRoutesService.getUserRoutes(userId);
  }

  // Admin: Replace all routes for a user
  @Put('user/:userId/routes')
  @Roles(UserRole.ADMIN)
  replaceUserRoutes(
    @Param('userId') userId: string,
    @Body() replaceDto: ReplaceRoutesDto,
  ) {
    return this.userRoutesService.replaceUserRoutes(userId, replaceDto.routeIds);
  }

  // Admin: Delete all routes for a user
  @Delete('user/:userId')
  @Roles(UserRole.ADMIN)
  deleteAllForUser(@Param('userId') userId: string) {
    return this.userRoutesService.deleteAllForUser(userId);
  }

  // Admin: Get users assigned to a route
  @Get('route/:routeId/users')
  @Roles(UserRole.ADMIN)
  getRouteUsers(@Param('routeId') routeId: string) {
    return this.userRoutesService.getRouteUsers(routeId);
  }
}
