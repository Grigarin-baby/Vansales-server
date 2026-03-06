import { IsNotEmpty, IsUUID, IsDateString } from 'class-validator';

export class CreateDailyLogDto {
  @IsUUID()
  @IsNotEmpty()
  vehicleId: string;

  @IsUUID()
  @IsNotEmpty()
  routeId: string;

  @IsDateString()
  @IsNotEmpty()
  date: string;
}
