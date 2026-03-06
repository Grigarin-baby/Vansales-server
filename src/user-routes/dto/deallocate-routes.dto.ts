import { IsUUID, IsNotEmpty, IsArray, ArrayMinSize } from 'class-validator';

export class DeallocateRoutesDto {
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @IsArray()
  @IsUUID('4', { each: true })
  @ArrayMinSize(1)
  routeIds: string[];
}
