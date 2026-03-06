import { IsNotEmpty, IsUUID, IsDateString, IsOptional } from 'class-validator';

export class TransferStockDto {
  @IsNotEmpty()
  @IsUUID()
  toVehicleId: string;

  @IsNotEmpty()
  @IsUUID()
  routeId: string;

  @IsNotEmpty()
  @IsDateString()
  date: string;

  @IsOptional()
  @IsDateString()
  fromDate?: string; // The date of the allocation to transfer from (defaults to today if not provided)
}
