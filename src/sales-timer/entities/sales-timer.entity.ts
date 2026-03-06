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
import { User } from '../../users/entities/user.entity';
import { Route } from '../../routes/entities/route.entity';
import { Vehicle } from '../../vehicles/entities/vehicle.entity';

@Table
export class SalesTimer extends Model {
  @PrimaryKey
  @Default(() => uuidv4())
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare id: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  salesUserId: string;

  @BelongsTo(() => User)
  salesUser: User;

  @ForeignKey(() => Route)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  routeId: string;

  @BelongsTo(() => Route)
  route: Route;

  @ForeignKey(() => Vehicle)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  vehicleId: string;

  @BelongsTo(() => Vehicle)
  vehicle: Vehicle;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  checkInTime: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  checkOutTime: Date;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Duration in minutes',
  })
  totalDuration: number;
}
