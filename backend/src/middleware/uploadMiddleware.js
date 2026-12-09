// Мидлвар для загрузки файлов макетов и аватаров
// Поддерживает форматы: PNG, JPG, SVG, AI, PSD, PDF, ZIP
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '../../uploads');

// Создаём директорию для файлов, если её ещё нет
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Настройка хранилища
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Безопасное имя файла с таймстемпом
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    const cleanBaseName = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_\-\u0400-\u04FF]/g, '_');
    cb(null, `${cleanBaseName}-${uniqueSuffix}${ext}`);
  },
});

// Фильтрация допустимых форматов
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.png', '.jpg', '.jpeg', '.svg', '.ai', '.psd', '.pdf', '.zip'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Неподдерживаемый формат файла: ${ext}. Разрешены: PNG, JPG, SVG, AI, PSD, PDF, ZIP`
      ),
      false
    );
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // макс. размер 50 МБ
  },
});

const chatImageFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
    return cb(null, true);
  }
  cb(new Error('Для чата выберите изображение JPG, PNG или WEBP.'), false);
};

export const chatImageUpload = multer({
  storage,
  fileFilter: chatImageFilter,
  limits: { fileSize: 8 * 1024 * 1024 },
});

const profileImageFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
  if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
    return cb(null, true);
  }
  cb(new Error('Для профиля выберите изображение JPG, PNG или WEBP.'), false);
};

export const profileImageUpload = multer({
  storage,
  fileFilter: profileImageFilter,
  limits: { fileSize: 8 * 1024 * 1024 },
});
