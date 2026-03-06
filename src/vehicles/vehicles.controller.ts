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
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('vehicles')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() createVehicleDto: CreateVehicleDto) {
    console.log(
      `[VEHICLES CONTROLLER] ${new Date().toISOString()} - Creating vehicle: ${createVehicleDto.vehicleNumber}`,
    );
    return this.vehiclesService.create(createVehicleDto);
  }

  @Get()
  findAll(@Query('search') search?: string) {
    console.log(
      `[VEHICLES CONTROLLER] ${new Date().toISOString()} - Fetching vehicles${search ? ` with search: ${search}` : ''}`,
    );
    return this.vehiclesService.findAll(search);
  }

  @Get('unallocated')
  findUnallocated() {
    console.log(
      `[VEHICLES CONTROLLER] ${new Date().toISOString()} - Fetching unallocated vehicles`,
    );
    return this.vehiclesService.findUnallocated();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    console.log(
      `[VEHICLES CONTROLLER] ${new Date().toISOString()} - Fetching vehicle with ID: ${id}`,
    );
    return this.vehiclesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateVehicleDto: UpdateVehicleDto) {
    console.log(
      `[VEHICLES CONTROLLER] ${new Date().toISOString()} - Updating vehicle with ID: ${id}`,
    );
    return this.vehiclesService.update(id, updateVehicleDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    console.log(
      `[VEHICLES CONTROLLER] ${new Date().toISOString()} - Deleting vehicle with ID: ${id}`,
    );
    return this.vehiclesService.remove(id);
  }
}
