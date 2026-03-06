import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';
import { Route } from './entities/route.entity';
import { DailyLog } from '../daily-log/entities/daily-log.entity';
import { Customer } from '../customers/entities/customer.entity';

@Injectable()
export class RoutesService {
  constructor(
    @InjectModel(Route)
    private routeModel: typeof Route,
    @InjectModel(DailyLog)
    private dailyLogModel: typeof DailyLog,
    @InjectModel(Customer)
    private customerModel: typeof Customer,
  ) {}

  // Get unallocated routes for a specific user (only routes allocated to them)
  async findUnallocatedForUser(userId: string) {
    const UserRoute = require('../user-routes/entities/user-route.entity').UserRoute;

    return this.routeModel.findAll({
      include: [
        {
          model: UserRoute,
          where: { userId },
          required: true, // INNER JOIN - only routes allocated to this user
          attributes: [],
        },
      ],
      where: {
        isAllocated: false, // And not currently allocated for today
      },
    });
  }

  create(createRouteDto: CreateRouteDto) {
    // Convert empty string vehicleId to null for database
    const data = {
      ...createRouteDto,
      vehicleId: createRouteDto.vehicleId && createRouteDto.vehicleId.trim() !== ''
        ? createRouteDto.vehicleId
        : null,
    };

    return this.routeModel.create(data as any);
  }

  findAll(search?: string) {
    if (search && search.trim()) {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      return this.routeModel.findAll({
        where: {
          [Op.or]: [
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('fromLocation')),
              { [Op.like]: searchTerm },
            ),
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('toLocation')),
              { [Op.like]: searchTerm },
            ),
          ],
        },
      });
    }
    return this.routeModel.findAll();
  }

  findUnallocated() {
    return this.routeModel.findAll({
      where: {
        isAllocated: false,
      },
    });
  }

  async findOne(id: string) {
    const route = await this.routeModel.findByPk(id);
    if (!route) {
      throw new NotFoundException(`Route with ID ${id} not found`);
    }
    return route;
  }

  async update(id: string, updateRouteDto: UpdateRouteDto) {
    const route = await this.findOne(id);

    // Convert empty string vehicleId to null for database
    const data = {
      ...updateRouteDto,
      vehicleId: updateRouteDto.vehicleId && updateRouteDto.vehicleId.trim() !== ''
        ? updateRouteDto.vehicleId
        : null,
    };

    return route.update(data);
  }

  async remove(id: string) {
    const route = await this.findOne(id);

    // Check if route has any daily logs (historical records)
    const dailyLogCount = await this.dailyLogModel.count({
      where: { routeId: id },
    });

    if (dailyLogCount > 0) {
      throw new BadRequestException(
        `Cannot delete route. This route has ${dailyLogCount} daily log record(s). ` +
        `Please mark it as inactive instead to preserve historical data.`
      );
    }

    // Check if route has any customers assigned
    const customerCount = await this.customerModel.count({
      where: { routeId: id },
    });

    if (customerCount > 0) {
      throw new BadRequestException(
        `Cannot delete route. This route has ${customerCount} customer(s) assigned to it. ` +
        `Please reassign the customers to another route first.`
      );
    }

    await route.destroy();
    return { deleted: true };
  }
}
