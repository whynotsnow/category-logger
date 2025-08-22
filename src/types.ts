// types.ts
export interface LogCategoryConfig {
  active?: boolean;
  prefix?: string;
}

export interface LogMessageInput {
  msg: string;
  data?: any;
  categories?: string | string[];
  prefix?: string;
}

export interface LogGroupConfig {
  categories: Record<string, boolean>;
  prefix?: string;
  active?: boolean;
}

export interface LoggerConfig {
  level: LogLevel;
  showTimestamp: boolean;
  showLevel: boolean;
  useColor: boolean;
}

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

// type-only 引用
export type LogCategoryClass = import('./logCategory').LogCategory;
export type LoggerClass = import('./logger').LoggerType;
