import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { saveImage, sweepOrphanImages } from "../services/uploads.service.js";
import { AppError } from "../utils/AppError.js";

/** The stored URL must be absolute: the mobile app loads it directly. */
function publicBaseUrl(req: Request) {
  if (env.PUBLIC_URL) return env.PUBLIC_URL.replace(/\/+$/, "");
  const protocol = req.get("x-forwarded-proto")?.split(",")[0] ?? req.protocol;
  return `${protocol}://${req.get("host")}`;
}

export const adminUploadsController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) throw new AppError(400, 'Send the image in the "file" field');
      const name = await saveImage(req.file.buffer);
      res.status(201).json({ url: `${publicBaseUrl(req)}/uploads/${name}` });
      void sweepOrphanImages();
    } catch (err) {
      next(err);
    }
  },
};
