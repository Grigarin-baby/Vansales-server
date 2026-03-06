import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, PrimaryKey, Default } from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';

export enum ProductStatus {
    ACTIVE = 'active',
    INACTIVE = 'inactive',
}

@Table
export class Product extends Model {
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
    declare name: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
        unique: true,
    })
    declare productCode: string;

    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
    })
    declare unitPrice: number;

    @Column({
        type: DataType.INTEGER,
        defaultValue: 0,
    })
    declare totalStockQty: number;

    @Column({
        type: DataType.ENUM(...Object.values(ProductStatus)),
        allowNull: false,
        defaultValue: ProductStatus.ACTIVE,
    })
    declare status: ProductStatus;

    @CreatedAt
    declare createdAt: Date;

    @UpdatedAt
    declare updatedAt: Date;
}
