import { IsArray, IsUUID } from 'class-validator';

export class ReplaceRoutesDto {
  @IsArray()
  @IsUUID('4', { each: true })
  routeIds: string[];
}
