export type CaseConversionMode =
  | 'none'
  | 'upper'
  | 'lower'
  | 'title'
  | 'sentence'
  | 'camel'
  | 'pascal'
  | 'snake'
  | 'kebab';

export type NumberingType =
  | 'arabic'
  | 'roman-lower'
  | 'roman-upper'
  | 'alpha-lower'
  | 'alpha-upper';

export type DateSourceType =
  | 'created'
  | 'modified'
  | 'accessed'
  | 'current'
  | 'exif';

export type DateFormatType =
  | 'YMD'
  | 'DMY'
  | 'MDY'
  | 'ISO'
  | 'YYYY-MM-DD'
  | 'YYYYMMDD_HHMMSS'
  | 'custom';

export interface FileMetadata {
  exif?: {
    dateTaken?: string;
    cameraModel?: string;
    lens?: string;
    fNumber?: string;
    iso?: number;
    gpsCoords?: string;
    resolution?: string;
  };
  audio?: {
    title?: string;
    artist?: string;
    album?: string;
    track?: number;
    genre?: string;
    year?: number;
    duration?: string;
    bitrate?: string;
  };
  video?: {
    width?: number;
    height?: number;
    duration?: string;
    fps?: number;
    codec?: string;
    bitrate?: string;
  };
  doc?: {
    author?: string;
    title?: string;
    company?: string;
    revision?: string;
    pages?: number;
    ocrSnippet?: string;
  };
  bim?: {
    projectNumber?: string;
    originator?: string;
    volume?: string;
    level?: string;
    docType?: string;
    role?: string;
    sheetNumber?: string;
    discipline?: string;
    iso19650?: string;
  };
}

export interface DiffPart {
  type: 'unchanged' | 'removed' | 'added';
  text: string;
}

export interface FileItem {
  id: string;
  name: string;
  extension: string;
  path: string;
  size: number;
  dateCreated: string;
  dateModified: string;
  dateAccessed: string;
  isDirectory: boolean;
  selected: boolean;
  newName: string;
  newExtension: string;
  status: 'clean' | 'modified' | 'collision' | 'error' | 'renamed';
  warningMessage?: string;
  diffParts?: DiffPart[];
  metadata?: FileMetadata;
  tags?: string[];
  aiSuggestedName?: string;
}

export interface RegexRule {
  enabled: boolean;
  match: string;
  replace: string;
  includeExt: boolean;
  useV2: boolean;
  caseSensitive: boolean;
}

export interface NameRule {
  enabled: boolean;
  mode: 'keep' | 'remove' | 'reverse' | 'fixed' | 'prefix' | 'suffix' | 'trim';
  fixedText: string;
}

export interface ReplaceRule {
  enabled: boolean;
  replace: string;
  withText: string;
  matchCase: boolean;
  firstOnly: boolean;
}

export interface CaseRule {
  enabled: boolean;
  mode: CaseConversionMode;
  exceptions: string;
}

export interface RemoveRule {
  enabled: boolean;
  firstN: number;
  lastN: number;
  fromPos: number;
  toPos: number;
  chars: string;
  words: string;
  removeDigits: boolean;
  removeSymbols: boolean;
  removeHighAscii: boolean;
  removeAccents: boolean;
  removeLeadDots: boolean;
  trim: boolean;
}

export interface MoveCopyRule {
  enabled: boolean;
  action: 'none' | 'move' | 'copy';
  partNum: number;
  delimiter: string;
  targetPos: number;
  separator: string;
}

export interface AddRule {
  enabled: boolean;
  prefix: string;
  insertText: string;
  insertPos: number;
  suffix: string;
  wordSpace: boolean;
}

export interface AutoDateRule {
  enabled: boolean;
  mode: 'none' | 'prefix' | 'suffix' | 'insert';
  insertPos: number;
  source: DateSourceType;
  format: DateFormatType;
  customFormat: string;
  separator: string;
}

export interface AppendFolderRule {
  enabled: boolean;
  mode: 'none' | 'prefix' | 'suffix';
  separator: string;
}

export interface NumberingRule {
  enabled: boolean;
  mode: 'prefix' | 'suffix' | 'insert';
  insertPos: number;
  start: number;
  step: number;
  pad: number;
  type: NumberingType;
  separator: string;
}

export interface ExtensionRule {
  enabled: boolean;
  mode: 'same' | 'lower' | 'upper' | 'title' | 'fixed' | 'remove';
  fixedExt: string;
}

export interface FilterRule {
  mask: string;
  matchCase: boolean;
  useRegex: boolean;
  includeFolders: boolean;
  includeFiles: boolean;
  subfolders: boolean;
  subfolderLevels: number;
  nameMinLength: number;
  nameMaxLength: number;
  minSizeKB: number;
  maxSizeKB: number;
}

export interface JavaScriptRule {
  enabled: boolean;
  code: string;
}

export interface BimRule {
  enabled: boolean;
  standard: 'ISO_19650' | 'AIA' | 'NCS';
  projectNumber: string;
  originator: string;
  volume: string;
  level: string;
  docType: string;
  role: string;
  number: string;
}

export interface RenameStudioRules {
  regex: RegexRule;
  name: NameRule;
  replace: ReplaceRule;
  caseRule: CaseRule;
  remove: RemoveRule;
  moveCopy: MoveCopyRule;
  add: AddRule;
  autoDate: AutoDateRule;
  appendFolder: AppendFolderRule;
  numbering: NumberingRule;
  extension: ExtensionRule;
  filters: FilterRule;
  javascript: JavaScriptRule;
  bim: BimRule;
}

export interface AuditRecord {
  id: string;
  timestamp: string;
  batchId: string;
  user: string;
  role: 'Admin' | 'Manager' | 'User' | 'Auditor';
  originalPath: string;
  newPath: string;
  originalName: string;
  newName: string;
  status: 'committed' | 'rolled_back' | 'simulated';
  rulesSnapshot: Partial<RenameStudioRules>;
  reverted: boolean;
}

export interface RollbackSnapshot {
  batchId: string;
  timestamp: string;
  count: number;
  user: string;
  records: AuditRecord[];
  description: string;
}

export interface BatchRenameOperation {
  id: string;
  oldPath: string;
  newPath: string;
}

export interface BatchRenameResult {
  id: string;
  success: boolean;
  error?: string;
}

export interface ElectronFileEntry {
  name: string;
  extension: string;
  path: string;
  size: number;
  dateCreated: string;
  dateModified: string;
  dateAccessed: string;
  isDirectory: boolean;
}

export interface ElectronAPI {
  platform: string;
  openDirectoryDialog: () => Promise<string | null>;
  batchRenameFiles: (operations: BatchRenameOperation[]) => Promise<BatchRenameResult[]>;
  readDirectory?: (dirPath: string, recursive: boolean, maxDepth: number) => Promise<ElectronFileEntry[]>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export interface AutomationWorkflow {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  trigger: {
    type: 'folder_watch' | 'schedule' | 'cloud_upload';
    folderPath?: string;
    scheduleCron?: string;
    cloudProvider?: string;
  };
  rules: RenameStudioRules;
  actions: {
    notifyEmail?: string;
    autoApprove: boolean;
    backupSnapshot: boolean;
    cloudSyncTarget?: string;
  };
  lastRun?: string;
  itemsProcessed?: number;
}
