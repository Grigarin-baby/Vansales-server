import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CreateSalesTimerDto } from './dto/create-sales-timer.dto';
import { UpdateSalesTimerDto } from './dto/update-sales-timer.dto';
import { SalesTimer } from './entities/sales-timer.entity';

@Injectable()
export class SalesTimerService {
  constructor(
    @InjectModel(SalesTimer)
    private salesTimerModel: typeof SalesTimer,
  ) {}

  create(createSalesTimerDto: CreateSalesTimerDto) {
    return this.salesTimerModel.create(createSalesTimerDto as any);
  }

  findAll() {
    return this.salesTimerModel.findAll({
      include: ['salesUser', 'route', 'vehicle'],
    });
  }

  async findOne(id: string) {
    const salesTimer = await this.salesTimerModel.findByPk(id, {
      include: ['salesUser', 'route', 'vehicle'],
    });
    if (!salesTimer) {
      throw new NotFoundException(`Sales timer with ID ${id} not found`);
    }
    return salesTimer;
  }

  async update(id: string, updateSalesTimerDto: UpdateSalesTimerDto) {
    const salesTimer = await this.findOne(id);
    return salesTimer.update(updateSalesTimerDto);
  }

  async remove(id: string) {
    const salesTimer = await this.findOne(id);
    await salesTimer.destroy();
    return { deleted: true };
  }
}
