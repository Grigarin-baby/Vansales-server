import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { CreateVehicleStockDto } from './dto/create-vehicle-stock.dto';
import { UpdateVehicleStockDto } from './dto/update-vehicle-stock.dto';
import { VehicleStock } from './entities/vehicle-stock.entity';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class VehicleStockService {
  constructor(
    @InjectModel(VehicleStock)
    private vehicleStockModel: typeof VehicleStock,
    @InjectModel(Product)
    private productModel: typeof Product,
  ) {}

  async bulkCreate(items: CreateVehicleStockDto[]): Promise<VehicleStock[]> {
    const results: VehicleStock[] = [];
    for (const item of items) {
      const result = await this.create(item);
      results.push(result);
    }
    return results;
  }

  async create(createVehicleStockDto: CreateVehicleStockDto) {
    // Calculate remaining quantity
    // Formula: openingQty - soldQty - replacementQty (refundQty does NOT reduce remaining)
    const openingQty = Number(createVehicleStockDto.openingQty) || 0;
    const soldQty = Number(createVehicleStockDto.soldQty) || 0;
    const replacementQty = Number(createVehicleStockDto.replacementQty) || 0;
    const refundQty = Number(createVehicleStockDto.refundQty) || 0;

    // Find the product and check if there's enough stock
    const product = await this.productModel.findByPk(createVehicleStockDto.productId);
    if (!product) {
      throw new NotFoundException(`Product with ID ${createVehicleStockDto.productId} not found`);
    }

    // Get the actual stock value from database
    const currentStock = parseInt(product.getDataValue('totalStockQty')?.toString() || '0');

    console.log(`[VEHICLE STOCK] Product: ${product.getDataValue('name')}, Current stock: ${currentStock}, Requested: ${openingQty}`);

    if (currentStock < openingQty) {
      throw new BadRequestException(
        `Insufficient stock. Available: ${currentStock}, Requested: ${openingQty}`
      );
    }

    // Check if there's already an entry for this vehicle and product combination
    const existingStock = await this.vehicleStockModel.findOne({
      where: {
        vehicleId: createVehicleStockDto.vehicleId,
        productId: createVehicleStockDto.productId,
      },
    });

    if (existingStock) {
      // Entry exists - update the existing quantities
      const existingData = existingStock.get({ plain: true });

      const newOpeningQty = (Number(existingData.openingQty) || 0) + openingQty;
      const newSoldQty = (Number(existingData.soldQty) || 0) + soldQty;
      const newReplacementQty = (Number(existingData.replacementQty) || 0) + replacementQty;
      const newRefundQty = (Number(existingData.refundQty) || 0) + refundQty;

      // Recalculate remaining quantity
      const calculatedRemaining = newOpeningQty - newSoldQty - newReplacementQty;
      const finalRemaining = isNaN(calculatedRemaining) ? 0 : Math.max(0, calculatedRemaining);

      console.log(`[VEHICLE STOCK] Found existing entry. Updating openingQty from ${existingData.openingQty} to ${newOpeningQty}`);

      // Update existing stock entry
      await existingStock.update({
        openingQty: newOpeningQty,
        soldQty: newSoldQty,
        replacementQty: newReplacementQty,
        refundQty: newRefundQty,
        remainingQty: finalRemaining,
        stockDate: createVehicleStockDto.stockDate, // Update to latest stock date
      });

      // Reduce the product's total stock quantity by the new opening qty only
      const newStock = currentStock - openingQty;
      await product.update({
        totalStockQty: newStock,
      });

      console.log(
        `[VEHICLE STOCK] Updated existing entry. Product: ${product.getDataValue('name')}, Reduced stock by: ${openingQty}, New total: ${newStock}`
      );

      return existingStock;
    } else {
      // No existing entry - create new one
      const calculatedRemaining = openingQty - soldQty - replacementQty;
      const finalRemaining = isNaN(calculatedRemaining) ? 0 : Math.max(0, calculatedRemaining);

      // Calculate new stock
      const newStock = currentStock - openingQty;

      console.log(`[VEHICLE STOCK] Creating new entry. Calculated new stock: ${newStock} (${currentStock} - ${openingQty})`);

      // Create the vehicle stock
      const vehicleStock = await this.vehicleStockModel.create({
        ...createVehicleStockDto,
        openingQty,
        soldQty,
        replacementQty,
        refundQty,
        remainingQty: finalRemaining,
      } as any);

      // Reduce the product's total stock quantity
      await product.update({
        totalStockQty: newStock,
      });

      console.log(
        `[VEHICLE STOCK] Successfully created new entry and reduced product stock. Product: ${product.getDataValue('name')}, New total: ${newStock}`
      );

      return vehicleStock;
    }
  }

  findAll(search?: string, date?: string) {
    const baseOptions = {
      include: ['product', 'vehicle', 'salesUser'],
    };

    const whereConditions: any = {};

    // Add date filter if provided
    if (date && date.trim()) {
      whereConditions.stockDate = date.trim();
    }

    // Add search filter if provided
    if (search && search.trim()) {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      return this.vehicleStockModel.findAll({
        ...baseOptions,
        where: {
          ...whereConditions,
          [Op.or]: [
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('product.name')),
              { [Op.like]: searchTerm },
            ),
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('product.productCode')),
              { [Op.like]: searchTerm },
            ),
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('vehicle.vehicleNumber')),
              { [Op.like]: searchTerm },
            ),
          ],
        },
      });
    }

    // If only date filter or no filters
    return this.vehicleStockModel.findAll({
      ...baseOptions,
      where: whereConditions,
    });
  }

  async findOne(id: string) {
    const vehicleStock = await this.vehicleStockModel.findByPk(id, {
      include: ['product', 'vehicle', 'salesUser'],
    });
    if (!vehicleStock) {
      throw new NotFoundException(`Vehicle stock with ID ${id} not found`);
    }
    return vehicleStock;
  }

  async update(id: string, updateVehicleStockDto: UpdateVehicleStockDto) {
    const vehicleStock = await this.findOne(id);

    // Get plain values from Sequelize model instance
    const currentValues = vehicleStock.get({ plain: true });

    // Calculate remaining quantity with updated values
    // Formula: openingQty - soldQty - replacementQty (refundQty does NOT reduce remaining)
    // Use the new value from DTO if provided, otherwise keep the existing value
    const newOpeningQty = Number(updateVehicleStockDto.openingQty ?? currentValues.openingQty ?? 0);
    const soldQty = Number(updateVehicleStockDto.soldQty ?? currentValues.soldQty ?? 0);
    const replacementQty = Number(updateVehicleStockDto.replacementQty ?? currentValues.replacementQty ?? 0);

    // Ensure no NaN values
    const calculatedRemaining = newOpeningQty - soldQty - replacementQty;

    // Ensure remaining is never negative or NaN
    const finalRemaining = isNaN(calculatedRemaining) ? 0 : Math.max(0, calculatedRemaining);

    // If opening quantity changed, adjust the product stock
    const oldOpeningQty = Number(currentValues.openingQty) || 0;
    const qtyDifference = newOpeningQty - oldOpeningQty;

    if (qtyDifference !== 0) {
      const product = await this.productModel.findByPk(currentValues.productId);
      if (!product) {
        throw new NotFoundException(`Product with ID ${currentValues.productId} not found`);
      }

      const currentStock = parseInt(product.getDataValue('totalStockQty')?.toString() || '0');

      // If increasing opening qty, check if there's enough stock
      if (qtyDifference > 0 && currentStock < qtyDifference) {
        throw new BadRequestException(
          `Insufficient stock. Available: ${currentStock}, Additional needed: ${qtyDifference}`
        );
      }

      // Adjust product stock
      // If qtyDifference is positive, we're taking more stock (reduce product stock)
      // If qtyDifference is negative, we're returning stock (increase product stock)
      const newStock = currentStock - qtyDifference;

      await product.update({
        totalStockQty: newStock,
      });

      console.log(
        `[VEHICLE STOCK] Adjusted product ${product.getDataValue('name')} stock by ${-qtyDifference}. New total: ${newStock}`
      );
    }

    return vehicleStock.update({
      ...updateVehicleStockDto,
      remainingQty: finalRemaining,
    });
  }

  async remove(id: string) {
    const vehicleStock = await this.findOne(id);
    const stockData = vehicleStock.get({ plain: true });

    // Return only the remaining (unsold) quantity back to the product's total stock
    // Sold items are already accounted for in sales/invoices
    const product = await this.productModel.findByPk(stockData.productId);
    if (product) {
      const currentStock = parseInt(product.getDataValue('totalStockQty')?.toString() || '0');
      const remainingQty = parseInt(stockData.remainingQty?.toString() || '0');
      const newStock = currentStock + remainingQty;

      await product.update({
        totalStockQty: newStock,
      });

      console.log(
        `[VEHICLE STOCK] Returned ${remainingQty} remaining units to product ${product.getDataValue('name')}. New total: ${newStock}`
      );
    }

    await vehicleStock.destroy();
    return { deleted: true };
  }
}
