import {
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { TENANT_DATA_SOURCE } from '../common/constants/di-tokens';
import { PatientRecord } from '../schemas';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';

@Injectable({ scope: Scope.REQUEST })
export class PatientsService {
  private readonly patientsRepository: Repository<PatientRecord>;

  constructor(
    @Inject(TENANT_DATA_SOURCE) private readonly dataSource: DataSource,
  ) {
    this.patientsRepository = this.dataSource.getRepository(PatientRecord);
  }

  async findAll(): Promise<PatientRecord[]> {
    return this.patientsRepository.find({ order: { createdAt: 'DESC' } });
  }

  async create(
    payload: CreatePatientDto,
    createdBy: string,
  ): Promise<PatientRecord> {
    const patientRecord = this.patientsRepository.create({
      ...payload,
      createdBy,
    });

    return this.patientsRepository.save(patientRecord);
  }

  async update(
    id: string,
    payload: UpdatePatientDto,
  ): Promise<PatientRecord> {
    const patientRecord = await this.patientsRepository.findOne({
      where: { id },
    });

    if (!patientRecord) {
      throw new NotFoundException(`Patient record ${id} not found`);
    }

    Object.assign(patientRecord, payload);
    return this.patientsRepository.save(patientRecord);
  }
}