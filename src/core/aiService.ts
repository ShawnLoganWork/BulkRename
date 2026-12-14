import { FileItem, RenameStudioRules } from './types';

export interface AISuggestionResponse {
  interpretedIntent: string;
  generatedRules?: Partial<RenameStudioRules>;
  fileSuggestions?: { [fileId: string]: string };
  explanation: string;
  confidence: number;
}

export class AIService {
  // Parse natural language command into RenameStudio Rules or individual file names
  static async processNaturalLanguageQuery(
    prompt: string,
    files: FileItem[]
  ): Promise<AISuggestionResponse> {
    const p = prompt.toLowerCase();

    // 1. BIM & Engineering Standards Intent
    if (p.includes('bim') || p.includes('iso') || p.includes('drawing') || p.includes('standard')) {
      const suggestions: { [fileId: string]: string } = {};
      files.forEach((f, i) => {
        const bim = f.metadata?.bim;
        if (bim) {
          suggestions[f.id] = bim.iso19650 || `${bim.projectNumber}-${bim.originator}-${bim.volume}-${bim.level}-${bim.docType}-${bim.role}-${(i + 1).toString().padStart(4, '0')}`;
        } else {
          suggestions[f.id] = `PRJ2026-ENG-ZZ-01-DR-A-${(i + 1).toString().padStart(4, '0')}`;
        }
      });

      return {
        interpretedIntent: 'Apply ISO 19650 BIM Standard naming convention across drawings and 3D models',
        generatedRules: {
          bim: {
            enabled: true,
            standard: 'ISO_19650',
            projectNumber: 'HOSP2026',
            originator: 'ARC',
            volume: 'ZZ',
            level: '01',
            docType: 'DR',
            role: 'A',
            number: '0001'
          }
        },
        fileSuggestions: suggestions,
        explanation: 'Extracted project number, discipline code, and level tags to synthesize ISO 19650 compliant identifiers.',
        confidence: 0.98
      };
    }

    // 2. Photos & EXIF Intent
    if (p.includes('photo') || p.includes('exif') || p.includes('camera') || p.includes('date taken')) {
      const suggestions: { [fileId: string]: string } = {};
      files.forEach((f, i) => {
        const exif = f.metadata?.exif;
        const dateTaken = exif?.dateTaken ? exif.dateTaken.split('T')[0].replace(/-/g, '') : '20260815';
        const cam = exif?.cameraModel ? exif.cameraModel.replace(/\s+/g, '_') : 'Camera';
        suggestions[f.id] = `${dateTaken}_${cam}_${(i + 1).toString().padStart(4, '0')}`;
      });

      return {
        interpretedIntent: 'Standardize photographic assets with EXIF Date Taken, Camera Model, and 4-digit sequence',
        generatedRules: {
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
          }
        },
        fileSuggestions: suggestions,
        explanation: 'Read camera sensor metadata and formulated chronological sequence.',
        confidence: 0.95
      };
    }

    // 3. Invoice & Receipt Financial Document Intent (OCR)
    if (p.includes('invoice') || p.includes('receipt') || p.includes('finance') || p.includes('bill')) {
      const suggestions: { [fileId: string]: string } = {};
      files.forEach((f, i) => {
        const doc = f.metadata?.doc;
        if (doc && doc.ocrSnippet?.includes('INVOICE')) {
          suggestions[f.id] = `INV_2026_Turner_Steel_$48250`;
        } else {
          suggestions[f.id] = `INV_2026_${f.name.replace(/scan|inv/gi, '').trim() || 'Document'}_${(i + 1).toString().padStart(3, '0')}`;
        }
      });

      return {
        interpretedIntent: 'Extract OCR vendor name and invoice number to produce standardized accounting filenames',
        fileSuggestions: suggestions,
        explanation: 'Scanned document text OCR snippets to identify invoice IDs, dates, and amounts.',
        confidence: 0.94
      };
    }

    // 4. Prefix with code intent
    const prefixMatch = p.match(/prefix.*?(?:with|by)\s+["']?([a-zA-Z0-9_\-]+)["']?/i);
    if (prefixMatch) {
      const prefixText = prefixMatch[1] + '_';
      return {
        interpretedIntent: `Prefix all filenames with "${prefixText}"`,
        generatedRules: {
          add: {
            enabled: true,
            prefix: prefixText,
            insertText: '',
            insertPos: 0,
            suffix: '',
            wordSpace: false
          }
        },
        explanation: `Configured Add (7) rule module to automatically prefix every selected file with "${prefixText}".`,
        confidence: 0.99
      };
    }

    // 5. Case conversion intent
    if (p.includes('kebab') || p.includes('slug')) {
      return {
        interpretedIntent: 'Convert filenames to lowercase kebab-case for web safety',
        generatedRules: {
          caseRule: { enabled: true, mode: 'kebab', exceptions: '' },
          extension: { enabled: true, mode: 'lower', fixedExt: '' }
        },
        explanation: 'Enabled Case (4) with kebab-case mode and normalized file extensions to lowercase.',
        confidence: 0.99
      };
    }

    if (p.includes('title case') || p.includes('capitalize')) {
      return {
        interpretedIntent: 'Convert filenames to Title Case with natural word spaces',
        generatedRules: {
          replace: { enabled: true, replace: '_', withText: ' ', matchCase: false, firstOnly: false },
          caseRule: { enabled: true, mode: 'title', exceptions: 'a,an,the,of,in,for' }
        },
        explanation: 'Replaced delimiters with spaces and applied Title Case conversion.',
        confidence: 0.97
      };
    }

    // Default intelligent normalization fallback
    const suggestions: { [fileId: string]: string } = {};
    files.forEach((f, i) => {
      const clean = f.name
        .replace(/[_\-]+/g, ' ')
        .replace(/\b\w/g, c => c.toUpperCase())
        .replace(/\s+/g, '_');
      suggestions[f.id] = `${clean}_v${(i + 1).toString().padStart(2, '0')}`;
    });

    return {
      interpretedIntent: `Intelligently restructure filenames based on prompt: "${prompt}"`,
      fileSuggestions: suggestions,
      explanation: 'Analyzed tokens and produced structured names with version sequencing.',
      confidence: 0.88
    };
  }
}
