import type { LogCategoryClass } from '@/types';
import { LogGroupConfig } from '@/types';

export class LogCategoryGroup {
  private groups: Record<string, LogGroupConfig> = {};
  private categoryToGroups: Record<string, string[]> = {};

  registerGroup(
    logCategory: LogCategoryClass,
    groupName: string,
    categories: string[],
    prefix?: string,
    active: boolean = false
  ) {
    const validCategories = Object.keys(logCategory.getAllRegisteredCategories());
    const invalid = categories.filter((cat) => !validCategories.includes(cat));
    if (invalid.length > 0) {
      throw new Error(`LogCategoryGroup 注册失败，分类未注册: ${invalid.join(', ')}`);
    }

    const catMap: Record<string, boolean> = {};
    categories.forEach((cat) => {
      catMap[cat] = true;
      if (!this.categoryToGroups[cat]) this.categoryToGroups[cat] = [];
      this.categoryToGroups[cat].push(groupName);
    });

    this.groups[groupName] = { categories: catMap, prefix, active };
  }

  registerGroups(
    logCategory: LogCategoryClass,
    groups: Record<string, { categories: string[]; prefix?: string; active?: boolean }>
  ) {
    Object.entries(groups).forEach(([groupName, cfg]) => {
      this.registerGroup(logCategory, groupName, cfg.categories, cfg.prefix, cfg.active ?? false);
    });
  }

  getGroupsForCategory(category: string): string[] {
    return this.categoryToGroups[category] || [];
  }

  getGroup(groupName: string): LogGroupConfig | undefined {
    return this.groups[groupName];
  }

  getAllRegisteredGroups(): Record<string, LogGroupConfig> {
    return { ...this.groups };
  }

  enableAll() {
    Object.values(this.groups).forEach((g) => (g.active = true));
  }
  disableAll() {
    Object.values(this.groups).forEach((g) => (g.active = false));
  }

  enableGroups(names: string[]) {
    this.disableAll();
    names.forEach((name) => {
      if (this.groups[name]) {
        this.groups[name].active = true;
      }
    });
  }
  disableGroups(names: string[]) {
    names.forEach((name) => {
      if (this.groups[name]) {
        this.groups[name].active = false;
      }
    });
  }
}
