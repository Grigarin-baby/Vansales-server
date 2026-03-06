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
import { VehicleStockService } from './vehicle-stock.service';
import { CreateVehicleStockDto } from './dto/create-vehicle-stock.dto';
import { UpdateVehicleStockDto } from './dto/update-vehicle-stock.dto';


@Controller('vehicle-stock')
export class VehicleStockController {
  constructor(private readonly vehicleStockService: VehicleStockService) {}

  @Post()
 
  create(@Body() createVehicleStockDto: CreateVehicleStockDto) {
    console.log(
      `[VEHICLE STOCK CONTROLLER] ${new Date().toISOString()} - Creating vehicle stock`,
    );
    return this.vehicleStockService.create(createVehicleStockDto);
  }

  @Post('bulk')

  bulkCreate(@Body() items: CreateVehicleStockDto[]) {
    console.log(
      `[VEHICLE STOCK CONTROLLER] ${new Date().toISOString()} - Creating ${items.length} vehicle stock entries`,
    );
    return this.vehicleStockService.bulkCreate(items);
  }

  @Get()
  findAll(@Query('search') search?: string, @Query('date') date?: string) {
    console.log(
      `[VEHICLE STOCK CONTROLLER] ${new Date().toISOString()} - Fetching vehicle stock${search ? ` with search: ${search}` : ''}${date ? ` for date: ${date}` : ''}`,
    );
    return this.vehicleStockService.findAll(search, date);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    console.log(
      `[VEHICLE STOCK CONTROLLER] ${new Date().toISOString()} - Fetching vehicle stock with ID: ${id}`,
    );
    return this.vehicleStockService.findOne(id);
  }

  @Patch(':id')
 
  update(@Param('id') id: string, @Body() updateVehicleStockDto: UpdateVehicleStockDto) {
    console.log(
      `[VEHICLE STOCK CONTROLLER] ${new Date().toISOString()} - Updating vehicle stock with ID: ${id}`,
    );
    return this.vehicleStockService.update(id, updateVehicleStockDto);
  }

  @Delete(':id')

  remove(@Param('id') id: string) {
    console.log(
      `[VEHICLE STOCK CONTROLLER] ${new Date().toISOString()} - Deleting vehicle stock with ID: ${id}`,
    );
    return this.vehicleStockService.remove(id);
  }
}
