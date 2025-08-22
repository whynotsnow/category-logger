declare class LogCategoryGroup {
    private groups;
    private categoryToGroups;
    registerGroup(logCategory: LogCategoryClass, groupName: string, categories: string[], prefix?: string, active?: boolean): void;
    registerGroups(logCategory: LogCategoryClass, groups: Record<string, {
        categories: string[];
        prefix?: string;
        active?: boolean;
    }>): void;
    getGroupsForCategory(category: string): string[];
    getGroup(groupName: string): LogGroupConfig | undefined;
    enableAll(): void;
    disableAll(): void;
    enableGroups(names: string[]): void;
    disableGroups(names: string[]): void;
}

declare class LogCategory {
    private logger;
    private categories;
    private categoryGroup?;
    private groupStack;
    constructor(initialCategories?: string[] | Record<string, LogCategoryConfig>);
    bindCategoryGroup(group: LogCategoryGroup): this;
    getAllRegisteredCategories(): Record<string, LogCategoryConfig>;
    enableAll(): void;
    disableAll(): void;
    enableCategories(names: string[]): void;
    disableCategories(names: string[]): void;
    private resolveCategories;
    private formatMessage;
    private log;
    debug(msg: string | LogMessageInput, ...rest: any[]): void;
    info(msg: string | LogMessageInput, ...rest: any[]): void;
    warn(msg: string | LogMessageInput, ...rest: any[]): void;
    error(msg: string | LogMessageInput, ...rest: any[]): void;
    group(label: string, categories?: string | string[], fn?: () => void, autoEnd?: boolean): void;
    groupEnd(): void;
}

interface LogCategoryConfig {
    active?: boolean;
    prefix?: string;
}
interface LogMessageInput {
    msg: string;
    data?: any;
    categories?: string | string[];
    prefix?: string;
}
interface LogGroupConfig {
    categories: Record<string, boolean>;
    prefix?: string;
    active?: boolean;
}
interface LoggerConfig {
    level: LogLevel;
    showTimestamp: boolean;
    showLevel: boolean;
    useColor: boolean;
}
declare enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3
}
type LogCategoryClass = LogCategory;

declare class Logger {
    private config;
    private configShown;
    private styles;
    setLevel(level: LogLevel): void;
    setDisplayOptions(options: Partial<LoggerConfig>): void;
    showCurrentConfig(): void;
    resetConfigDisplay(): void;
    private formatPrefix;
    private log;
    debug(message: string, ...args: any[]): void;
    info(message: string, ...args: any[]): void;
    warn(message: string, ...args: any[]): void;
    error(message: string, ...args: any[]): void;
    group(label: string): void;
    groupEnd(): void;
}
declare const logger: Logger;
type LoggerType = Logger;

export { LogCategoryGroup, Logger, type LoggerType, logger };
