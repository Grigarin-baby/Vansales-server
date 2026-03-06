import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { Invoice } from './entities/invoice.entity';
import { InvoiceLineItem } from './entities/invoice-line-item.entity';
import { Payment } from '../payments/entities/payment.entity';
import { Return } from '../returns/entities/return.entity';

@Injectable()
export class InvoiceService {
  constructor(
    @InjectModel(Invoice)
    private invoiceModel: typeof Invoice,
    @InjectModel(InvoiceLineItem)
    private invoiceLineItemModel: typeof InvoiceLineItem,
    @InjectModel(Payment)
    private paymentModel: typeof Payment,
    @InjectModel(Return)
    private returnModel: typeof Return,
  ) {}

  async generateNextInvoiceNumber(): Promise<string> {
    try {
      // Find the latest invoice ordered by createdAt descending
      const latestInvoice = await this.invoiceModel.findOne({
        order: [['createdAt', 'DESC']],
      });

      if (!latestInvoice) {
        // No invoices exist yet, start from 000001
        return 'INV-000001';
      }

      // Get plain values from Sequelize model instance
      const invoiceData = latestInvoice.get({ plain: true });

      // Extract the numeric part from the invoice number
      // Format: INV-000001 or INV-000001-1, INV-000001-2, etc.
      const invoiceNumber = invoiceData.invoiceNumber;

      if (!invoiceNumber) {
        // If invoiceNumber doesn't exist, start from 000001
        return 'INV-000001';
      }

      const match = invoiceNumber.match(/INV-(\d+)/);

      if (!match) {
        // If pattern doesn't match, start from 000001
        return 'INV-000001';
      }

      // Increment the number
      const currentNumber = parseInt(match[1], 10);

      // Check if the number is from old timestamp format (> 999999, i.e., more than 6 digits)
      // If so, reset to 000001 to start the new format
      if (currentNumber > 999999) {
        return 'INV-000001';
      }

      const nextNumber = currentNumber + 1;

      // Format as 6-digit number with leading zeros
      const paddedNumber = nextNumber.toString().padStart(6, '0');

      return `INV-${paddedNumber}`;
    } catch (error) {
      console.error('[INVOICE] Error generating invoice number:', error);
      // In case of any error, return a safe default
      return 'INV-000001';
    }
  }

  async create(createInvoiceDto: CreateInvoiceDto) {
    const { lineItems, ...invoiceData } = createInvoiceDto;

    // Create the invoice
    const invoice = await this.invoiceModel.create(invoiceData as any);

    // Create line items for the invoice
    if (lineItems && lineItems.length > 0) {
      const lineItemsWithInvoiceId = lineItems.map((item) => ({
        ...item,
        invoiceId: invoice.id,
      }));
      await this.invoiceLineItemModel.bulkCreate(lineItemsWithInvoiceId);
    }

    // Reload invoice with line items and their products
    return this.invoiceModel.findByPk(invoice.id, {
      include: [
        { association: 'lineItems', include: ['product'] },
        'customer',
        'salesUser',
      ],
    });
  }

  findAll(search?: string) {
    const baseOptions = {
      include: [
        'customer',
        { association: 'lineItems', include: ['product'] },
        'salesUser',
      ],
      order: [['createdAt', 'DESC']] as any,
    };

    if (search && search.trim()) {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      return this.invoiceModel.findAll({
        ...baseOptions,
        where: {
          [Op.or]: [
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('Invoice.invoiceNumber')),
              { [Op.like]: searchTerm },
            ),
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('customer.firstName')),
              { [Op.like]: searchTerm },
            ),
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('customer.lastName')),
              { [Op.like]: searchTerm },
            ),
          ],
        },
      });
    }
    return this.invoiceModel.findAll(baseOptions);
  }

  async findOne(id: string) {
    const invoice = await this.invoiceModel.findByPk(id, {
      include: [
        'customer',
        { association: 'lineItems', include: ['product'] },
        'salesUser',
      ],
    });
    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }
    return invoice;
  }

  async update(id: string, updateInvoiceDto: UpdateInvoiceDto) {
    const invoice = await this.findOne(id);
    return invoice.update(updateInvoiceDto);
  }

  async remove(id: string) {
    const invoice = await this.findOne(id);

    // Check if invoice has any payments
    const paymentCount = await this.paymentModel.count({
      where: { invoiceId: id },
    });

    if (paymentCount > 0) {
      throw new BadRequestException(
        `Cannot delete invoice. This invoice has ${paymentCount} payment(s) associated with it. ` +
        `Deleting invoices with payment history is not allowed to preserve financial records.`
      );
    }

    // Check if invoice has any returns
    const returnCount = await this.returnModel.count({
      where: { invoiceId: id },
    });

    if (returnCount > 0) {
      throw new BadRequestException(
        `Cannot delete invoice. This invoice has ${returnCount} return(s) associated with it. ` +
        `Deleting invoices with return history is not allowed to preserve transaction records.`
      );
    }

    await invoice.destroy();
    return { deleted: true };
  }
}
