import { IsUUID, IsNotEmpty, IsInt, IsDateString, IsOptional } from 'class-validator';

export class CreateSalesTimerDto {
  @IsUUID()
  @IsNotEmpty()
  salesUserId: string;

  @IsUUID()
  @IsNotEmpty()
  routeId: string;

  @IsUUID()
  @IsNotEmpty()
  vehicleId: string;

  @IsDateString()
  @IsNotEmpty()
  checkInTime: string;

  @IsDateString()
  @IsOptional()
  checkOutTime?: string;

  @IsInt()
  @IsOptional()
  totalDuration?: number;
}
