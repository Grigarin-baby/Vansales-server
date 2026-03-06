import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CreateReturnDto } from './dto/create-return.dto';
import { UpdateReturnDto } from './dto/update-return.dto';
import { Return } from './entities/return.entity';

@Injectable()
export class ReturnsService {
  constructor(
    @InjectModel(Return)
    private returnModel: typeof Return,
  ) {}

  create(createReturnDto: CreateReturnDto) {
    return this.returnModel.create(createReturnDto as any);
  }

  findAll() {
    return this.returnModel.findAll({
      include: ['invoice', 'product', 'customer', 'salesUser'],
    });
  }

  async findOne(id: string) {
    const returnRecord = await this.returnModel.findByPk(id, {
      include: ['invoice', 'product', 'customer', 'salesUser'],
    });
    if (!returnRecord) {
      throw new NotFoundException(`Return with ID ${id} not found`);
    }
    return returnRecord;
  }

  async update(id: string, updateReturnDto: UpdateReturnDto) {
    const returnRecord = await this.findOne(id);
    return returnRecord.update(updateReturnDto);
  }

  async remove(id: string) {
    const returnRecord = await this.findOne(id);
    await returnRecord.destroy();
    return { deleted: true };
  }
}
