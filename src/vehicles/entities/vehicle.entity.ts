import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  ForeignKey,
  BelongsTo,
  PrimaryKey,
  Default,
} from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';
import { Route } from '../../routes/entities/route.entity';

export enum VehicleType {
  BIKE = 'Bike',
  VAN = 'Van',
  TRUCK = 'Truck',
  OTHER = 'Other',
}

export enum VehicleStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

@Table
export class Vehicle extends Model {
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
    unique: true,
  })
  declare vehicleNumber: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  declare vehicleName: string;

  @Column({
    type: DataType.ENUM(...Object.values(VehicleType)),
    allowNull: true,
    defaultValue: VehicleType.VAN,
  })
  declare vehicleType: VehicleType;

  @Column({
    type: DataType.ENUM(...Object.values(VehicleStatus)),
    allowNull: false,
    defaultValue: VehicleStatus.ACTIVE,
  })
  declare status: VehicleStatus;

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
