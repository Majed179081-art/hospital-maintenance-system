const prisma = require('../prisma');

async function testPerformance() {
  console.log('\n🔍 Testing Query Performance...\n');

  console.time('Maintenance Requests with details');
  const requests = await prisma.maintenanceRequest.findMany({
    include: {
      equipment: true,
      reporter: { select: { name: true, email: true } },
      technician: { select: { name: true } },
      workOrders: true,
    },
    take: 10,
  });
  console.timeEnd('Maintenance Requests with details');
  console.log(`   📊 Found ${requests.length} requests`);

  console.time('Monthly maintenance statistics');
  const stats = await prisma.$queryRaw`
    SELECT 
      DATE_TRUNC('month', "createdAt") as month,
      "departmentId",  -- ← غيرناها إلى "departmentId" (بين تنصيص)
      COUNT(*) as total_requests,
      COUNT(CASE WHEN priority = 'URGENT' THEN 1 END) as urgent_requests
    FROM "MaintenanceRequest"
    GROUP BY month, "departmentId"  -- ← غيرناها إلى "departmentId"
    ORDER BY month DESC
    LIMIT 6;
  `;
  console.timeEnd('Monthly maintenance statistics');
  console.log(`   📊 Monthly stats:`, stats);

  console.log('\n✅ Performance test completed!');
}

testPerformance();