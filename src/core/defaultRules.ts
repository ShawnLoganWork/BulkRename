import { RenameStudioRules } from './types';

export const initialRules: RenameStudioRules = {
  regex: {
    enabled: false,
    match: '',
    replace: '',
    includeExt: false,
    useV2: true,
    caseSensitive: false
  },
  name: {
    enabled: false,
    mode: 'keep',
    fixedText: ''
  },
  replace: {
    enabled: false,
    replace: '',
    withText: '',
    matchCase: false,
    firstOnly: false
  },
  caseRule: {
    enabled: false,
    mode: 'none',
    exceptions: ''
  },
  remove: {
    enabled: false,
    firstN: 0,
    lastN: 0,
    fromPos: 0,
    toPos: 0,
    chars: '',
    words: '',
    removeDigits: false,
    removeSymbols: false,
    removeHighAscii: false,
    removeAccents: false,
    removeLeadDots: false,
    trim: false
  },
  moveCopy: {
    enabled: false,
    action: 'none',
    partNum: 1,
    delimiter: '_',
    targetPos: 1,
    separator: '_'
  },
  add: {
    enabled: false,
    prefix: '',
    insertText: '',
    insertPos: 0,
    suffix: '',
    wordSpace: false
  },
  autoDate: {
    enabled: false,
    mode: 'none',
    insertPos: 0,
    source: 'modified',
    format: 'ISO',
    customFormat: 'YYYYMMDD',
    separator: '_'
  },
  appendFolder: {
    enabled: false,
    mode: 'none',
    separator: '_'
  },
  numbering: {
    enabled: false,
    mode: 'suffix',
    insertPos: 0,
    start: 1,
    step: 1,
    pad: 3,
    type: 'arabic',
    separator: '_'
  },
  extension: {
    enabled: false,
    mode: 'same',
    fixedExt: ''
  },
  filters: {
    mask: '*.*',
    matchCase: false,
    useRegex: false,
    includeFolders: true,
    includeFiles: true,
    subfolders: false,
    subfolderLevels: 0,
    nameMinLength: 0,
    nameMaxLength: 0,
    minSizeKB: 0,
    maxSizeKB: 0
  },
  javascript: {
    enabled: false,
    code: `// RenameStudio JavaScript Engine
// Available variables: name, ext, file, index
// Example:
function rename(name, ext, file, index) {
  return name.toLowerCase().replace(/\\s+/g, '-');
}`
  },
  bim: {
    enabled: false,
    standard: 'ISO_19650',
    projectNumber: 'PRJ01',
    originator: 'ARC',
    volume: 'ZZ',
    level: '01',
    docType: 'DR',
    role: 'A',
    number: '0001'
  }
};

export interface RenamePreset {
  id: string;
  name: string;
  category: 'General' | 'Photography' | 'Engineering / BIM' | 'Audio / Music' | 'Web & Dev';
  description: string;
  rules: Partial<RenameStudioRules>;
}

export const builtInPresets: RenamePreset[] = [
  {
    id: 'iso-19650',
    name: 'BIM ISO 19650 Standard',
    category: 'Engineering / BIM',
    description: 'Format: [Project]-[Originator]-[Volume]-[Level]-[Type]-[Role]-[Number]',
    rules: {
      bim: {
        enabled: true,
        standard: 'ISO_19650',
        projectNumber: 'PRJ101',
        originator: 'HYD',
        volume: 'B1',
        level: '02',
        docType: 'DR',
        role: 'M',
        number: '1001'
      }
    }
  },
  {
    id: 'photo-date-camera',
    name: 'Photos: Date_Taken + Camera',
    category: 'Photography',
    description: 'Prefix EXIF date and pad sequence to organize camera imports',
    rules: {
      autoDate: {
        enabled: true,
        mode: 'prefix',
        insertPos: 0,
        source: 'exif',
        format: 'YMD',
        customFormat: 'YYYYMMDD',
        separator: '_'
      },
      numbering: {
        enabled: true,
        mode: 'suffix',
        insertPos: 0,
        start: 1,
        step: 1,
        pad: 4,
        type: 'arabic',
        separator: '_'
      },
      caseRule: {
        enabled: true,
        mode: 'lower',
        exceptions: ''
      }
    }
  },
  {
    id: 'kebab-slugs',
    name: 'Web Safe (kebab-case)',
    category: 'Web & Dev',
    description: 'Remove spaces/symbols, lowercase, clean url-friendly filenames',
    rules: {
      caseRule: {
        enabled: true,
        mode: 'kebab',
        exceptions: ''
      },
      extension: {
        enabled: true,
        mode: 'lower',
        fixedExt: ''
      }
    }
  },
  {
    id: 'clean-underscores',
    name: 'Clean Underscores to Title Spaces',
    category: 'General',
    description: 'Replace underscores with spaces and format to Title Case',
    rules: {
      replace: {
        enabled: true,
        replace: '_',
        withText: ' ',
        matchCase: false,
        firstOnly: false
      },
      caseRule: {
        enabled: true,
        mode: 'title',
        exceptions: 'a,an,the,of,in,for'
      }
    }
  },
  {
    id: 'audio-id3-track',
    name: 'Music: Track - Title',
    category: 'Audio / Music',
    description: 'Format MP3/FLAC music tracks with zero-padded track numbers',
    rules: {
      numbering: {
        enabled: true,
        mode: 'prefix',
        insertPos: 0,
        start: 1,
        step: 1,
        pad: 2,
        type: 'arabic',
        separator: ' - '
      },
      caseRule: {
        enabled: true,
        mode: 'title',
        exceptions: ''
      }
    }
  }
];
