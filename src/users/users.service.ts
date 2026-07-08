import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { hash } from 'bcryptjs';
import { DataSource, Repository } from 'typeorm';
import { TENANT_DATA_SOURCE } from '../common/constants/di-tokens';
import { HospitalUser } from '../schemas';
import { AssignRoleDto } from './dto/assign-role.dto';
import { CreateHospitalUserDto } from './dto/create-hospital-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class UsersService {
  private readonly usersRepository: Repository<HospitalUser>;

  constructor(
    @Inject(TENANT_DATA_SOURCE) private readonly dataSource: DataSource,
  ) {
    this.usersRepository = this.dataSource.getRepository(HospitalUser);
  }

  async createUser(payload: CreateHospitalUserDto) {
    const email = payload.email.toLowerCase();
    const existing = await this.usersRepository.findOne({ where: { email } });

    if (existing) {
      throw new BadRequestException('User already exists with this email');
    }

    const passwordHash = await hash(payload.password, 10);
    const user = this.usersRepository.create({
      fullName: payload.fullName,
      email,
      passwordHash,
      role: payload.role,
      isActive: true,
    });

    const saved = await this.usersRepository.save(user);
    return {
      id: saved.id,
      fullName: saved.fullName,
      email: saved.email,
      role: saved.role,
    };
  }

  async assignRole(userId: string, payload: AssignRoleDto) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.role = payload.role;
    const saved = await this.usersRepository.save(user);
    return {
      id: saved.id,
      fullName: saved.fullName,
      email: saved.email,
      role: saved.role,
    };
  }
}
