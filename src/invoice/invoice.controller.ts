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
import { InvoiceService } from './invoice.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('invoices')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.SALES)
  create(@Body() createInvoiceDto: CreateInvoiceDto) {
    console.log(
      `[INVOICES CONTROLLER] ${new Date().toISOString()} - Creating invoice: ${createInvoiceDto.invoiceNumber}`,
    );
    return this.invoiceService.create(createInvoiceDto);
  }

  @Get('next-number')
  @Roles(UserRole.ADMIN, UserRole.SALES)
  async getNextInvoiceNumber() {
    const invoiceNumber = await this.invoiceService.generateNextInvoiceNumber();
    return { invoiceNumber };
  }

  @Get()
  findAll(@Query('search') search?: string) {
    console.log(
      `[INVOICES CONTROLLER] ${new Date().toISOString()} - Fetching invoices${search ? ` with search: ${search}` : ''}`,
    );
    return this.invoiceService.findAll(search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    console.log(
      `[INVOICES CONTROLLER] ${new Date().toISOString()} - Fetching invoice with ID: ${id}`,
    );
    return this.invoiceService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateInvoiceDto: UpdateInvoiceDto) {
    console.log(
      `[INVOICES CONTROLLER] ${new Date().toISOString()} - Updating invoice with ID: ${id}`,
    );
    return this.invoiceService.update(id, updateInvoiceDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    console.log(
      `[INVOICES CONTROLLER] ${new Date().toISOString()} - Deleting invoice with ID: ${id}`,
    );
    return this.invoiceService.remove(id);
  }
}
