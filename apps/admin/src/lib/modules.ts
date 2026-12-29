import type { AppModule } from "@/lib/types"

export function quickAccessModules(modules: AppModule[]) {
  return modules
    .filter((m) => m.quickAccessOrder !== null)
    .sort((a, b) => a.quickAccessOrder! - b.quickAccessOrder!)
}

export function isHidden(module: AppModule) {
  return !module.enabledAndroid && !module.enabledIos
}
