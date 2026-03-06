import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { RoutesService } from './routes.service';
import { RoutesController } from './routes.controller';
import { Route } from './entities/route.entity';
import { DailyLog } from '../daily-log/entities/daily-log.entity';
import { Customer } from '../customers/entities/customer.entity';

@Module({
  imports: [SequelizeModule.forFeature([Route, DailyLog, Customer])],
  controllers: [RoutesController],
  providers: [RoutesService],
})
export class RoutesModule {}
