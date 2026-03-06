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
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';


@Controller('customers')

export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()

  create(@Body() createCustomerDto: CreateCustomerDto) {
    console.log(
      `[CUSTOMERS CONTROLLER] ${new Date().toISOString()} - Creating customer: ${createCustomerDto.firstName} ${createCustomerDto.lastName}`,
    );
    return this.customersService.create(createCustomerDto);
  }

  @Get()
  findAll(@Query('search') search?: string) {
    console.log(
      `[CUSTOMERS CONTROLLER] ${new Date().toISOString()} - Fetching customers${search ? ` with search: ${search}` : ''}`,
    );
    return this.customersService.findAll(search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    console.log(
      `[CUSTOMERS CONTROLLER] ${new Date().toISOString()} - Fetching customer with ID: ${id}`,
    );
    return this.customersService.findOne(id);
  }

  @Patch(':id')

  update(@Param('id') id: string, @Body() updateCustomerDto: UpdateCustomerDto) {
    console.log(
      `[CUSTOMERS CONTROLLER] ${new Date().toISOString()} - Updating customer with ID: ${id}`,
    );
    return this.customersService.update(id, updateCustomerDto);
  }

  @Delete(':id')
 
  remove(@Param('id') id: string) {
    console.log(
      `[CUSTOMERS CONTROLLER] ${new Date().toISOString()} - Deleting customer with ID: ${id}`,
    );
    return this.customersService.remove(id);
  }
}
