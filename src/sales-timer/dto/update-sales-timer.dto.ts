import { PartialType } from '@nestjs/mapped-types';
import { CreateSalesTimerDto } from './create-sales-timer.dto';

export class UpdateSalesTimerDto extends PartialType(CreateSalesTimerDto) {}
