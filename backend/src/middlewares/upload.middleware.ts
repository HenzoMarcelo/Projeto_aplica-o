import multer from "multer";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

function createUpload(directory: string) {
  const uploadDirectory = path.resolve(`uploads/${directory}`);

  fs.mkdirSync(uploadDirectory, { recursive: true });

  const storage = multer.diskStorage({
    destination: (_req, _file, callback) => {
      callback(null, uploadDirectory);
    },

    filename: (_req, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase();
      callback(null, `${randomUUID()}${extension}`);
    },
  });

  return multer({
    storage,
    fileFilter: (_req, file, callback) => {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ];

      if (allowedTypes.includes(file.mimetype)) {
        callback(null, true);
      } else {
        callback(new Error("Formato inválido. Envie JPG, PNG ou WEBP."));
      }
    },
    limits: {
      fileSize: 5 * 1024 * 1024,
    },
  });
}

export const uploadProfileImage = createUpload("profiles");
export const uploadPostImage = createUpload("posts");