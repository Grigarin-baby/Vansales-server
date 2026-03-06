import { Table, Column, Model, DataType, CreatedAt, UpdatedAt, HasMany } from 'sequelize-typescript';

export enum UserSex {
    MALE = 'male',
    FEMALE = 'female',
    OTHER = 'other',
}

export enum UserRole {
    ADMIN = 'ADMIN',
    SALES = 'SALES',
}

export enum UserStatus {
    ACTIVE = 'active',
    INACTIVE = 'inactive',
}

@Table
export class User extends Model {
    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true,
    })
    declare id: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare firstName: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare lastName: string;

    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare age: number;

    @Column({
        type: DataType.ENUM(...Object.values(UserSex)),
        defaultValue: UserSex.OTHER,
    })
    declare sex: UserSex;

    @Column({
        type: DataType.DATEONLY,
        allowNull: false,
    })
    declare dob: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
        validate: {
            isEmail: true,
        },
    })
    declare email: string;

    @Column({
        type: DataType.ENUM(...Object.values(UserRole)),
        allowNull: false,
        defaultValue: UserRole.SALES,
    })
    declare role: UserRole;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare password: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
        validate: {
            is: /^[0-9]{10}$/,
        },
    })
    declare phoneNumber: string;

    @Column({
        type: DataType.ENUM(...Object.values(UserStatus)),
        allowNull: false,
        defaultValue: UserStatus.ACTIVE,
    })
    declare status: UserStatus;

    @HasMany(() => require('../../user-routes/entities/user-route.entity').UserRoute)
    declare userRoutes: any[];

    @CreatedAt
    declare createdAt: Date;

    @UpdatedAt
    declare updatedAt: Date;
}
