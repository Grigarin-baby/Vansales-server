import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { DailyLogService } from './daily-log.service';
import { CreateDailyLogDto } from './dto/create-daily-log.dto';
import { TransferStockDto } from './dto/transfer-stock.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('daily-log')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DailyLogController {
  constructor(private readonly dailyLogService: DailyLogService) {}

  @Post()
  @Roles(UserRole.SALES)
  create(@Body() createDailyLogDto: CreateDailyLogDto, @Request() req: any) {
    console.log(
      `[DAILY LOG CONTROLLER] ${new Date().toISOString()} - Creating daily log for user: ${req.user.userId}`,
    );
    return this.dailyLogService.create(createDailyLogDto, req.user.userId);
  }

  @Get('today')
  @Roles(UserRole.SALES)
  findToday(@Request() req: any) {
    console.log(
      `[DAILY LOG CONTROLLER] ${new Date().toISOString()} - Checking today's log for user: ${req.user.userId}`,
    );
    return this.dailyLogService.findTodayByUser(req.user.userId);
  }

  @Get('date/:date')
  @Roles(UserRole.SALES)
  findByDate(@Param('date') date: string, @Request() req: any) {
    console.log(
      `[DAILY LOG CONTROLLER] ${new Date().toISOString()} - Checking log for date ${date} for user: ${req.user.userId}`,
    );
    return this.dailyLogService.findByDateForUser(req.user.userId, date);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  findAll() {
    console.log(
      `[DAILY LOG CONTROLLER] ${new Date().toISOString()} - Fetching all daily logs`,
    );
    return this.dailyLogService.findAll();
  }

  @Post('transfer')
  @Roles(UserRole.SALES)
  transfer(@Body() transferStockDto: TransferStockDto, @Request() req: any) {
    console.log(
      `[DAILY LOG CONTROLLER] ${new Date().toISOString()} - Transferring stock for user: ${req.user.userId}`,
    );
    return this.dailyLogService.transfer(req.user.userId, transferStockDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    console.log(
      `[DAILY LOG CONTROLLER] ${new Date().toISOString()} - Fetching daily log with ID: ${id}`,
    );
    return this.dailyLogService.findOne(id);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.SALES)
  deallocate(@Param('id') id: string) {
    console.log(
      `[DAILY LOG CONTROLLER] ${new Date().toISOString()} - Deallocating daily log with ID: ${id}`,
    );
    return this.dailyLogService.deallocate(id);
  }
}
