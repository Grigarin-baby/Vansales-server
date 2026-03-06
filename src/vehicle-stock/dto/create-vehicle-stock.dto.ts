import { IsString, IsNotEmpty, IsInt, Min, IsOptional, IsUUID, IsDateString } from 'class-validator';

export class CreateVehicleStockDto {
  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @IsUUID()
  @IsNotEmpty()
  vehicleId: string;

  @IsUUID()
  @IsNotEmpty()
  salesUserId: string;

  @IsInt()
  @Min(0)
  openingQty: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  soldQty?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  replacementQty?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  refundQty?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  remainingQty?: number;

  @IsDateString()
  @IsNotEmpty()
  stockDate: string;
}
