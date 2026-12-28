import type { NextFunction, Request, Response } from "express";
import semver from "semver";
import { z } from "zod";
import { listVersionHistory, listVersions, upsertVersion } from "../services/version.service.js";

const platformParamSchema = z.enum(["ios", "android"]);

const versionSchema = z
  .string()
  .trim()
  .regex(/^\d+\.\d+(\.\d+)?$/, "version must look like 1.2.3");

const upsertVersionSchema = z
  .object({
    latestVersion: versionSchema,
    minRequiredVersion: versionSchema,
    storeUrl: z.url(),
    updateMessage: z.string().optional(),
    enabled: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const latest = semver.coerce(data.latestVersion);
    const min = semver.coerce(data.minRequiredVersion);
    if (latest && min && semver.gt(min, latest)) {
      ctx.addIssue({
        code: "custom",
        message: "minRequiredVersion cannot be greater than latestVersion",
        path: ["minRequiredVersion"],
      });
    }
  });

function toPlatform(value: z.infer<typeof platformParamSchema>) {
  return value === "ios" ? "IOS" : "ANDROID";
}

export const adminVersionsController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const versions = await listVersions();
      res.json(versions);
    } catch (err) {
      next(err);
    }
  },

  async history(req: Request, res: Response, next: NextFunction) {
    try {
      const platform = platformParamSchema.optional().parse(req.query.platform);
      const history = await listVersionHistory(platform && toPlatform(platform));
      res.json(history);
    } catch (err) {
      next(err);
    }
  },

  async upsert(req: Request, res: Response, next: NextFunction) {
    try {
      const platform = platformParamSchema.parse(req.params.platform);
      const data = upsertVersionSchema.parse(req.body);
      const version = await upsertVersion(toPlatform(platform), data, req.admin?.email);
      res.json(version);
    } catch (err) {
      next(err);
    }
  },
};
