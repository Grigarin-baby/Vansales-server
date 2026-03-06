import { IsString, IsNotEmpty, IsOptional, IsNumber, IsUUID, ValidateIf } from 'class-validator';

export class CreateRouteDto {
  @IsString()
  @IsNotEmpty()
  fromLocation: string;

  @IsString()
  @IsNotEmpty()
  toLocation: string;

  @IsNumber()
  @IsOptional()
  distance?: number;

  @ValidateIf((o) => o.vehicleId !== null && o.vehicleId !== undefined && o.vehicleId !== '')
  @IsUUID()
  @IsOptional()
  vehicleId?: string;
}
