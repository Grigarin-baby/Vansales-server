import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { UserRoutesController } from './user-routes.controller';
import { UserRoutesService } from './user-routes.service';
import { UserRoute } from './entities/user-route.entity';
import { User } from '../users/entities/user.entity';
import { Route } from '../routes/entities/route.entity';

@Module({
  imports: [SequelizeModule.forFeature([UserRoute, User, Route])],
  controllers: [UserRoutesController],
  providers: [UserRoutesService],
  exports: [UserRoutesService],
})
export class UserRoutesModule {}
