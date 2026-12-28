import type { Platform } from "@prisma/client";
import { prisma } from "../config/prisma.js";

export interface UpsertVersionInput {
  latestVersion: string;
  minRequiredVersion: string;
  storeUrl: string;
  updateMessage?: string;
  enabled?: boolean;
}

const TRACKED_FIELDS = [
  "enabled",
  "latestVersion",
  "minRequiredVersion",
  "storeUrl",
  "updateMessage",
] as const;

export function listVersions() {
  return prisma.platformVersion.findMany();
}

export function listVersionHistory(platform?: Platform) {
  return prisma.platformVersionHistory.findMany({
    where: platform ? { platform } : undefined,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 100,
  });
}

export function upsertVersion(platform: Platform, data: UpsertVersionInput, changedBy?: string) {
  return prisma.$transaction(async (tx) => {
    const previous = await tx.platformVersion.findUnique({ where: { platform } });
    const next = await tx.platformVersion.upsert({
      where: { platform },
      create: { platform, ...data },
      update: data,
    });

    // Saving without changes is not a publication.
    if (!previous || TRACKED_FIELDS.some((field) => previous[field] !== next[field])) {
      await tx.platformVersionHistory.create({
        data: {
          platform,
          enabled: next.enabled,
          latestVersion: next.latestVersion,
          minRequiredVersion: next.minRequiredVersion,
          storeUrl: next.storeUrl,
          updateMessage: next.updateMessage,
          changedBy,
        },
      });
    }

    return next;
  });
}
