import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { DailyLog } from './entities/daily-log.entity';
import { CreateDailyLogDto } from './dto/create-daily-log.dto';
import { TransferStockDto } from './dto/transfer-stock.dto';
import { Vehicle } from '../vehicles/entities/vehicle.entity';
import { Route } from '../routes/entities/route.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { VehicleStock } from '../vehicle-stock/entities/vehicle-stock.entity';
import { UserRoute } from '../user-routes/entities/user-route.entity';

@Injectable()
export class DailyLogService {
  constructor(
    @InjectModel(DailyLog)
    private dailyLogModel: typeof DailyLog,
    @InjectModel(Vehicle)
    private vehicleModel: typeof Vehicle,
    @InjectModel(Route)
    private routeModel: typeof Route,
    @InjectModel(User)
    private userModel: typeof User,
    @InjectModel(UserRoute)
    private userRouteModel: typeof UserRoute,
    @InjectModel(VehicleStock)
    private vehicleStockModel: typeof VehicleStock,
    private sequelize: Sequelize,
  ) {}

  async create(createDailyLogDto: CreateDailyLogDto, userId: string) {
    const { vehicleId, routeId, date } = createDailyLogDto;

    // Use transaction to ensure atomicity
    const transaction = await this.sequelize.transaction();

    try {
      // Check if user already has a log for this date
      const existingLog = await this.dailyLogModel.findOne({
        where: { userId, date },
        transaction,
      });

      if (existingLog) {
        await transaction.rollback();
        throw new ConflictException('You already have an allocation for this date');
      }

      // Validate user exists and get their role
      const user = await this.userModel.findByPk(userId, { transaction });
      if (!user) {
        await transaction.rollback();
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      // Validate and check vehicle allocation
      const vehicle = await this.vehicleModel.findByPk(vehicleId, { transaction });
      if (!vehicle) {
        await transaction.rollback();
        throw new NotFoundException(`Vehicle with ID ${vehicleId} not found`);
      }
      if (vehicle.isAllocated) {
        await transaction.rollback();
        throw new BadRequestException('This vehicle is already allocated');
      }

      // Validate and check route allocation
      const route = await this.routeModel.findByPk(routeId, { transaction });
      if (!route) {
        await transaction.rollback();
        throw new NotFoundException(`Route with ID ${routeId} not found`);
      }
      if (route.isAllocated) {
        await transaction.rollback();
        throw new BadRequestException('This route is already allocated');
      }

      // For SALES users, validate they have this route allocated to them
      if (user.role === UserRole.SALES) {
        const routeAllocation = await this.userRouteModel.findOne({
          where: { userId, routeId },
          transaction,
        });

        if (!routeAllocation) {
          await transaction.rollback();
          throw new ForbiddenException(
            'This route is not allocated to you. Please select from your allocated routes.',
          );
        }
      }

      // Create daily log entry
      const dailyLog = await this.dailyLogModel.create(
        {
          userId,
          vehicleId,
          routeId,
          date,
        } as any,
        { transaction },
      );

      // Update vehicle allocation status
      await vehicle.update({ isAllocated: true }, { transaction });

      // Update route allocation status
      await route.update({ isAllocated: true }, { transaction });

      // Commit transaction
      await transaction.commit();

      // Fetch the created log with relationships
      return this.dailyLogModel.findByPk(dailyLog.id, {
        include: [
          { model: User, attributes: ['id', 'firstName', 'lastName', 'email'] },
          { model: Vehicle, attributes: ['id', 'vehicleNumber', 'vehicleName', 'vehicleType'] },
          { model: Route, attributes: ['id', 'fromLocation', 'toLocation', 'distance'] },
        ],
      });
    } catch (error) {
      // Rollback on any error
      if (transaction) {
        try {
          await transaction.rollback();
        } catch (rollbackError) {
          // Transaction might already be rolled back
        }
      }
      throw error;
    }
  }

  async findTodayByUser(userId: string) {
    const today = new Date().toISOString().split('T')[0];

    return this.dailyLogModel.findOne({
      where: { userId, date: today },
      include: [
        { model: User, attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: Vehicle, attributes: ['id', 'vehicleNumber', 'vehicleName', 'vehicleType'] },
        { model: Route, attributes: ['id', 'fromLocation', 'toLocation', 'distance'] },
      ],
    });
  }

  async findByDateForUser(userId: string, date: string) {
    return this.dailyLogModel.findOne({
      where: { userId, date },
      include: [
        { model: User, attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: Vehicle, attributes: ['id', 'vehicleNumber', 'vehicleName', 'vehicleType'] },
        { model: Route, attributes: ['id', 'fromLocation', 'toLocation', 'distance'] },
      ],
    });
  }

  async findAll() {
    return this.dailyLogModel.findAll({
      include: [
        { model: User, attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: Vehicle, attributes: ['id', 'vehicleNumber', 'vehicleName', 'vehicleType'] },
        { model: Route, attributes: ['id', 'fromLocation', 'toLocation', 'distance'] },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  async findOne(id: string) {
    const dailyLog = await this.dailyLogModel.findByPk(id, {
      include: [
        { model: User, attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: Vehicle, attributes: ['id', 'vehicleNumber', 'vehicleName', 'vehicleType'] },
        { model: Route, attributes: ['id', 'fromLocation', 'toLocation', 'distance'] },
      ],
    });

    if (!dailyLog) {
      throw new NotFoundException(`Daily log with ID ${id} not found`);
    }

    return dailyLog;
  }

  async deallocate(id: string) {
    const transaction = await this.sequelize.transaction();

    try {
      const dailyLog = await this.dailyLogModel.findByPk(id, { transaction });
      if (!dailyLog) {
        await transaction.rollback();
        throw new NotFoundException(`Daily log with ID ${id} not found`);
      }

      // Reset vehicle allocation
      await this.vehicleModel.update(
        { isAllocated: false },
        { where: { id: dailyLog.vehicleId }, transaction },
      );

      // Reset route allocation
      await this.routeModel.update(
        { isAllocated: false },
        { where: { id: dailyLog.routeId }, transaction },
      );

      // Delete the daily log
      await dailyLog.destroy({ transaction });

      await transaction.commit();

      return { deleted: true };
    } catch (error) {
      if (transaction) {
        try {
          await transaction.rollback();
        } catch (rollbackError) {
          // Transaction might already be rolled back
        }
      }
      throw error;
    }
  }

  async transfer(userId: string, transferDto: TransferStockDto) {
    const { toVehicleId, routeId, date, fromDate } = transferDto;
    const transaction = await this.sequelize.transaction();

    try {
      // 1. Find daily log for user - use fromDate if provided, otherwise use today
      const sourceDate = fromDate || new Date().toISOString().split('T')[0];
      const currentLog = await this.dailyLogModel.findOne({
        where: { userId, date: sourceDate },
        transaction,
      });

      if (!currentLog) {
        await transaction.rollback();
        throw new NotFoundException(`No allocation found for date ${sourceDate}`);
      }

      const oldVehicleId = currentLog.vehicleId;
      const oldRouteId = currentLog.routeId;

      // 2. Validate new vehicle exists and is unallocated (unless it's the same)
      const newVehicle = await this.vehicleModel.findByPk(toVehicleId, { transaction });
      if (!newVehicle) {
        await transaction.rollback();
        throw new NotFoundException(`Vehicle with ID ${toVehicleId} not found`);
      }
      if (newVehicle.isAllocated && toVehicleId !== oldVehicleId) {
        await transaction.rollback();
        throw new BadRequestException('Target vehicle is already allocated');
      }

      // 3. Validate new route exists and is unallocated (unless it's the same)
      const newRoute = await this.routeModel.findByPk(routeId, { transaction });
      if (!newRoute) {
        await transaction.rollback();
        throw new NotFoundException(`Route with ID ${routeId} not found`);
      }
      if (newRoute.isAllocated && routeId !== oldRouteId) {
        await transaction.rollback();
        throw new BadRequestException('Target route is already allocated');
      }

      // 3a. For SALES users, validate they have the new route allocated to them
      const user = await this.userModel.findByPk(userId, { transaction });
      if (!user) {
        await transaction.rollback();
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      if (user.role === UserRole.SALES) {
        const routeAllocation = await this.userRouteModel.findOne({
          where: { userId, routeId },
          transaction,
        });

        if (!routeAllocation) {
          await transaction.rollback();
          throw new ForbiddenException(
            'This route is not allocated to you. Please select from your allocated routes.',
          );
        }
      }

      // 4. Transfer all vehicle stock from old vehicle to new vehicle
      const [updatedCount] = await this.vehicleStockModel.update(
        { vehicleId: toVehicleId },
        { where: { vehicleId: oldVehicleId }, transaction },
      );

      console.log(
        `[TRANSFER] Transferred ${updatedCount} stock entries from vehicle ${oldVehicleId} to ${toVehicleId}`,
      );

      // 5. Mark old vehicle as unallocated (if different from new)
      if (oldVehicleId !== toVehicleId) {
        await this.vehicleModel.update(
          { isAllocated: false },
          { where: { id: oldVehicleId }, transaction },
        );
      }

      // 6. Mark old route as unallocated (if different from new)
      if (oldRouteId !== routeId) {
        await this.routeModel.update(
          { isAllocated: false },
          { where: { id: oldRouteId }, transaction },
        );
      }

      // 7. Mark new vehicle as allocated
      await this.vehicleModel.update(
        { isAllocated: true },
        { where: { id: toVehicleId }, transaction },
      );

      // 8. Mark new route as allocated
      await this.routeModel.update(
        { isAllocated: true },
        { where: { id: routeId }, transaction },
      );

      // 9. Update or recreate daily log based on whether date is changing
      let newLog;
      if (date === sourceDate) {
        // Same date - just update the existing log
        await currentLog.update(
          {
            vehicleId: toVehicleId,
            routeId,
          },
          { transaction },
        );
        newLog = currentLog;
      } else {
        // Different date - check if target date already has an allocation
        const existingTargetLog = await this.dailyLogModel.findOne({
          where: { userId, date },
          transaction,
        });

        if (existingTargetLog) {
          await transaction.rollback();
          throw new BadRequestException(
            `You already have an allocation for ${date}. Please deallocate that first or choose a different date.`,
          );
        }

        // Delete current daily log and create new one
        await currentLog.destroy({ transaction });
        newLog = await this.dailyLogModel.create(
          {
            userId,
            vehicleId: toVehicleId,
            routeId,
            date,
          } as any,
          { transaction },
        );
      }

      await transaction.commit();

      console.log(
        `[TRANSFER] Successfully created new daily log ${newLog.id} for user ${userId}`,
      );

      // Return new log with relationships
      return this.dailyLogModel.findByPk(newLog.id, {
        include: [
          { model: User, attributes: ['id', 'firstName', 'lastName', 'email'] },
          { model: Vehicle, attributes: ['id', 'vehicleNumber', 'vehicleName', 'vehicleType'] },
          { model: Route, attributes: ['id', 'fromLocation', 'toLocation', 'distance'] },
        ],
      });
    } catch (error) {
      if (transaction) {
        try {
          await transaction.rollback();
        } catch (rollbackError) {
          // Transaction might already be rolled back
        }
      }
      throw error;
    }
  }
}
