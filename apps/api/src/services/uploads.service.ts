import { randomUUID } from "node:crypto";
import { mkdir, readdir, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

export const UPLOAD_DIR = path.resolve(env.UPLOAD_DIR);

const MAX_SIZE_PX = 1600;
const ACCEPTED_FORMATS = ["jpeg", "png", "webp", "gif", "heif"];
/** Uploads nothing points to are kept this long, so an in-progress save is never affected. */
const ORPHAN_AGE_MS = 24 * 60 * 60 * 1000;
/** Only files this service created are ever deleted. */
const FILE_NAME = /^[0-9a-f-]{36}\.webp$/;

/** Resizes and re-encodes to WebP (dropping metadata such as GPS), returns the file name. */
export async function saveImage(input: Buffer) {
  let output: Buffer;
  try {
    const image = sharp(input, { animated: true });
    const { format } = await image.metadata();
    if (!format || !ACCEPTED_FORMATS.includes(format)) throw new Error("unsupported format");

    output = await image
      .rotate()
      .resize({ width: MAX_SIZE_PX, height: MAX_SIZE_PX, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    throw new AppError(400, "The file is not a supported image (JPG, PNG, WebP, GIF or AVIF)");
  }

  const name = `${randomUUID()}.webp`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), output);
  return name;
}

async function isReferenced(name: string) {
  const where = { imageUrl: { endsWith: `/uploads/${name}` } };
  const [announcements, banners] = await prisma.$transaction([
    prisma.announcement.count({ where }),
    prisma.welcomeBanner.count({ where }),
  ]);
  return announcements + banners > 0;
}

async function removeIfUnreferenced(name: string) {
  if (!FILE_NAME.test(name) || (await isReferenced(name))) return;
  await unlink(path.join(UPLOAD_DIR, name));
}

/**
 * Call after a record stops using `url`. External URLs are ignored.
 * Never throws: the record is already saved, and the sweep retries later.
 */
export async function releaseImage(url: string | null | undefined) {
  const name = url?.split("/uploads/")[1];
  if (!name) return;
  try {
    await removeIfUnreferenced(name);
  } catch (err) {
    console.error(`Could not delete upload ${name}`, err);
  }
}

/** Deletes uploads left behind by saves that failed or were abandoned. */
export async function sweepOrphanImages() {
  try {
    for (const name of await readdir(UPLOAD_DIR)) {
      const { mtimeMs } = await stat(path.join(UPLOAD_DIR, name));
      if (Date.now() - mtimeMs > ORPHAN_AGE_MS) await removeIfUnreferenced(name);
    }
  } catch (err) {
    console.error("Could not sweep orphan uploads", err);
  }
}
