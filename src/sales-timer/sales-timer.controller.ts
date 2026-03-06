import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { SalesTimerService } from './sales-timer.service';
import { CreateSalesTimerDto } from './dto/create-sales-timer.dto';
import { UpdateSalesTimerDto } from './dto/update-sales-timer.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('sales-timer')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SalesTimerController {
  constructor(private readonly salesTimerService: SalesTimerService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.SALES)
  create(@Body() createSalesTimerDto: CreateSalesTimerDto) {
    console.log(
      `[SALES TIMER CONTROLLER] ${new Date().toISOString()} - Creating sales timer`,
    );
    return this.salesTimerService.create(createSalesTimerDto);
  }

  @Get()
  findAll() {
    console.log(
      `[SALES TIMER CONTROLLER] ${new Date().toISOString()} - Fetching all sales timers`,
    );
    return this.salesTimerService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    console.log(
      `[SALES TIMER CONTROLLER] ${new Date().toISOString()} - Fetching sales timer with ID: ${id}`,
    );
    return this.salesTimerService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.SALES)
  update(@Param('id') id: string, @Body() updateSalesTimerDto: UpdateSalesTimerDto) {
    console.log(
      `[SALES TIMER CONTROLLER] ${new Date().toISOString()} - Updating sales timer with ID: ${id}`,
    );
    return this.salesTimerService.update(id, updateSalesTimerDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    console.log(
      `[SALES TIMER CONTROLLER] ${new Date().toISOString()} - Deleting sales timer with ID: ${id}`,
    );
    return this.salesTimerService.remove(id);
  }
}
