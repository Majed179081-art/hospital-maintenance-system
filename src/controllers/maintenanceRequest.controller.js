const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getMaintenanceRequestWithDetails = async (req, res) => {
  const { id } = req.params;

  const request = await prisma.maintenanceRequest.findUnique({
    where: { id },
    include: {
      equipment: true,
      department: true,
      reporter: {
        select: { id: true, name: true, email: true, role: true },
      },
      technician: {
        select: { id: true, name: true, email: true, role: true },
      },
      workOrders: {
        include: {
          assignedTo: {
            select: { id: true, name: true },
          },
        },
      },
    },
  });

  if (!request) {
    return res.status(404).json({ message: 'Maintenance request not found' });
  }

  res.json({ data: request });
};

const getAllMaintenanceRequestsWithComments = async (req, res) => {
  const requests = await prisma.maintenanceRequest.findMany({
    include: {
      equipment: {
        select: { id: true, name: true, model: true, serialNumber: true },
      },
      department: {
        select: { id: true, name: true },
      },
      reporter: {
        select: { id: true, name: true },
      },
      technician: {
        select: { id: true, name: true },
      },
      comments: {
        where: { parentId: null },
        include: {
          user: {
            select: { id: true, name: true, role: true },
          },
          replies: {
            include: {
              user: {
                select: { id: true, name: true, role: true },
              },
            },
          },
        },
      },
      workOrders: {
        include: {
          assignedTo: {
            select: { id: true, name: true },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ data: requests });
};

const createMaintenanceRequest = async (req, res) => {
  const { equipmentId, departmentId, issue, priority, technicianId } = req.body;
  const reporterId = req.user.id;

  const request = await prisma.maintenanceRequest.create({
    data: {
      equipmentId,
      departmentId,
      reportedBy: reporterId,
      technicianId,
      issue,
      priority,
      status: 'PENDING',
    },
    include: {
      equipment: true,
      reporter: {
        select: { id: true, name: true },
      },
      technician: {
        select: { id: true, name: true },
      },
    },
  });

  res.status(201).json({ data: request });
};

const addComment = async (req, res) => {
  const { requestId } = req.params;
  const { content, parentId } = req.body;
  const userId = req.user.id;

  const comment = await prisma.comment.create({
    data: {
      userId,
      maintenanceRequestId: requestId,
      content,
      parentId: parentId || null,
    },
    include: {
      user: {
        select: { id: true, name: true, role: true },
      },
      replies: {
        include: {
          user: {
            select: { id: true, name: true, role: true },
          },
        },
      },
    },
  });

  res.status(201).json({ data: comment });
};

const updateRequestStatus = async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  const updated = await prisma.maintenanceRequest.update({
    where: { id },
    data: { status, notes },
    include: {
      equipment: true,
      technician: {
        select: { id: true, name: true },
      },
    },
  });

  res.json({ data: updated });
};

module.exports = {
  getMaintenanceRequestWithDetails,
  getAllMaintenanceRequestsWithComments,
  createMaintenanceRequest,
  addComment,
  updateRequestStatus,
};