const maintenanceService = require('../services/maintenance.service');

const createRequest = async (req, res) => {
  try {
    const data = {
      equipmentId: req.body.equipmentId,
      departmentId: req.body.departmentId,
      issue: req.body.issue,
      priority: req.body.priority,
      technicianId: req.body.technicianId,
      reporterId: req.user.id,
    };

    const result = await maintenanceService.createFullMaintenanceRequest(data);

    res.status(201).json({
      success: true,
      message: 'Maintenance request created successfully',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const completeRequest = async (req, res) => {
  const { id } = req.params;
  const { notes, actualHours } = req.body;

  try {
    const result = await maintenanceService.completeMaintenance(id, notes, actualHours);

    res.json({
      success: true,
      message: 'Maintenance request completed successfully',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { createRequest, completeRequest };