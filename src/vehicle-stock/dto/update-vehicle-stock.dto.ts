import { PartialType } from '@nestjs/mapped-types';
import { CreateVehicleStockDto } from './create-vehicle-stock.dto';

export class UpdateVehicleStockDto extends PartialType(CreateVehicleStockDto) {}
