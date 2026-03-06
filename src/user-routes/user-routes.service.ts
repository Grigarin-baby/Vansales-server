import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { UserRoute } from './entities/user-route.entity';
import { User } from '../users/entities/user.entity';
import { Route } from '../routes/entities/route.entity';
import { AllocateRoutesDto } from './dto/allocate-routes.dto';
import { DeallocateRoutesDto } from './dto/deallocate-routes.dto';

@Injectable()
export class UserRoutesService {
  constructor(
    @InjectModel(UserRoute)
    private userRouteModel: typeof UserRoute,
    @InjectModel(User)
    private userModel: typeof User,
    @InjectModel(Route)
    private routeModel: typeof Route,
    private sequelize: Sequelize,
  ) {}

  // Allocate routes to a user
  async allocateRoutes(allocateDto: AllocateRoutesDto): Promise<UserRoute[]> {
    const { userId, routeIds } = allocateDto;

    const transaction = await this.sequelize.transaction();

    try {
      // Validate user exists
      const user = await this.userModel.findByPk(userId, { transaction });
      if (!user) {
        await transaction.rollback();
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      // Validate all routes exist
      const routes = await this.routeModel.findAll({
        where: { id: routeIds },
        transaction,
      });

      if (routes.length !== routeIds.length) {
        await transaction.rollback();
        throw new NotFoundException('One or more routes not found');
      }

      // Create user-route allocations (skip if already exists)
      const allocations: UserRoute[] = [];

      for (const routeId of routeIds) {
        // Check if allocation already exists
        const existing = await this.userRouteModel.findOne({
          where: { userId, routeId },
          transaction,
        });

        if (!existing) {
          const allocation = await this.userRouteModel.create(
            { userId, routeId } as any,
            { transaction },
          );
          allocations.push(allocation);
        } else {
          allocations.push(existing);
        }
      }

      await transaction.commit();

      // Return allocations with relationships
      return this.userRouteModel.findAll({
        where: { userId },
        include: [
          { model: User, attributes: ['id', 'firstName', 'lastName', 'email'] },
          { model: Route, attributes: ['id', 'fromLocation', 'toLocation', 'distance'] },
        ],
      });
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Deallocate routes from a user
  async deallocateRoutes(deallocateDto: DeallocateRoutesDto): Promise<{ deleted: boolean; count: number }> {
    const { userId, routeIds } = deallocateDto;

    const transaction = await this.sequelize.transaction();

    try {
      // Validate user exists
      const user = await this.userModel.findByPk(userId, { transaction });
      if (!user) {
        await transaction.rollback();
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      // Delete user-route allocations
      const deletedCount = await this.userRouteModel.destroy({
        where: {
          userId,
          routeId: routeIds,
        },
        transaction,
      });

      await transaction.commit();

      return { deleted: true, count: deletedCount };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Get all routes allocated to a user (only unallocated routes)
  async getUserRoutes(userId: string): Promise<Route[]> {
    // Validate user exists
    const user = await this.userModel.findByPk(userId);
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const userRoutes = await this.userRouteModel.findAll({
      where: { userId },
      include: [
        {
          model: Route,
          where: { isAllocated: false }, // Only get routes not currently allocated for today
          attributes: ['id', 'fromLocation', 'toLocation', 'distance', 'vehicleId', 'isAllocated'],
        },
      ],
    });

    return userRoutes.map((ur) => ur.route);
  }

  // Get all users assigned to a route
  async getRouteUsers(routeId: string): Promise<User[]> {
    // Validate route exists
    const route = await this.routeModel.findByPk(routeId);
    if (!route) {
      throw new NotFoundException(`Route with ID ${routeId} not found`);
    }

    const routeUsers = await this.userRouteModel.findAll({
      where: { routeId },
      include: [
        {
          model: User,
          attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'role', 'status'],
        },
      ],
    });

    return routeUsers.map((ru) => ru.user);
  }

  // Check if a route is allocated to a user
  async isRouteAllocatedToUser(userId: string, routeId: string): Promise<boolean> {
    const allocation = await this.userRouteModel.findOne({
      where: { userId, routeId },
    });

    return !!allocation;
  }

  // Get all route allocations (admin view)
  async getAllAllocations(): Promise<any[]> {
    const allocations = await this.userRouteModel.findAll({
      include: [
        {
          model: User,
          attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'role'],
        },
        {
          model: Route,
          attributes: ['id', 'fromLocation', 'toLocation', 'distance'],
        },
      ],
    });

    // Group by user
    const grouped = allocations.reduce((acc, allocation) => {
      const userId = allocation.userId;

      if (!acc[userId]) {
        acc[userId] = {
          user: allocation.user,
          routes: [],
        };
      }

      acc[userId].routes.push(allocation.route);
      return acc;
    }, {});

    return Object.values(grouped);
  }

  // Replace all routes for a user (bulk update)
  async replaceUserRoutes(userId: string, routeIds: string[]): Promise<UserRoute[]> {
    const transaction = await this.sequelize.transaction();

    try {
      // Validate user exists
      const user = await this.userModel.findByPk(userId, { transaction });
      if (!user) {
        await transaction.rollback();
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      // Validate all routes exist
      if (routeIds.length > 0) {
        const routes = await this.routeModel.findAll({
          where: { id: routeIds },
          transaction,
        });

        if (routes.length !== routeIds.length) {
          await transaction.rollback();
          throw new NotFoundException('One or more routes not found');
        }
      }

      // Delete all existing allocations for this user
      await this.userRouteModel.destroy({
        where: { userId },
        transaction,
      });

      // Create new allocations
      const allocations: UserRoute[] = [];

      for (const routeId of routeIds) {
        const allocation = await this.userRouteModel.create(
          { userId, routeId } as any,
          { transaction },
        );
        allocations.push(allocation);
      }

      await transaction.commit();

      // Return allocations with relationships
      return this.userRouteModel.findAll({
        where: { userId },
        include: [
          { model: User, attributes: ['id', 'firstName', 'lastName', 'email'] },
          { model: Route, attributes: ['id', 'fromLocation', 'toLocation', 'distance'] },
        ],
      });
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Delete all routes for a user
  async deleteAllForUser(userId: string): Promise<{ deleted: boolean; count: number }> {
    const transaction = await this.sequelize.transaction();

    try {
      // Validate user exists
      const user = await this.userModel.findByPk(userId, { transaction });
      if (!user) {
        await transaction.rollback();
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      // Delete all allocations for this user
      const deletedCount = await this.userRouteModel.destroy({
        where: { userId },
        transaction,
      });

      await transaction.commit();

      return { deleted: true, count: deletedCount };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}
