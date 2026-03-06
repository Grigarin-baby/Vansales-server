import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ReturnsService } from './returns.service';
import { CreateReturnDto } from './dto/create-return.dto';
import { UpdateReturnDto } from './dto/update-return.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('returns')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReturnsController {
  constructor(private readonly returnsService: ReturnsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.SALES)
  create(@Body() createReturnDto: CreateReturnDto) {
    console.log(
      `[RETURNS CONTROLLER] ${new Date().toISOString()} - Creating return`,
    );
    return this.returnsService.create(createReturnDto);
  }

  @Get()
  findAll() {
    console.log(
      `[RETURNS CONTROLLER] ${new Date().toISOString()} - Fetching all returns`,
    );
    return this.returnsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    console.log(
      `[RETURNS CONTROLLER] ${new Date().toISOString()} - Fetching return with ID: ${id}`,
    );
    return this.returnsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateReturnDto: UpdateReturnDto) {
    console.log(
      `[RETURNS CONTROLLER] ${new Date().toISOString()} - Updating return with ID: ${id}`,
    );
    return this.returnsService.update(id, updateReturnDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    console.log(
      `[RETURNS CONTROLLER] ${new Date().toISOString()} - Deleting return with ID: ${id}`,
    );
    return this.returnsService.remove(id);
  }
}
