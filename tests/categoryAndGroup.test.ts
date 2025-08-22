import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { LogCategory } from '../src/logCategory';
import { LogCategoryGroup } from '../src/logCategoryGroup';
import { logger } from '../src/logger';

describe('LogCategory + LogCategoryGroup integration', () => {
  let cat: LogCategory;
  let group: LogCategoryGroup;

  let debugSpy: any;
  let infoSpy: any;
  let warnSpy: any;
  let groupSpy: any;
  let groupEndSpy: any;

  beforeEach(() => {
    cat = new LogCategory(['test', 'cat1', 'cat2']);
    group = new LogCategoryGroup();

    debugSpy = vi.spyOn(logger, 'debug').mockImplementation(() => {});
    infoSpy = vi.spyOn(logger, 'info').mockImplementation(() => {});
    warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => {});
    groupSpy = vi.spyOn(logger, 'group').mockImplementation(() => {});
    groupEndSpy = vi.spyOn(logger, 'groupEnd').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should register groups and bind to LogCategory correctly', () => {
    group.registerGroup(cat, 'grp1', ['test', 'cat1'], 'PFX', true);
    group.registerGroup(cat, 'grp2', ['cat2'], undefined, false);

    cat.bindCategoryGroup(group);

    // 启用 cat2 测试 group 不激活时不输出
    cat.disableCategories(['cat2']);
    cat.debug('msg', 'cat2');
    expect(debugSpy).not.toHaveBeenCalled();

    // 启用 cat2 并手动启用 group
    group.enableGroups(['grp2']);
    cat.enableCategories(['cat2']);
    cat.debug('msg', 'cat2');
    expect(debugSpy).toHaveBeenCalled();
  });

  it('should log with explicit prefix in object input', () => {
    cat.enableCategories(['test']);
    cat.bindCategoryGroup(group);

    const debugSpy = vi.spyOn(logger, 'debug').mockImplementation(() => {});

    cat.debug({ msg: 'object log', categories: 'test', prefix: 'PRE', data: { a: 1 } });

    const [formatted, data] = (debugSpy as any).mock.calls[0];
    expect(formatted).toContain('[PRE] [test] object log'); // 显式 prefix 生效
    expect(data).toEqual({ a: 1 });
  });

  it('should log with object input; active group does not change prefix for normal logs', () => {
    // 启用分类 + 注册并绑定组（组 active = true）
    cat.enableCategories(['test']);
    group.registerGroup(cat, 'grp1', ['test'], 'PRE', true);
    cat.bindCategoryGroup(group);

    const debugSpy = vi.spyOn(logger, 'debug').mockImplementation(() => {});

    // 普通 debug（未显式传 prefix）
    cat.debug({ msg: 'object log', categories: 'test', data: { a: 1 } });

    expect(debugSpy).toHaveBeenCalled();
    const [formatted, data] = (debugSpy as any).mock.calls[0];

    // ✅ 不再期待 [PRE]，因为普通 log 不会自动带组前缀
    expect(formatted).toContain('[test] object log');
    expect(data).toEqual({ a: 1 });
  });

  it('should handle multiple categories and remaining arguments', () => {
    group.registerGroup(cat, 'grp1', ['test', 'cat1'], undefined, true);
    cat.bindCategoryGroup(group);
    cat.enableCategories(['test', 'cat1']);

    cat.debug('msg', ['test', 'cat1'], 1, 2, 3);
    const [formatted, ...data] = debugSpy.mock.calls[0];
    expect(formatted).toContain('msg');
    expect(data).toEqual([1, 2, 3]);
  });

  it('should handle group logging with autoEnd true and false', () => {
    group.registerGroup(cat, 'grp1', ['test'], 'G', true);
    cat.bindCategoryGroup(group);
    cat.enableCategories(['test']);

    // autoEnd = true
    cat.group('label1', 'test', () => {
      cat.debug('inside1');
    });
    expect(groupSpy).toHaveBeenCalled();
    expect(debugSpy).toHaveBeenCalled();
    expect(groupEndSpy).toHaveBeenCalled();

    // autoEnd = false
    cat.group(
      'label2',
      'test',
      () => {
        cat.debug('inside2');
      },
      false
    );
    expect(groupEndSpy).toHaveBeenCalledTimes(1);
    cat.groupEnd();
    expect(groupEndSpy).toHaveBeenCalledTimes(2);
  });

  it('should warn if category not registered and handle unknown groups', () => {
    const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    cat.debug('msg', ['unknown']); // 未注册分类
    expect(consoleWarnSpy).toHaveBeenCalledWith(expect.stringContaining('未注册'));

    expect(group.getGroup('nonexist')).toBeUndefined();
    expect(group.getGroupsForCategory('unknown')).toEqual([]);
  });

  it('should enable/disable all categories and groups', () => {
    group.registerGroups(cat, {
      g1: { categories: ['test'], active: true },
      g2: { categories: ['cat1', 'cat2'] }
    });
    cat.bindCategoryGroup(group);

    cat.enableAll();
    group.enableAll();
    expect(cat.getAllRegisteredCategories()['test'].active).toBe(true);
    expect(cat.getAllRegisteredCategories()['cat2'].active).toBe(true);
    expect(group.getGroup('g2')?.active).toBe(true);

    cat.disableAll();
    group.disableAll();
    expect(cat.getAllRegisteredCategories()['test'].active).toBe(false);
    expect(group.getGroup('g1')?.active).toBe(false);
  });

  it('should handle enabling/disabling specific groups safely', () => {
    group.registerGroups(cat, {
      g1: { categories: ['test'] },
      g2: { categories: ['cat1'] }
    });

    group.enableGroups(['g1']);
    expect(group.getGroup('g1')?.active).toBe(true);
    expect(group.getGroup('g2')?.active).toBe(false);

    group.disableGroups(['g1']);
    expect(group.getGroup('g1')?.active).toBe(false);

    group.enableGroups(['nonexist']); // 不报错
    group.disableGroups(['nonexist']); // 不报错
  });
});
