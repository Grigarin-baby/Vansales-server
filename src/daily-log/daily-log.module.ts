import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { DailyLogService } from './daily-log.service';
import { DailyLogController } from './daily-log.controller';
import { DailyLog } from './entities/daily-log.entity';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { Route } from '../routes/entities/route.entity';
import { VehicleStock } from '../vehicle-stock/entities/vehicle-stock.entity';
import { UserRoute } from '../user-routes/entities/user-route.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [SequelizeModule.forFeature([DailyLog, Vehicle, Route, VehicleStock, UserRoute, User])],
  controllers: [DailyLogController],
  providers: [DailyLogService],
  exports: [DailyLogService],
})
export class DailyLogModule {}
