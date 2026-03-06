import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { Payment } from './entities/payment.entity';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment)
    private paymentModel: typeof Payment,
  ) {}

  create(createPaymentDto: CreatePaymentDto) {
    return this.paymentModel.create(createPaymentDto as any);
  }

  findAll(search?: string) {
    const baseOptions = {
      include: [
        {
          association: 'invoice',
          include: ['customer', 'salesUser', 'lineItems'],
        },
      ],
    };

    if (search && search.trim()) {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      return this.paymentModel.findAll({
        ...baseOptions,
        where: {
          [Op.or]: [
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.cast(Sequelize.col('Payment.paymentMethod'), 'TEXT')),
              { [Op.like]: searchTerm },
            ),
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('invoice.invoiceNumber')),
              { [Op.like]: searchTerm },
            ),
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('invoice->customer.firstName')),
              { [Op.like]: searchTerm },
            ),
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('invoice->customer.lastName')),
              { [Op.like]: searchTerm },
            ),
          ],
        },
      });
    }
    return this.paymentModel.findAll(baseOptions);
  }

  async findOne(id: string) {
    const payment = await this.paymentModel.findByPk(id, {
      include: [
        {
          association: 'invoice',
          include: ['customer', 'salesUser', 'lineItems'],
        },
      ],
    });
    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }
    return payment;
  }

  async update(id: string, updatePaymentDto: UpdatePaymentDto) {
    const payment = await this.findOne(id);
    return payment.update(updatePaymentDto);
  }

  async remove(id: string) {
    const payment = await this.findOne(id);
    await payment.destroy();
    return { deleted: true };
  }
}
