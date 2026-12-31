import { Router } from "express";
import multer from "multer";
import { adminUploadsController } from "../controllers/admin.uploads.controller.js";
import { requireAdmin } from "../middlewares/requireAdmin.js";

export const adminUploadsRouter = Router();

adminUploadsRouter.use(requireAdmin);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
});

/**
 * @openapi
 * /admin/uploads:
 *   post:
 *     summary: Subir una imagen (se optimiza a WebP)
 *     tags: [Admin - Uploads]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file]
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: URL publica de la imagen
 *       400:
 *         description: Archivo no valido o mayor de 10 MB
 */
adminUploadsRouter.post("/", upload.single("file"), adminUploadsController.create);
