import {
  FileItem,
  RenameStudioRules,
  CaseConversionMode,
  NumberingType,
  DiffPart
} from './types';

export function getDirPrefix(filePath: string): string {
  const idx = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'));
  return idx >= 0 ? filePath.slice(0, idx + 1) : '';
}

// Helper: Convert number to Roman Numerals
export function toRoman(num: number): string {
  if (num < 1 || num > 3999) return num.toString();
  const romanMap: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
  ];
  let res = '';
  for (const [val, char] of romanMap) {
    while (num >= val) {
      res += char;
      num -= val;
    }
  }
  return res;
}

// Helper: Convert number to Alphabet (1->A, 26->Z, 27->AA)
export function toAlpha(num: number): string {
  let res = '';
  let n = num;
  while (n > 0) {
    const rem = (n - 1) % 26;
    res = String.fromCharCode(65 + rem) + res;
    n = Math.floor((n - 1) / 26);
  }
  return res || 'A';
}

// Case conversion engine supporting all 9 cases
export function convertCase(str: string, mode: CaseConversionMode, exceptions: string = ''): string {
  if (mode === 'none' || !str) return str;

  const excList = exceptions.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

  switch (mode) {
    case 'upper':
      return str.toUpperCase();
    case 'lower':
      return str.toLowerCase();
    case 'title':
      return str.replace(/\b\w+/g, (word) => {
        if (excList.includes(word.toLowerCase())) return word.toLowerCase();
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      });
    case 'sentence':
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    case 'camel': {
      const words = str.replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(/\s+/);
      return words.map((w, i) => i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
    }
    case 'pascal': {
      const words = str.replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(/\s+/);
      return words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
    }
    case 'snake':
      return str.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase();
    case 'kebab':
      return str.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
    default:
      return str;
  }
}

// Format date helper
export function formatDate(dateStr: string | undefined, format: string, customFmt?: string): string {
  const d = dateStr ? new Date(dateStr) : new Date();
  if (isNaN(d.getTime())) return '';

  const pad = (n: number) => n.toString().padStart(2, '0');
  const YYYY = d.getFullYear().toString();
  const YY = YYYY.slice(2);
  const MM = pad(d.getMonth() + 1);
  const DD = pad(d.getDate());
  const HH = pad(d.getHours());
  const mm = pad(d.getMinutes());
  const ss = pad(d.getSeconds());

  if (format === 'YMD') return `${YYYY}${MM}${DD}`;
  if (format === 'DMY') return `${DD}${MM}${YYYY}`;
  if (format === 'MDY') return `${MM}${DD}${YYYY}`;
  if (format === 'ISO') return `${YYYY}-${MM}-${DD}`;
  if (format === 'YYYYMMDD_HHMMSS') return `${YYYY}${MM}${DD}_${HH}${mm}${ss}`;
  if (format === 'custom' && customFmt) {
    return customFmt
      .replace(/YYYY/g, YYYY)
      .replace(/YY/g, YY)
      .replace(/MM/g, MM)
      .replace(/DD/g, DD)
      .replace(/HH/g, HH)
      .replace(/mm/g, mm)
      .replace(/ss/g, ss);
  }
  return `${YYYY}-${MM}-${DD}`;
}

// Character-level diff utility
export function calculateDiff(original: string, modified: string): DiffPart[] {
  if (original === modified) {
    return [{ type: 'unchanged', text: original }];
  }
  // Simple common prefix / suffix diff for clean visual presentation
  let prefixLen = 0;
  while (prefixLen < original.length && prefixLen < modified.length && original[prefixLen] === modified[prefixLen]) {
    prefixLen++;
  }

  let origSuffixLen = 0;
  let modSuffixLen = 0;
  while (
    origSuffixLen < (original.length - prefixLen) &&
    modSuffixLen < (modified.length - prefixLen) &&
    original[original.length - 1 - origSuffixLen] === modified[modified.length - 1 - modSuffixLen]
  ) {
    origSuffixLen++;
    modSuffixLen++;
  }

  const parts: DiffPart[] = [];
  if (prefixLen > 0) {
    parts.push({ type: 'unchanged', text: original.slice(0, prefixLen) });
  }

  const removedPart = original.slice(prefixLen, original.length - origSuffixLen);
  const addedPart = modified.slice(prefixLen, modified.length - modSuffixLen);

  if (removedPart.length > 0) {
    parts.push({ type: 'removed', text: removedPart });
  }
  if (addedPart.length > 0) {
    parts.push({ type: 'added', text: addedPart });
  }

  if (origSuffixLen > 0) {
    parts.push({ type: 'unchanged', text: original.slice(original.length - origSuffixLen) });
  }

  return parts;
}

export interface CompiledBatchPatterns {
  regexRule?: RegExp;
  regexError?: string;
  replaceRegex?: RegExp;
  removeWordRegexes?: RegExp[];
}

function compileBatchPatterns(rules: RenameStudioRules): CompiledBatchPatterns {
  const compiled: CompiledBatchPatterns = {};
  if (rules.regex.enabled && rules.regex.match) {
    try {
      const flags = rules.regex.caseSensitive ? 'g' : 'gi';
      compiled.regexRule = new RegExp(rules.regex.match, flags);
    } catch (e: any) {
      compiled.regexError = `RegEx Error: ${e.message}`;
    }
  }
  if (rules.replace.enabled && rules.replace.replace && !rules.replace.firstOnly && !rules.replace.matchCase) {
    compiled.replaceRegex = new RegExp(rules.replace.replace.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  }
  if (rules.remove.enabled && rules.remove.words) {
    compiled.removeWordRegexes = rules.remove.words
      .split(',')
      .map(w => w.trim())
      .filter(Boolean)
      .map(w => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'));
  }
  return compiled;
}

// Main Renaming Engine executing the 13 modules sequentially
export function evaluateSingleFile(
  file: FileItem,
  rules: RenameStudioRules,
  itemIndex: number,
  allFiles: FileItem[],
  compiled?: CompiledBatchPatterns
): { newBaseName: string; newExt: string; error?: string } {
  let curName = file.name;
  let curExt = file.extension;

  try {
    // MODULE 1: RegEx (1)
    if (rules.regex.enabled && rules.regex.match) {
      if (compiled?.regexError) {
        return { newBaseName: curName, newExt: curExt, error: compiled.regexError };
      }
      try {
        const re = compiled?.regexRule
          ? new RegExp(compiled.regexRule.source, compiled.regexRule.flags)
          : new RegExp(rules.regex.match, rules.regex.caseSensitive ? 'g' : 'gi');
        if (rules.regex.includeExt) {
          const full = curExt ? `${curName}.${curExt}` : curName;
          const transformed = full.replace(re, rules.regex.replace);
          const dotIdx = transformed.lastIndexOf('.');
          if (dotIdx > 0) {
            curName = transformed.slice(0, dotIdx);
            curExt = transformed.slice(dotIdx + 1);
          } else {
            curName = transformed;
          }
        } else {
          curName = curName.replace(re, rules.regex.replace);
        }
      } catch (e: any) {
        return { newBaseName: curName, newExt: curExt, error: `RegEx Error: ${e.message}` };
      }
    }

    // MODULE 2: Name (2)
    if (rules.name.enabled) {
      switch (rules.name.mode) {
        case 'remove':
          curName = '';
          break;
        case 'reverse':
          curName = curName.split('').reverse().join('');
          break;
        case 'fixed':
          curName = rules.name.fixedText;
          break;
        case 'prefix':
          curName = rules.name.fixedText + curName;
          break;
        case 'suffix':
          curName = curName + rules.name.fixedText;
          break;
        case 'trim':
          curName = curName.trim();
          break;
        default:
          break;
      }
    }

    // MODULE 3: Replace (3)
    if (rules.replace.enabled && rules.replace.replace) {
      const search = rules.replace.replace;
      const repl = rules.replace.withText || '';
      if (rules.replace.firstOnly) {
        if (rules.replace.matchCase) {
          curName = curName.replace(search, repl);
        } else {
          const idx = curName.toLowerCase().indexOf(search.toLowerCase());
          if (idx !== -1) {
            curName = curName.slice(0, idx) + repl + curName.slice(idx + search.length);
          }
        }
      } else {
        if (rules.replace.matchCase) {
          curName = curName.split(search).join(repl);
        } else {
          const re = compiled?.replaceRegex || new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
          curName = curName.replace(re, repl);
        }
      }
    }

    // MODULE 4: Case (4)
    if (rules.caseRule.enabled && rules.caseRule.mode !== 'none') {
      curName = convertCase(curName, rules.caseRule.mode, rules.caseRule.exceptions);
    }

    // MODULE 5: Remove (5)
    if (rules.remove.enabled) {
      // First N
      if (rules.remove.firstN > 0) {
        curName = curName.slice(rules.remove.firstN);
      }
      // Last N
      if (rules.remove.lastN > 0) {
        curName = curName.slice(0, Math.max(0, curName.length - rules.remove.lastN));
      }
      // From - To (1-based index)
      if (rules.remove.fromPos > 0 && rules.remove.toPos >= rules.remove.fromPos) {
        const start = rules.remove.fromPos - 1;
        const end = rules.remove.toPos;
        curName = curName.slice(0, start) + curName.slice(end);
      }
      // Chars
      if (rules.remove.chars) {
        for (const ch of rules.remove.chars) {
          curName = curName.split(ch).join('');
        }
      }
      // Words
      if (rules.remove.words) {
        const wordRegexes = compiled?.removeWordRegexes ?? rules.remove.words
          .split(',')
          .map(w => w.trim())
          .filter(Boolean)
          .map(w => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'));
        for (const re of wordRegexes) {
          curName = curName.replace(re, '');
        }
      }
      // Digits
      if (rules.remove.removeDigits) {
        curName = curName.replace(/\d+/g, '');
      }
      // Symbols
      if (rules.remove.removeSymbols) {
        curName = curName.replace(/[^\w\s.-]/g, '');
      }
      // High ASCII
      if (rules.remove.removeHighAscii) {
        curName = curName.replace(/[^\x00-\x7F]/g, '');
      }
      // Accents (diacritics)
      if (rules.remove.removeAccents) {
        curName = curName.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      }
      // Lead Dots
      if (rules.remove.removeLeadDots) {
        curName = curName.replace(/^\.+/, '');
      }
      // Trim
      if (rules.remove.trim) {
        curName = curName.trim().replace(/\s+/g, ' ');
      }
    }

    // MODULE 6: Move / Copy Parts (6)
    if (rules.moveCopy.enabled && rules.moveCopy.action !== 'none' && rules.moveCopy.delimiter) {
      const parts = curName.split(rules.moveCopy.delimiter);
      const pIdx = rules.moveCopy.partNum - 1;
      if (pIdx >= 0 && pIdx < parts.length) {
        const targetPart = parts[pIdx];
        if (rules.moveCopy.action === 'move') {
          parts.splice(pIdx, 1);
        }
        const insertAt = Math.min(Math.max(0, rules.moveCopy.targetPos - 1), parts.length);
        parts.splice(insertAt, 0, targetPart);
        curName = parts.join(rules.moveCopy.separator || rules.moveCopy.delimiter);
      }
    }

    // MODULE 7: Add (7)
    if (rules.add.enabled) {
      if (rules.add.prefix) {
        curName = rules.add.prefix + curName;
      }
      if (rules.add.insertText && rules.add.insertPos > 0) {
        const pos = rules.add.insertPos;
        curName = curName.slice(0, pos) + rules.add.insertText + curName.slice(pos);
      }
      if (rules.add.suffix) {
        curName = curName + rules.add.suffix;
      }
      if (rules.add.wordSpace) {
        curName = curName.replace(/([a-z])([A-Z])/g, '$1 $2');
      }
    }

    // MODULE 8: Auto Date (8)
    if (rules.autoDate.enabled && rules.autoDate.mode !== 'none') {
      let rawDate: string | undefined;
      switch (rules.autoDate.source) {
        case 'created': rawDate = file.dateCreated; break;
        case 'modified': rawDate = file.dateModified; break;
        case 'accessed': rawDate = file.dateAccessed; break;
        case 'exif': rawDate = file.metadata?.exif?.dateTaken || file.dateModified; break;
        case 'current':
        default:
          rawDate = new Date().toISOString();
          break;
      }
      const formatted = formatDate(rawDate, rules.autoDate.format, rules.autoDate.customFormat);
      const sep = rules.autoDate.separator || '_';
      if (formatted) {
        if (rules.autoDate.mode === 'prefix') {
          curName = `${formatted}${sep}${curName}`;
        } else if (rules.autoDate.mode === 'suffix') {
          curName = `${curName}${sep}${formatted}`;
        } else if (rules.autoDate.mode === 'insert' && rules.autoDate.insertPos > 0) {
          const pos = rules.autoDate.insertPos;
          curName = curName.slice(0, pos) + `${sep}${formatted}${sep}` + curName.slice(pos);
        }
      }
    }

    // MODULE 9: Append Folder Name (9)
    if (rules.appendFolder.enabled && rules.appendFolder.mode !== 'none') {
      const sep = rules.appendFolder.separator || '_';
      // Extract folder name from file path
      const segments = file.path.replace(/\\/g, '/').split('/').filter(Boolean);
      // Remove filename
      segments.pop();
      const parentFolder = segments.length > 0 ? segments[segments.length - 1] : 'Folder';
      if (rules.appendFolder.mode === 'prefix') {
        curName = `${parentFolder}${sep}${curName}`;
      } else if (rules.appendFolder.mode === 'suffix') {
        curName = `${curName}${sep}${parentFolder}`;
      }
    }

    // MODULE 10: Numbering (10)
    if (rules.numbering.enabled) {
      const startNum = rules.numbering.start ?? 1;
      const step = rules.numbering.step ?? 1;
      const curNum = startNum + (itemIndex * step);
      let numStr = '';

      switch (rules.numbering.type) {
        case 'roman-upper':
          numStr = toRoman(curNum);
          break;
        case 'roman-lower':
          numStr = toRoman(curNum).toLowerCase();
          break;
        case 'alpha-upper':
          numStr = toAlpha(curNum);
          break;
        case 'alpha-lower':
          numStr = toAlpha(curNum).toLowerCase();
          break;
        case 'arabic':
        default:
          numStr = curNum.toString().padStart(rules.numbering.pad || 1, '0');
          break;
      }

      const sep = rules.numbering.separator !== undefined ? rules.numbering.separator : '_';
      if (rules.numbering.mode === 'prefix') {
        curName = `${numStr}${sep}${curName}`;
      } else if (rules.numbering.mode === 'suffix') {
        curName = `${curName}${sep}${numStr}`;
      } else if (rules.numbering.mode === 'insert' && rules.numbering.insertPos > 0) {
        const pos = rules.numbering.insertPos;
        curName = curName.slice(0, pos) + `${sep}${numStr}${sep}` + curName.slice(pos);
      }
    }

    // MODULE 11: Extension (11)
    if (rules.extension.enabled) {
      switch (rules.extension.mode) {
        case 'lower':
          curExt = curExt.toLowerCase();
          break;
        case 'upper':
          curExt = curExt.toUpperCase();
          break;
        case 'title':
          curExt = curExt.charAt(0).toUpperCase() + curExt.slice(1).toLowerCase();
          break;
        case 'fixed':
          curExt = rules.extension.fixedExt.replace(/^\./, '');
          break;
        case 'remove':
          curExt = '';
          break;
        default:
          break;
      }
    }

    // BIM / AEC Standard Naming (ISO 19650)
    if (rules.bim.enabled) {
      const b = rules.bim;
      const bimMeta = file.metadata?.bim || {};
      const proj = b.projectNumber || bimMeta.projectNumber || 'PRJ';
      const orig = b.originator || bimMeta.originator || 'ARC';
      const vol = b.volume || bimMeta.volume || 'ZZ';
      const lvl = b.level || bimMeta.level || '01';
      const docT = b.docType || bimMeta.docType || 'DR';
      const role = b.role || bimMeta.role || 'A';
      const num = b.number || bimMeta.sheetNumber || (itemIndex + 1).toString().padStart(4, '0');

      if (b.standard === 'ISO_19650') {
        // [Project]-[Originator]-[Volume]-[Level]-[Type]-[Role]-[Number]
        curName = `${proj}-${orig}-${vol}-${lvl}-${docT}-${role}-${num}`;
      } else if (b.standard === 'AIA') {
        // [Discipline][DocType][Level]-[SheetNumber]
        curName = `${role}${docT}${lvl}-${num}`;
      }
    }

    return { newBaseName: curName, newExt: curExt };
  } catch (err: any) {
    return { newBaseName: curName, newExt: curExt, error: err.message };
  }
}

export type JsOverrideMap = Record<string, { name: string; error?: string }>;

// Batch evaluation for all selected files with collision detection & diff computation
export function evaluateBatch(
  files: FileItem[],
  rules: RenameStudioRules,
  jsOverrides?: JsOverrideMap
): FileItem[] {
  const seenNewNames = new Map<string, string[]>(); // newFullPath -> [fileIds]

  // Pre-compile filter mask regex once per batch so invalid patterns never crash the UI
  let maskRegex: RegExp | null = null;
  let maskInvalid = false;
  if (rules.filters?.mask && rules.filters.mask !== '*.*' && rules.filters.mask !== '*') {
    const f = rules.filters;
    try {
      if (f.useRegex) {
        maskRegex = new RegExp(f.mask, f.matchCase ? '' : 'i');
      } else {
        const escaped = f.mask.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.');
        maskRegex = new RegExp(`^${escaped}$`, f.matchCase ? '' : 'i');
      }
    } catch {
      maskInvalid = true;
    }
  }

  // Filter evaluation
  const filtered = files.map((file) => {
    // Check filters
    if (rules.filters) {
      const f = rules.filters;
      if (!f.includeFolders && file.isDirectory) return { ...file, selected: false };
      if (!f.includeFiles && !file.isDirectory) return { ...file, selected: false };

      if (maskInvalid) {
        return { ...file, selected: false };
      }
      if (maskRegex) {
        const target = f.useRegex ? file.name : (file.extension ? `${file.name}.${file.extension}` : file.name);
        if (!maskRegex.test(target)) return { ...file, selected: false };
      }

      if (f.nameMinLength > 0 && file.name.length < f.nameMinLength) return { ...file, selected: false };
      if (f.nameMaxLength > 0 && file.name.length > f.nameMaxLength) return { ...file, selected: false };
      if (f.minSizeKB > 0 && file.size / 1024 < f.minSizeKB) return { ...file, selected: false };
      if (f.maxSizeKB > 0 && file.size / 1024 > f.maxSizeKB) return { ...file, selected: false };
    }
    return file;
  });

  const compiled = compileBatchPatterns(rules);

  // Calculate new names
  let activeIndex = 0;
  const processed = filtered.map((file) => {
    if (!file.selected) {
      return {
        ...file,
        newName: file.name,
        newExtension: file.extension,
        status: 'clean' as const,
        diffParts: [{ type: 'unchanged' as const, text: file.extension ? `${file.name}.${file.extension}` : file.name }]
      };
    }

    const evaluated = evaluateSingleFile(file, rules, activeIndex, files, compiled);
    activeIndex++;

    const jsOverride = rules.javascript.enabled ? jsOverrides?.[file.id] : undefined;
    const newBaseName = jsOverride
      ? jsOverride.name
      : (file.aiSuggestedName ?? evaluated.newBaseName);
    const newExt = evaluated.newExt;
    const error = evaluated.error || jsOverride?.error;

    const oldFullName = file.extension ? `${file.name}.${file.extension}` : file.name;
    const newFullName = newExt ? `${newBaseName}.${newExt}` : newBaseName;

    const diffParts = calculateDiff(oldFullName, newFullName);
    const isModified = oldFullName !== newFullName;

    // Track path collisions
    const folder = getDirPrefix(file.path);
    const destinationPath = (folder + newFullName).toLowerCase();
    if (!seenNewNames.has(destinationPath)) {
      seenNewNames.set(destinationPath, [file.id]);
    } else {
      seenNewNames.get(destinationPath)!.push(file.id);
    }

    return {
      ...file,
      newName: newBaseName,
      newExtension: newExt,
      status: error ? ('error' as const) : isModified ? ('modified' as const) : ('clean' as const),
      warningMessage: error,
      diffParts
    };
  });

  // Collision resolution pass
  return processed.map((item) => {
    const fullName = item.newExtension ? `${item.newName}.${item.newExtension}` : item.newName;
    const folder = getDirPrefix(item.path);
    const destinationPath = (folder + fullName).toLowerCase();
    const collidingIds = seenNewNames.get(destinationPath) || [];

    if (collidingIds.length > 1) {
      return {
        ...item,
        status: 'collision' as const,
        warningMessage: `Name collision! ${collidingIds.length} files resolve to "${fullName}" in this directory.`
      };
    }

    // Windows illegal character check: \ / : * ? " < > |
    if (/[\\/:*?"<>|]/.test(item.newName)) {
      return {
        ...item,
        status: 'error' as const,
        warningMessage: 'Illegal filename characters detected (\\ / : * ? " < > |)'
      };
    }

    // Windows 260 path length warning
    if ((folder + fullName).length > 255) {
      return {
        ...item,
        warningMessage: 'Warning: Full path exceeds 255 characters (MAX_PATH limit)'
      };
    }

    return item;
  });
}
