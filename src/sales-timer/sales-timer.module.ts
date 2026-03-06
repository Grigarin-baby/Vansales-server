import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { SalesTimerService } from './sales-timer.service';
import { SalesTimerController } from './sales-timer.controller';
import { SalesTimer } from './entities/sales-timer.entity';

@Module({
  imports: [SequelizeModule.forFeature([SalesTimer])],
  controllers: [SalesTimerController],
  providers: [SalesTimerService],
  exports: [SalesTimerService],
})
export class SalesTimerModule {}
