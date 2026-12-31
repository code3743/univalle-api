import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { releaseImage } from "./uploads.service.js";

export interface CreateAnnouncementInput {
  title: string;
  description: string;
  imageUrl?: string | null;
  active?: boolean;
  sortOrder?: number;
}

export type UpdateAnnouncementInput = Partial<CreateAnnouncementInput>;

export function listAllAnnouncements() {
  return prisma.announcement.findMany({ orderBy: { sortOrder: "asc" } });
}

export function createAnnouncement(data: CreateAnnouncementInput) {
  return prisma.announcement.create({ data });
}

export async function updateAnnouncement(id: number, patch: UpdateAnnouncementInput) {
  const exists = await prisma.announcement.findUnique({ where: { id } });
  if (!exists) throw new AppError(404, `Announcement ${id} not found`);
  const updated = await prisma.announcement.update({ where: { id }, data: patch });
  if (exists.imageUrl !== updated.imageUrl) await releaseImage(exists.imageUrl);
  return updated;
}

/** Rewrites sortOrder for every announcement; `ids` must list each one once. */
export async function reorderAnnouncements(ids: number[]) {
  const existing = await prisma.announcement.findMany({ select: { id: true } });
  const known = new Set(existing.map((a) => a.id));
  if (ids.length !== known.size || !ids.every((id) => known.has(id))) {
    throw new AppError(409, "The announcement list changed, reload and try again");
  }

  await prisma.$transaction(
    ids.map((id, index) => prisma.announcement.update({ where: { id }, data: { sortOrder: index } })),
  );
  return listAllAnnouncements();
}

export async function deleteAnnouncement(id: number) {
  const exists = await prisma.announcement.findUnique({ where: { id } });
  if (!exists) throw new AppError(404, `Announcement ${id} not found`);
  await prisma.announcement.delete({ where: { id } });
  await releaseImage(exists.imageUrl);
}

export async function listAnnouncements(page: number, limit: number) {
  const skip = (page - 1) * limit;

  const [items, total] = await prisma.$transaction([
    prisma.announcement.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
      skip,
      take: limit,
    }),
    prisma.announcement.count({ where: { active: true } }),
  ]);

  return { items, total };
}
