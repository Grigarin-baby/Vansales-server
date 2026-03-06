import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product)
    private productModel: typeof Product,
  ) { }

  create(createProductDto: CreateProductDto) {
    return this.productModel.create(createProductDto as any);
  }

  findAll(search?: string) {
    if (search && search.trim()) {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      return this.productModel.findAll({
        where: {
          [Op.or]: [
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('name')),
              { [Op.like]: searchTerm },
            ),
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('productCode')),
              { [Op.like]: searchTerm },
            ),
          ],
        },
      });
    }
    return this.productModel.findAll();
  }

  async findOne(id: string) {
    const product = await this.productModel.findByPk(id);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    const product = await this.findOne(id);
    return product.update(updateProductDto);
  }

  async remove(id: string) {
    const product = await this.findOne(id);
    await product.destroy();
    return { deleted: true };
  }
}
