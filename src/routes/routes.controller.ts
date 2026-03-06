import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { RoutesService } from './routes.service';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('routes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RoutesController {
  constructor(private readonly routesService: RoutesService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() createRouteDto: CreateRouteDto) {
    return this.routesService.create(createRouteDto);
  }

  @Get()
  findAll(@Query('search') search?: string) {
    console.log(
      `[ROUTES CONTROLLER] ${new Date().toISOString()} - Fetching routes${search ? ` with search: ${search}` : ''}`,
    );
    return this.routesService.findAll(search);
  }

  @Get('unallocated')
  findUnallocated() {
    console.log(
      `[ROUTES CONTROLLER] ${new Date().toISOString()} - Fetching unallocated routes`,
    );
    return this.routesService.findUnallocated();
  }

  @Get('unallocated/user/:userId')
  @Roles(UserRole.SALES, UserRole.ADMIN)
  findUnallocatedForUser(@Param('userId') userId: string) {
    console.log(
      `[ROUTES CONTROLLER] ${new Date().toISOString()} - Fetching unallocated routes for user ${userId}`,
    );
    return this.routesService.findUnallocatedForUser(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.routesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateRouteDto: UpdateRouteDto) {
    return this.routesService.update(id, updateRouteDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.routesService.remove(id);
  }
}
