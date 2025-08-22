"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  LogCategoryGroup: () => LogCategoryGroup,
  Logger: () => Logger,
  logger: () => logger
});
module.exports = __toCommonJS(index_exports);

// src/types.ts
var LogLevel = /* @__PURE__ */ ((LogLevel2) => {
  LogLevel2[LogLevel2["DEBUG"] = 0] = "DEBUG";
  LogLevel2[LogLevel2["INFO"] = 1] = "INFO";
  LogLevel2[LogLevel2["WARN"] = 2] = "WARN";
  LogLevel2[LogLevel2["ERROR"] = 3] = "ERROR";
  return LogLevel2;
})(LogLevel || {});

// src/logger.ts
var Logger = class {
  constructor() {
    this.config = {
      level: 1 /* INFO */,
      // 可以保留，供显示配置使用
      showTimestamp: true,
      showLevel: true,
      useColor: true
    };
    this.configShown = false;
    this.styles = {
      [0 /* DEBUG */]: "color:#595959;background:#f5f5f5;padding:2px 4px;border-radius:4px;",
      [1 /* INFO */]: "color:#096dd9;background:#e6f7ff;padding:2px 4px;border-radius:4px;",
      [2 /* WARN */]: "color:#d46b08;background:#fff7e6;padding:2px 4px;border-radius:4px;",
      [3 /* ERROR */]: "color:#a8071a;background:#fff1f0;padding:2px 4px;border-radius:4px;"
    };
  }
  setLevel(level) {
    this.config.level = level;
  }
  setDisplayOptions(options) {
    Object.assign(this.config, options);
  }
  showCurrentConfig() {
    const configInfo = [
      `\u7EA7\u522B: ${LogLevel[this.config.level]}`,
      `\u65F6\u95F4\u6233: ${this.config.showTimestamp ? "\u2713" : "\u2717"}`,
      `\u7EA7\u522B\u6807\u7B7E: ${this.config.showLevel ? "\u2713" : "\u2717"}`,
      `\u5F69\u8272: ${this.config.useColor ? "\u2713" : "\u2717"}`
    ].join(" | ");
    console.log(`\u{1F527} \u65E5\u5FD7\u914D\u7F6E: ${configInfo}`);
  }
  resetConfigDisplay() {
    this.configShown = false;
  }
  formatPrefix(level) {
    const parts = [];
    if (this.config.showTimestamp) parts.push((/* @__PURE__ */ new Date()).toLocaleTimeString());
    if (this.config.showLevel) parts.push(`[${LogLevel[level]}]`);
    return parts.join(" ");
  }
  log(level, message, ...args) {
    if (!this.configShown) {
      this.showCurrentConfig();
      this.configShown = true;
    }
    const prefix = this.formatPrefix(level);
    const style = this.config.useColor ? this.styles[level] : "";
    const fullMessage = prefix ? `${prefix} ${message}` : message;
    switch (level) {
      case 0 /* DEBUG */:
        console.debug(`%c${fullMessage}`, style, ...args);
        break;
      case 1 /* INFO */:
        console.info(`%c${fullMessage}`, style, ...args);
        break;
      case 2 /* WARN */:
        console.warn(`%c${fullMessage}`, style, ...args);
        break;
      case 3 /* ERROR */:
        console.error(`%c${fullMessage}`, style, ...args);
        break;
    }
  }
  debug(message, ...args) {
    this.log(0 /* DEBUG */, message, ...args);
  }
  info(message, ...args) {
    this.log(1 /* INFO */, message, ...args);
  }
  warn(message, ...args) {
    this.log(2 /* WARN */, message, ...args);
  }
  error(message, ...args) {
    this.log(3 /* ERROR */, message, ...args);
  }
  group(label) {
    const prefix = this.formatPrefix(1 /* INFO */);
    const style = this.config.useColor ? this.styles[1 /* INFO */] : "";
    console.group(`%c${prefix} ${label}`, style);
  }
  groupEnd() {
    console.groupEnd();
  }
};
var logger = new Logger();

// src/logCategoryGroup.ts
var LogCategoryGroup = class {
  constructor() {
    this.groups = {};
    this.categoryToGroups = {};
  }
  registerGroup(logCategory, groupName, categories, prefix, active = false) {
    const validCategories = Object.keys(logCategory.getAllRegisteredCategories());
    const invalid = categories.filter((cat) => !validCategories.includes(cat));
    if (invalid.length > 0) {
      throw new Error(`LogCategoryGroup \u6CE8\u518C\u5931\u8D25\uFF0C\u5206\u7C7B\u672A\u6CE8\u518C: ${invalid.join(", ")}`);
    }
    const catMap = {};
    categories.forEach((cat) => {
      catMap[cat] = true;
      if (!this.categoryToGroups[cat]) this.categoryToGroups[cat] = [];
      this.categoryToGroups[cat].push(groupName);
    });
    this.groups[groupName] = { categories: catMap, prefix, active };
  }
  registerGroups(logCategory, groups) {
    Object.entries(groups).forEach(([groupName, cfg]) => {
      var _a;
      this.registerGroup(logCategory, groupName, cfg.categories, cfg.prefix, (_a = cfg.active) != null ? _a : false);
    });
  }
  getGroupsForCategory(category) {
    return this.categoryToGroups[category] || [];
  }
  getGroup(groupName) {
    return this.groups[groupName];
  }
  enableAll() {
    Object.values(this.groups).forEach((g) => g.active = true);
  }
  disableAll() {
    Object.values(this.groups).forEach((g) => g.active = false);
  }
  enableGroups(names) {
    this.disableAll();
    names.forEach((name) => {
      if (this.groups[name]) {
        this.groups[name].active = true;
      }
    });
  }
  disableGroups(names) {
    names.forEach((name) => {
      if (this.groups[name]) {
        this.groups[name].active = false;
      }
    });
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LogCategoryGroup,
  Logger,
  logger
});
