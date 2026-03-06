import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  // @Roles(UserRole.ADMIN) // Temporarily disabled
  create(@Body() createProductDto: CreateProductDto) {
    console.log(`[PRODUCTS CONTROLLER] ${new Date().toISOString()} - Creating product: ${createProductDto.name}`);
    return this.productsService.create(createProductDto);
  }

  @Get()
  findAll(@Query('search') search?: string) {
    console.log(`[PRODUCTS CONTROLLER] ${new Date().toISOString()} - Fetching products${search ? ` with search: ${search}` : ''}`);
    return this.productsService.findAll(search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    console.log(`[PRODUCTS CONTROLLER] ${new Date().toISOString()} - Fetching product with ID: ${id}`);
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    console.log(`[PRODUCTS CONTROLLER] ${new Date().toISOString()} - Updating product with ID: ${id}`);
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    console.log(`[PRODUCTS CONTROLLER] ${new Date().toISOString()} - Deleting product with ID: ${id}`);
    return this.productsService.remove(id);
  }
}
