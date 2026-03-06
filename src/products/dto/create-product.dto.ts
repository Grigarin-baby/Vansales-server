import { IsString, IsNotEmpty, IsInt, Min, IsEnum, IsOptional, IsNumber } from 'class-validator';
import { ProductStatus } from '../entities/product.entity';

export class CreateProductDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    productCode: string;

    @IsNumber()
    @Min(0)
    unitPrice: number;

    @IsInt()
    @Min(0)
    @IsOptional()
    totalStockQty?: number;

    @IsEnum(ProductStatus)
    @IsOptional()
    status?: ProductStatus;
}
