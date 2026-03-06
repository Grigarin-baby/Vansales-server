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
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('payments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.SALES)
  create(@Body() createPaymentDto: CreatePaymentDto) {
    console.log(
      `[PAYMENTS CONTROLLER] ${new Date().toISOString()} - Creating payment`,
    );
    return this.paymentsService.create(createPaymentDto);
  }

  @Get()
  findAll(@Query('search') search?: string) {
    console.log(
      `[PAYMENTS CONTROLLER] ${new Date().toISOString()} - Fetching payments${search ? ` with search: ${search}` : ''}`,
    );
    return this.paymentsService.findAll(search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    console.log(
      `[PAYMENTS CONTROLLER] ${new Date().toISOString()} - Fetching payment with ID: ${id}`,
    );
    return this.paymentsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updatePaymentDto: UpdatePaymentDto) {
    console.log(
      `[PAYMENTS CONTROLLER] ${new Date().toISOString()} - Updating payment with ID: ${id}`,
    );
    return this.paymentsService.update(id, updatePaymentDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    console.log(
      `[PAYMENTS CONTROLLER] ${new Date().toISOString()} - Deleting payment with ID: ${id}`,
    );
    return this.paymentsService.remove(id);
  }
}
