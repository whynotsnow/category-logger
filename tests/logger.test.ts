import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Logger } from '../src/logger';
import { LogLevel } from '../src/types';

describe('Logger', () => {
  let logger: Logger;

  beforeEach(() => {
    logger = new Logger();
    // spy console 方法
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'info').mockImplementation(() => {});
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'group').mockImplementation(() => {});
    vi.spyOn(console, 'groupEnd').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should call all log methods regardless of level', () => {
    logger.debug('debug message');
    logger.info('info message');
    logger.warn('warn message');
    logger.error('error message');

    // 验证每个日志方法都触发了对应的 console
    expect(console.debug).toHaveBeenCalledWith(
      expect.stringContaining('debug message'),
      expect.any(String)
    );
    expect(console.info).toHaveBeenCalledWith(
      expect.stringContaining('info message'),
      expect.any(String)
    );
    expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining('warn message'),
      expect.any(String)
    );
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining('error message'),
      expect.any(String)
    );
  });

  it('should apply display options', () => {
    logger.setDisplayOptions({ showTimestamp: false, showLevel: false, useColor: false });
    logger.info('msg');
    const calls = (console.info as any).mock.calls;
    expect(calls.some((c: any) => c[0].includes('msg'))).toBe(true);
  });

  it('should show config only once', () => {
    logger.setLevel(LogLevel.WARN);
    logger.resetConfigDisplay();
    logger.warn('first');
    logger.warn('second');

    // 只第一次 warn 时显示配置
    const calls = (console.log as any).mock.calls;
    expect(calls.length).toBe(1);
  });

  it('should reset configShown', () => {
    logger.setLevel(LogLevel.WARN);
    logger.resetConfigDisplay();
    logger.warn('first');
    logger.resetConfigDisplay();
    logger.warn('second');

    const calls = (console.log as any).mock.calls;
    expect(calls.length).toBe(2);
  });

  it('should support all log levels', () => {
    logger.setLevel(LogLevel.DEBUG);
    logger.debug('debug');
    logger.info('info');
    logger.warn('warn');
    logger.error('error');

    expect(console.debug).toHaveBeenCalled();
    expect(console.info).toHaveBeenCalled();
    expect(console.warn).toHaveBeenCalled();
    expect(console.error).toHaveBeenCalled();
  });

  it('should support group and groupEnd', () => {
    logger.setLevel(LogLevel.INFO);
    logger.group('group label');
    expect(console.group).toHaveBeenCalled();
    logger.groupEnd();
    expect(console.groupEnd).toHaveBeenCalled();
  });
});
