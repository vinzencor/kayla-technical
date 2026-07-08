import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RequirePermission } from '../iam/permissions.decorator';
import { PermissionsGuard } from '../iam/permissions.guard';
import { PatientRecord } from '../schemas';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { PatientsService } from './patients.service';

@Controller('patients')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get()
  @RequirePermission('view_records')
  getPatients(): Promise<PatientRecord[]> {
    return this.patientsService.findAll();
  }

  @Post()
  @RequirePermission('create_records')
  createPatient(
    @Body() payload: CreatePatientDto,
    @Req() request: Request,
  ): Promise<PatientRecord> {
    return this.patientsService.create(payload, request.user!.id);
  }

  @Patch(':id')
  @RequirePermission('edit_records')
  updatePatient(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() payload: UpdatePatientDto,
  ): Promise<PatientRecord> {
    return this.patientsService.update(id, payload);
  }
}