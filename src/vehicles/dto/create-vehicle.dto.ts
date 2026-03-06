import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';
import { VehicleType, VehicleStatus } from '../entities/vehicle.entity';

export class CreateVehicleDto {

  @IsString()
  @IsNotEmpty()
  vehicleName: string;

  @IsString()
  @IsNotEmpty()
  vehicleNumber: string;

  @IsEnum(VehicleType)
  @IsNotEmpty()
  vehicleType: VehicleType;

  @IsEnum(VehicleStatus)
  @IsOptional()
  status?: VehicleStatus;
}
