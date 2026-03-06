import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  ForeignKey,
  BelongsTo,
  PrimaryKey,
  Default,
} from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';
import { Invoice } from '../../invoice/entities/invoice.entity';
import { Product } from '../../products/entities/product.entity';
import { Customer } from '../../customers/entities/customer.entity';
import { User } from '../../users/entities/user.entity';

export enum ReturnType {
  REFUND = 'Refund',
  REPLACEMENT = 'Replacement',
}

@Table
export class Return extends Model {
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

  @ForeignKey(() => Product)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  productId: string;

  @BelongsTo(() => Product, { onDelete: 'CASCADE' })
  product: Product;

  @ForeignKey(() => Customer)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  customerId: string;

  @BelongsTo(() => Customer, { onDelete: 'CASCADE' })
  customer: Customer;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  salesUserId: string;

  @BelongsTo(() => User)
  salesUser: User;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  returnQty: number;

  @Column({
    type: DataType.ENUM(...Object.values(ReturnType)),
    allowNull: false,
  })
  returnType: ReturnType;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  refundQuantity: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  replacementQuantity: number;

  @CreatedAt
  declare createdAt: Date;
}
