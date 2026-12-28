import type { Platform } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

export interface CreateModuleInput {
  key: string;
  label: string;
  icon: string;
  route: string;
  color: string;
  description?: string;
  enabledIos?: boolean;
  enabledAndroid?: boolean;
  disabled?: boolean;
  disabledMessage?: string;
  quickAccessOrder?: number | null;
  sortOrder?: number;
}

export type UpdateModuleInput = Partial<Omit<CreateModuleInput, "key">>;

export function listModules() {
  return prisma.appModule.findMany({ orderBy: { sortOrder: "asc" } });
}

export async function listPublicModules(platform: Platform) {
  const modules = await prisma.appModule.findMany({ orderBy: { sortOrder: "asc" } });

  const enabledModules = modules.filter((module) =>
    platform === "IOS" ? module.enabledIos : module.enabledAndroid,
  );

  const items = enabledModules.map((module) => ({
    key: module.key,
    label: module.label,
    icon: module.icon,
    route: module.route,
    color: module.color,
    disabled: module.disabled,
    disabledMessage: module.disabled ? module.disabledMessage : null,
  }));

  const quickAccess = enabledModules
    .filter((module) => module.quickAccessOrder !== null && !module.disabled)
    .sort((a, b) => a.quickAccessOrder! - b.quickAccessOrder!)
    .map((module) => module.key);

  return { items, quickAccess };
}

export function createModule(data: CreateModuleInput) {
  return prisma.appModule.create({ data });
}

export async function updateModule(key: string, patch: UpdateModuleInput) {
  const exists = await prisma.appModule.findUnique({ where: { key } });
  if (!exists) throw new AppError(404, `Module ${key} not found`);
  return prisma.appModule.update({ where: { key }, data: patch });
}

/** Rewrites sortOrder for every module; `keys` must list each module once. */
export async function reorderModules(keys: string[]) {
  const existing = await prisma.appModule.findMany({ select: { key: true } });
  const known = new Set(existing.map((module) => module.key));
  if (keys.length !== known.size || !keys.every((key) => known.has(key))) {
    throw new AppError(409, "The module list changed, reload and try again");
  }

  await prisma.$transaction(
    keys.map((key, index) => prisma.appModule.update({ where: { key }, data: { sortOrder: index } })),
  );
  return listModules();
}

/** Replaces the whole quick access list: modules not in `keys` are removed from it. */
export async function setQuickAccess(keys: string[]) {
  const found = await prisma.appModule.count({ where: { key: { in: keys } } });
  if (found !== keys.length) {
    throw new AppError(409, "The module list changed, reload and try again");
  }

  await prisma.$transaction([
    prisma.appModule.updateMany({
      where: { key: { notIn: keys } },
      data: { quickAccessOrder: null },
    }),
    ...keys.map((key, index) =>
      prisma.appModule.update({ where: { key }, data: { quickAccessOrder: index } }),
    ),
  ]);
  return listModules();
}

export async function deleteModule(key: string) {
  const exists = await prisma.appModule.findUnique({ where: { key } });
  if (!exists) throw new AppError(404, `Module ${key} not found`);
  await prisma.appModule.delete({ where: { key } });
}
