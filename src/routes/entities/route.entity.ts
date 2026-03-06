import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  ForeignKey,
  BelongsTo,
  HasMany,
  PrimaryKey,
  Default,
} from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';
import { Vehicle } from '../../vehicles/entities/vehicle.entity';
import { Customer } from '../../customers/entities/customer.entity';

@Table
export class Route extends Model {
  @PrimaryKey
  @Default(() => uuidv4())
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare fromLocation: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare toLocation: string;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
  })
  declare distance: number;

  @ForeignKey(() => Vehicle)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  declare vehicleId: string;

  @BelongsTo(() => Vehicle)
  declare vehicle: Vehicle;

  @HasMany(() => Customer)
  declare customers: Customer[];

  @HasMany(() => require('../../user-routes/entities/user-route.entity').UserRoute)
  declare userRoutes: any[];

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: 'is_allocated',
  })
  declare isAllocated: boolean;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;
}
