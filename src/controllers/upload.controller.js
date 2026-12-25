const upload = require('../config/multer');
const cloudinary = require('../config/cloudinary');
const prisma = require('../prisma');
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
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        success: false,
        message: 'equipmentId is required',
      });
    }

    // ✅ التحقق المسبق من وجود الجهاز
    const existingEquipment = await prisma.equipment.findUnique({
      where: { id: equipmentId },
    });

    if (!existingEquipment) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(404).json({
        success: false,
        message: 'Equipment not found with this ID',
      });
    }

    try {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'hospital_equipment',
        use_filename: true,
      });

      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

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
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      // ✅ معالجة خطأ P2025 (Record not found)
      if (error.code === 'P2025') {
        return res.status(404).json({
          success: false,
          message: 'Equipment not found',
        });
      }

      res.status(500).json({
        success: false,
        message: 'Something went wrong during upload',
      });
    }
  });
};

module.exports = { uploadEquipmentImage };