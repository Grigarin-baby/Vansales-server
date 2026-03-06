import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { AuthModule } from './auth/auth.module';
import { User } from './users/entities/user.entity';
import { Product } from './products/entities/product.entity';
import { RefreshToken } from './auth/entities/refresh-token.entity';
import { InvoiceModule } from './invoice/invoice.module';
import { VehiclesModule } from './vehicles/vehicles.module';
import { RoutesModule } from './routes/routes.module';
import { CustomersModule } from './customers/customers.module';
import { Vehicle } from './vehicles/entities/vehicle.entity';
import { Route } from './routes/entities/route.entity';
import { Customer } from './customers/entities/customer.entity';
import { Invoice } from './invoice/entities/invoice.entity';
import { VehicleStock } from './vehicle-stock/entities/vehicle-stock.entity';
import { Payment } from './payments/entities/payment.entity';
import { SalesTimer } from './sales-timer/entities/sales-timer.entity';
import { Return } from './returns/entities/return.entity';
import { InvoiceLineItem } from './invoice/entities/invoice-line-item.entity';
import { VehicleStockModule } from './vehicle-stock/vehicle-stock.module';
import { PaymentsModule } from './payments/payments.module';
import { SalesTimerModule } from './sales-timer/sales-timer.module';
import { ReturnsModule } from './returns/returns.module';
import { DailyLogModule } from './daily-log/daily-log.module';
import { DailyLog } from './daily-log/entities/daily-log.entity';
import { UserRoutesModule } from './user-routes/user-routes.module';
import { UserRoute } from './user-routes/entities/user-route.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        dialect: 'postgres',
        host: config.get('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get('DB_USERNAME'),
        password: config.get('DB_PASSWORD'),
        database: config.get('DB_NAME'),

        models: [
          User,
          Product,
          RefreshToken,
          Vehicle,
          Route,
          Customer,
          Invoice,
          InvoiceLineItem,
          VehicleStock,
          Payment,
          SalesTimer,
          Return,
          DailyLog,
          UserRoute,
        ],
        // autoLoadModels: true,
        // synchronize: true,
        // sync: { alter: true },
        // logging: false,
      }),
      inject: [ConfigService],
    }),
    UsersModule,
    ProductsModule,
    AuthModule,
    InvoiceModule,
    VehiclesModule,
    RoutesModule,
    CustomersModule,
    VehicleStockModule,
    PaymentsModule,
    SalesTimerModule,
    ReturnsModule,
    DailyLogModule,
    UserRoutesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
