const express = require('express');
const router = express.Router();
const DenunciaController = require('../controllers/denunciaController');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configurar multer para subida de archivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../public/uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes (JPEG, JPG, PNG, GIF)'));
    }
  }
});

router.post('/crear', upload.array('imagenes', 5), DenunciaController.crear);
router.get('/usuario/:usuarioId', DenunciaController.obtenerPorUsuario);
router.put('/:id/estado', DenunciaController.actualizarEstado);
router.get('/:id', DenunciaController.obtenerPorId);
router.get('/', DenunciaController.obtenerTodas);

module.exports = router;

