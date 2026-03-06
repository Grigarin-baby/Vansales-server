import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { VehiclesService } from './vehicles.service';
import { VehiclesController } from './vehicles.controller';
import { Vehicle } from './entities/vehicle.entity';
import { DailyLog } from '../daily-log/entities/daily-log.entity';
import { VehicleStock } from '../vehicle-stock/entities/vehicle-stock.entity';

@Module({
  imports: [SequelizeModule.forFeature([Vehicle, DailyLog, VehicleStock])],
  controllers: [VehiclesController],
  providers: [VehiclesService],
})
export class VehiclesModule {}
