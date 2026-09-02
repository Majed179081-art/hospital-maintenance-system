const upload = require('../config/multer');
const cloudinary = require('../config/cloudinary');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

const uploadSingle = upload.single('image');

const uploadEquipmentImage = async (req, res) => {
  uploadSingle(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    const { equipmentId } = req.body;
    if (!equipmentId) {
      return res.status(400).json({
        success: false,
        message: 'equipmentId is required',
      });
    }

    try {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'hospital_equipment',
        use_filename: true,
      });

      fs.unlinkSync(req.file.path);

      const equipment = await prisma.equipment.update({
        where: { id: equipmentId },
        data: { imageUrl: result.secure_url },
      });

      res.json({
        success: true,
        data: {
          equipment,
          cloudinary: {
            secure_url: result.secure_url,
            public_id: result.public_id,
          },
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });
};

module.exports = { uploadEquipmentImage };