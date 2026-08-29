const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createFullMaintenanceRequest = async (data) => {
  const { equipmentId, departmentId, issue, priority, technicianId, reporterId } = data;

  const result = await prisma.$transaction(async (tx) => {
    const request = await tx.maintenanceRequest.create({
      data: {
        equipmentId,
        departmentId,
        reportedBy: reporterId,
        technicianId,
        issue,
        priority,
        status: 'PENDING',
      },
    });

    const workOrder = await tx.workOrder.create({
      data: {
        maintenanceRequestId: request.id,
        assignedToId: technicianId,
        description: `Fix issue: ${issue}`,
        status: 'PENDING',
      },
    });

    if (priority === 'URGENT') {
      await tx.equipment.update({
        where: { id: equipmentId },
        data: { status: 'IN_MAINTENANCE' },
      });
    }

    await tx.notification.create({
      data: {
        userId: departmentId,
        title: 'New Maintenance Request',
        content: `Urgent maintenance request for equipment ${equipmentId}`,
        type: 'MAINTENANCE',
      },
    });

    return { request, workOrder };
  });

  return result;
};

const completeMaintenance = async (requestId, notes, actualHours) => {
  const result = await prisma.$transaction(async (tx) => {
    const request = await tx.maintenanceRequest.update({
      where: { id: requestId },
      data: {
        status: 'COMPLETED',
        notes,
      },
      include: { equipment: true },
    });

    await tx.workOrder.updateMany({
      where: { maintenanceRequestId: requestId },
      data: {
        status: 'COMPLETED',
        actualHours,
        completedAt: new Date(),
      },
    });

    await tx.equipment.update({
      where: { id: request.equipmentId },
      data: { status: 'OPERATIONAL' },
    });

    return request;
  });

  return result;
};

module.exports = { createFullMaintenanceRequest, completeMaintenance };