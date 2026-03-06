import { IsOptional, IsString, IsNumber } from 'class-validator';

export class UpdateRouteDto {
  @IsString()
  @IsOptional()
  from?: string;

  @IsString()
  @IsOptional()
  to?: string;

  @IsNumber()
  @IsOptional()
  distance?: number;

  @IsString()
  @IsOptional()
  location?: string;

  @IsString()
  @IsOptional()
  vehicleId?: string | null;
}
