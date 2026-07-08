import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RequirePermission } from '../iam/permissions.decorator';
import { PermissionsGuard } from '../iam/permissions.guard';
import { AssignRoleDto } from './dto/assign-role.dto';
import { CreateHospitalUserDto } from './dto/create-hospital-user.dto';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @RequirePermission('user:create')
  createUser(@Body() payload: CreateHospitalUserDto) {
    return this.usersService.createUser(payload);
  }

  @Patch(':id/role')
  @RequirePermission('user:assign_role')
  assignRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() payload: AssignRoleDto,
  ) {
    return this.usersService.assignRole(id, payload);
  }
}
