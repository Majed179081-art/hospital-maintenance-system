const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcrypt');

async function main() {
  console.log('🌱 Seeding database...');

  // 1. إنشاء قسم
  const department = await prisma.department.create({
    data: {
      name: 'قسم القلب',
    },
  });
  console.log(`✅ Department created: ${department.name}`);

  // 2. إنشاء مستخدم (لو مش موجود)
  const user = await prisma.user.upsert({
    where: { email: 'ahmed@x.com' },
    update: {},
    create: {
      name: 'Ahmed',
      email: 'ahmed@x.com',
      password: await bcrypt.hash('123456', 12),
      role: 'TECHNICIAN',
      departmentId: department.id,
    },
  });
  console.log(`✅ User created: ${user.name}`);

  // 3. إنشاء جهاز
  const equipment = await prisma.equipment.create({
    data: {
      name: 'جهاز رسم قلب',
      model: 'ECG-2000',
      serialNumber: 'SN-12345',
      manufacturer: 'Siemens',
      departmentId: department.id,
      status: 'OPERATIONAL',
      purchaseDate: new Date('2024-01-01'),
      warrantyExpiry: new Date('2026-01-01'),
    },
  });
  console.log(`✅ Equipment created: ${equipment.name}`);

  // 4. إنشاء طلب صيانة
  const request = await prisma.maintenanceRequest.create({
    data: {
      equipmentId: equipment.id,
      departmentId: department.id,
      reportedBy: user.id,
      technicianId: user.id,
      issue: 'الجهاز مش شغال',
      priority: 'HIGH',
      status: 'PENDING',
    },
  });
  console.log(`✅ Maintenance request created: ${request.id}`);

  console.log('🌱 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });