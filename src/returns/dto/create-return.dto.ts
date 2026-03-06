import { IsUUID, IsNotEmpty, IsInt, Min, IsEnum, IsOptional } from 'class-validator';
import { ReturnType } from '../entities/return.entity';

export class CreateReturnDto {
  @IsUUID()
  @IsNotEmpty()
  invoiceId: string;

  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @IsUUID()
  @IsNotEmpty()
  customerId: string;

  @IsUUID()
  @IsNotEmpty()
  salesUserId: string;

  @IsInt()
  @IsNotEmpty()
  @Min(1)
  returnQty: number;

  @IsEnum(ReturnType)
  @IsNotEmpty()
  returnType: ReturnType;

  @IsInt()
  @Min(0)
  @IsOptional()
  refundQuantity?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  replacementQuantity?: number;
}
