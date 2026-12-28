-- CreateTable
CREATE TABLE "platform_version_history" (
    "id" SERIAL NOT NULL,
    "platform" "Platform" NOT NULL,
    "enabled" BOOLEAN NOT NULL,
    "latestVersion" TEXT NOT NULL,
    "minRequiredVersion" TEXT NOT NULL,
    "storeUrl" TEXT NOT NULL,
    "updateMessage" TEXT NOT NULL DEFAULT '',
    "changedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "platform_version_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "platform_version_history_platform_createdAt_idx" ON "platform_version_history"("platform", "createdAt");
