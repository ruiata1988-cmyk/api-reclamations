// Réception des pièces jointes (images, PDF, documents) avec multer
const multer = require('multer');
const path = require('path');

const ALLOWED = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'text/plain',
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', '..', 'uploads')),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `inc${req.params.id}_${Date.now()}_${Math.round(Math.random() * 1e6)}${ext}`);
  },
});

module.exports = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 5 }, // 5 fichiers de 5 Mo maximum
  fileFilter: (req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) cb(null, true);
    else cb(Object.assign(new Error('Type de fichier non autorisé (images, PDF, TXT et Word uniquement).'), { status: 400 }));
  },
});
