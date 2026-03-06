import { Table, Column, Model, DataType, ForeignKey, BelongsTo, CreatedAt, UpdatedAt } from 'sequelize-typescript';
import { User } from '../../users/entities/user.entity';

@Table({
    tableName: 'auth',
})
export class RefreshToken extends Model {
    @Column({
        type: DataType.STRING,
        allowNull: false,
        unique: true,
    })
    declare token: string;

    @ForeignKey(() => User)
    @Column({
        type: DataType.UUID,
        allowNull: false,
    })
    declare userId: string;

    @BelongsTo(() => User, { onDelete: 'CASCADE' })
    declare user: User;

    @Column({
        type: DataType.DATE,
        allowNull: false,
    })
    declare expiresAt: Date;

    @Column({
        type: DataType.BOOLEAN,
        defaultValue: false,
    })
    declare isRevoked: boolean;

    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    declare deviceInfo: string;

    @CreatedAt
    declare createdAt: Date;

    @UpdatedAt
    declare updatedAt: Date;
}
