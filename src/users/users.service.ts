import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { RefreshToken } from '../auth/entities/refresh-token.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User)
    private userModel: typeof User,
    @InjectModel(RefreshToken)
    private refreshTokenModel: typeof RefreshToken,
  ) { }

  async create(createUserDto: CreateUserDto) {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    return this.userModel.create({
      ...createUserDto,
      password: hashedPassword,
    } as any);
  }

  findAll(search?: string) {
    if (search && search.trim()) {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      return this.userModel.findAll({
        where: {
          [Op.or]: [
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('firstName')),
              { [Op.like]: searchTerm },
            ),
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('lastName')),
              { [Op.like]: searchTerm },
            ),
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('email')),
              { [Op.like]: searchTerm },
            ),
          ],
        },
      });
    }
    return this.userModel.findAll();
  }

  async findOne(id: string) {
    const user = await this.userModel.findByPk(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.findOne(id);

    // Hash password if it's being updated
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    return user.update(updateUserDto);
  }

  async remove(id: string) {
    const user = await this.findOne(id);

    // Delete all refresh tokens for this user first
    await this.refreshTokenModel.destroy({
      where: { userId: id },
    });

    // Now delete the user
    await user.destroy();
    return { deleted: true };
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.userModel.findOne({ where: { email } });
    return user ? user.get({ plain: true }) as any : null;
  }

  async login(email: string, password: string) {
    const user = await this.userModel.findOne({ where: { email } });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Return user data without password
    const { password: _, ...userWithoutPassword } = user.get();
    return userWithoutPassword;
  }
}
