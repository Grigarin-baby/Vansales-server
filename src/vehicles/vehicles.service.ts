import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { Vehicle, VehicleStatus } from './entities/vehicle.entity';
import { DailyLog } from '../daily-log/entities/daily-log.entity';
import { VehicleStock } from '../vehicle-stock/entities/vehicle-stock.entity';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectModel(Vehicle)
    private vehicleModel: typeof Vehicle,
    @InjectModel(DailyLog)
    private dailyLogModel: typeof DailyLog,
    @InjectModel(VehicleStock)
    private vehicleStockModel: typeof VehicleStock,
  ) {}

  create(createVehicleDto: CreateVehicleDto) {
    return this.vehicleModel.create(createVehicleDto as any);
  }

  findAll(search?: string) {
    if (search && search.trim()) {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      return this.vehicleModel.findAll({
        where: {
          [Op.or]: [
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('vehicleNumber')),
              { [Op.like]: searchTerm },
            ),
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('vehicleName')),
              { [Op.like]: searchTerm },
            ),
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.cast(Sequelize.col('vehicleType'), 'TEXT')),
              { [Op.like]: searchTerm },
            ),
          ],
        },
      });
    }
    return this.vehicleModel.findAll();
  }

  findUnallocated() {
    return this.vehicleModel.findAll({
      where: {
        isAllocated: false,
        status: VehicleStatus.ACTIVE,
      },
    });
  }

  async findOne(id: string) {
    const vehicle = await this.vehicleModel.findByPk(id);
    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${id} not found`);
    }
    return vehicle;
  }

  async update(id: string, updateVehicleDto: UpdateVehicleDto) {
    const vehicle = await this.findOne(id);
    return vehicle.update(updateVehicleDto);
  }

  async remove(id: string) {
    const vehicle = await this.findOne(id);

    // Check if vehicle has any daily logs (historical records)
    const dailyLogCount = await this.dailyLogModel.count({
      where: { vehicleId: id },
    });

    if (dailyLogCount > 0) {
      throw new BadRequestException(
        `Cannot delete vehicle. This vehicle has ${dailyLogCount} daily log record(s). ` +
        `Please mark it as inactive instead to preserve historical data.`
      );
    }

    // Check if vehicle has any vehicle stock records
    const vehicleStockCount = await this.vehicleStockModel.count({
      where: { vehicleId: id },
    });

    if (vehicleStockCount > 0) {
      throw new BadRequestException(
        `Cannot delete vehicle. This vehicle has ${vehicleStockCount} vehicle stock record(s). ` +
        `Please mark it as inactive instead to preserve inventory history.`
      );
    }

    await vehicle.destroy();
    return { deleted: true };
  }
}
