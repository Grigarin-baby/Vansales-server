import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { VehicleStockService } from './vehicle-stock.service';
import { VehicleStockController } from './vehicle-stock.controller';
import { VehicleStock } from './entities/vehicle-stock.entity';
import { Product } from '../products/entities/product.entity';

@Module({
  imports: [SequelizeModule.forFeature([VehicleStock, Product])],
  controllers: [VehicleStockController],
  providers: [VehicleStockService],
  exports: [VehicleStockService],
})
export class VehicleStockModule {}
