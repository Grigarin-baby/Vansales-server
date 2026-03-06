import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { InvoiceService } from './invoice.service';
import { InvoiceController } from './invoice.controller';
import { Invoice } from './entities/invoice.entity';
import { InvoiceLineItem } from './entities/invoice-line-item.entity';
import { Product } from '../products/entities/product.entity';
import { Payment } from '../payments/entities/payment.entity';
import { Return } from '../returns/entities/return.entity';

@Module({
  imports: [SequelizeModule.forFeature([Invoice, InvoiceLineItem, Product, Payment, Return])],
  controllers: [InvoiceController],
  providers: [InvoiceService],
})
export class InvoiceModule {}
