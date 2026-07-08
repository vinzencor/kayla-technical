import 'reflect-metadata';
import { hash } from 'bcryptjs';
import { PatientRecord, PlatformUser } from '../schemas';
import { PlatformDataSourceFactory } from '../tenancy/platform-data-source.factory';
import { TenantConnectionFactory } from '../tenancy/tenant-connection.factory';

const TENANTS = ['acme', 'globex'] as const;
const PLATFORM_ADMIN_EMAIL = 'rahul@gmail.com';
const PLATFORM_ADMIN_PASSWORD = '123456789';
const PLATFORM_ADMIN_NAME = 'Platform Admin';

const SAMPLE_DATA: Omit<PatientRecord, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    patientId: 'P-1001',
    diagnosis: 'Diabetes Type 2',
    status: 'under_review',
    createdBy: 'seed-script',
  },
  {
    patientId: 'P-1002',
    diagnosis: 'Hypertension',
    status: 'active',
    createdBy: 'seed-script',
  },
];

async function seed(): Promise<void> {
  const connectionFactory = new TenantConnectionFactory();
  const platformDataSourceFactory = new PlatformDataSourceFactory();

  try {
    const platformDataSource = await platformDataSourceFactory.getDataSource();
    const platformUserRepository = platformDataSource.getRepository(PlatformUser);
    const existingPlatformAdmin = await platformUserRepository.findOne({
      where: { email: PLATFORM_ADMIN_EMAIL },
    });

    const adminPasswordHash = await hash(PLATFORM_ADMIN_PASSWORD, 10);
    if (!existingPlatformAdmin) {
      const platformAdmin = platformUserRepository.create({
        fullName: PLATFORM_ADMIN_NAME,
        email: PLATFORM_ADMIN_EMAIL,
        passwordHash: adminPasswordHash,
        role: 'platform_admin',
        isActive: true,
      });
      await platformUserRepository.save(platformAdmin);
      console.log('Seeded platform admin credentials');
    } else {
      existingPlatformAdmin.fullName = PLATFORM_ADMIN_NAME;
      existingPlatformAdmin.passwordHash = adminPasswordHash;
      existingPlatformAdmin.isActive = true;
      await platformUserRepository.save(existingPlatformAdmin);
      console.log('Updated platform admin credentials');
    }

    for (const tenantId of TENANTS) {
      const dataSource = await connectionFactory.getTenantDataSource(tenantId);
      const repository = dataSource.getRepository(PatientRecord);

      await repository.clear();
      await repository.save(SAMPLE_DATA);
      console.log(`Seeded tenant: ${tenantId}`);
    }

    console.log('Seeding completed successfully.');
  } finally {
    await connectionFactory.closeAll();
  }
}

seed().catch((error: unknown) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
