import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'print-it-red/artworks',
    resource_type: 'auto',
    allowed_formats: ['pdf', 'png', 'jpg', 'jpeg', 'zip', 'cdr', 'ai', 'eps'],
  },
});

export const uploadArtwork = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB max print file
});