import { describe, it, expect } from 'vitest';
import { evaluateBatch, evaluateSingleFile, getDirPrefix } from './renameEngine';
import { initialRules } from './defaultRules';
import { UndoManager } from './undoManager';
import { FileItem, RenameStudioRules } from './types';

function makeFile(overrides: Partial<FileItem> = {}): FileItem {
  return {
    id: overrides.id || 'f1',
    name: overrides.name || 'Report_Final',
    extension: overrides.extension ?? 'pdf',
    path: overrides.path || 'C:\\Projects\\Docs\\Report_Final.pdf',
    size: overrides.size ?? 1024,
    dateCreated: '2026-01-10T12:00:00Z',
    dateModified: '2026-02-15T12:00:00Z',
    dateAccessed: '2026-02-15T12:00:00Z',
    isDirectory: overrides.isDirectory ?? false,
    selected: overrides.selected ?? true,
    newName: overrides.name || 'Report_Final',
    newExtension: overrides.extension ?? 'pdf',
    status: 'clean',
    ...overrides
  };
}

function cloneRules(patch: Partial<RenameStudioRules> = {}): RenameStudioRules {
  return {
    ...JSON.parse(JSON.stringify(initialRules)),
    ...patch
  };
}

describe('renameEngine', () => {
  it('handles Windows backslash paths in getDirPrefix', () => {
    expect(getDirPrefix('C:\\Projects\\Docs\\a.txt')).toBe('C:\\Projects\\Docs\\');
    expect(getDirPrefix('/var/data/a.txt')).toBe('/var/data/');
    expect(getDirPrefix('a.txt')).toBe('');
  });

  it('supports numbering starting at 0 without falling back to 1', () => {
    const rules = cloneRules({
      numbering: {
        ...initialRules.numbering,
        enabled: true,
        mode: 'prefix',
        start: 0,
        step: 2,
        pad: 3,
        separator: '_'
      }
    });
    const f0 = evaluateSingleFile(makeFile({ name: 'img' }), rules, 0, []);
    const f1 = evaluateSingleFile(makeFile({ name: 'img' }), rules, 1, []);
    expect(f0.newBaseName).toBe('000_img');
    expect(f1.newBaseName).toBe('002_img');
  });

  it('applies chained regex, case, replace, and extension rules', () => {
    const rules = cloneRules({
      replace: { enabled: true, replace: '_', withText: ' ', matchCase: false, firstOnly: false },
      caseRule: { enabled: true, mode: 'kebab', exceptions: '' },
      extension: { enabled: true, mode: 'upper', fixedExt: '' }
    });
    const res = evaluateSingleFile(makeFile({ name: 'My_Draft_File', extension: 'txt' }), rules, 0, []);
    expect(res.newBaseName).toBe('my-draft-file');
    expect(res.newExt).toBe('TXT');
  });

  it('does not crash when filter mask has an invalid regex', () => {
    const rules = cloneRules({
      filters: { ...initialRules.filters, mask: '[unclosed', useRegex: true }
    });
    const out = evaluateBatch([makeFile()], rules);
    expect(out).toHaveLength(1);
    expect(out[0].selected).toBe(false);
  });

  it('distinguishes Windows folders during collision detection and flags same-folder collisions', () => {
    const rules = cloneRules({
      name: { enabled: true, mode: 'fixed', fixedText: 'same' }
    });
    const diffFolders = evaluateBatch(
      [
        makeFile({ id: '1', path: 'C:\\DirA\\one.pdf' }),
        makeFile({ id: '2', path: 'C:\\DirB\\two.pdf' })
      ],
      rules
    );
    expect(diffFolders.every(f => f.status === 'modified')).toBe(true);

    const sameFolder = evaluateBatch(
      [
        makeFile({ id: '1', path: 'C:\\DirA\\one.pdf' }),
        makeFile({ id: '2', path: 'C:\\DirA\\two.pdf' })
      ],
      rules
    );
    expect(sameFolder.every(f => f.status === 'collision')).toBe(true);
  });

  it('flags illegal Windows filename characters as error', () => {
    const rules = cloneRules({
      add: { ...initialRules.add, enabled: true, prefix: 'bad:name?' }
    });
    const out = evaluateBatch([makeFile()], rules);
    expect(out[0].status).toBe('error');
  });

  it('preserves aiSuggestedName overrides in evaluateBatch', () => {
    const out = evaluateBatch([makeFile({ aiSuggestedName: 'AI_Custom_Name' })], cloneRules());
    expect(out[0].newName).toBe('AI_Custom_Name');
    expect(out[0].status).toBe('modified');
  });
});

describe('UndoManager', () => {
  it('preserves Windows directory in newPath and rolls back targeted batchId', () => {
    const rules = cloneRules();
    const item = makeFile({
      id: 'u1',
      name: 'old',
      extension: 'txt',
      newName: 'new',
      newExtension: 'txt',
      path: 'C:\\Work\\old.txt',
      status: 'modified'
    });
    UndoManager.recordBatch('B1', 'tester', [item], rules, 'Committed Rename Batch');
    UndoManager.recordBatch('B2', 'tester', [item], rules, 'Committed Rename Batch');

    const logs = UndoManager.getAuditLogs();
    expect(logs[0].newPath).toBe('C:\\Work\\new.txt');

    const rolled = UndoManager.rollbackById('B1');
    expect(rolled?.batchId).toBe('B1');
    expect(rolled?.records[0].status).toBe('rolled_back');
    expect(UndoManager.rollbackById('B1')).toBeNull();
  });
});
