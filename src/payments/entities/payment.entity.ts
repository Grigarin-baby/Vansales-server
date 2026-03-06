import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  PrimaryKey,
  Default,
} from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';
import { Invoice } from '../../invoice/entities/invoice.entity';

export enum PaymentMethod {
  CASH = 'cash',
  UPI = 'upi',
  CARD = 'card',
}

export enum PaymentStatus {
  PAID = 'paid',
  PARTIALLY_PAID = 'partially paid',
}

@Table
export class Payment extends Model {
  @PrimaryKey
  @Default(() => uuidv4())
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare id: string;

  @ForeignKey(() => Invoice)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  invoiceId: string;

  @BelongsTo(() => Invoice, { onDelete: 'CASCADE' })
  invoice: Invoice;

  @Column({
    type: DataType.ENUM(...Object.values(PaymentMethod)),
    allowNull: false,
  })
  paymentMethod: PaymentMethod;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  paidAmount: number;

  @Column({
    type: DataType.ENUM(...Object.values(PaymentStatus)),
    allowNull: false,
    defaultValue: PaymentStatus.PAID,
  })
  paymentStatus: PaymentStatus;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  paidAt: Date;
}
