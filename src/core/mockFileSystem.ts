import { FileItem } from './types';

export const mockProjectFiles: FileItem[] = [
  // BIM & Engineering files
  {
    id: 'f-bim-01',
    name: 'Drawing_Rev3_Final_Preliminary',
    extension: 'dwg',
    path: 'C:/Projects/Hospital_Expansion/Drawings/Drawing_Rev3_Final_Preliminary.dwg',
    size: 24500000,
    dateCreated: '2026-03-12T08:30:00Z',
    dateModified: '2026-09-18T14:22:00Z',
    dateAccessed: '2026-10-18T11:05:00Z',
    isDirectory: false,
    selected: true,
    newName: 'Drawing_Rev3_Final_Preliminary',
    newExtension: 'dwg',
    status: 'clean',
    metadata: {
      bim: {
        projectNumber: 'HOSP2026',
        originator: 'AECOM',
        volume: 'B1',
        level: '03',
        docType: 'DR',
        role: 'A',
        sheetNumber: '0301',
        discipline: 'Architectural',
        iso19650: 'HOSP2026-AECOM-B1-03-DR-A-0301'
      }
    },
    tags: ['BIM', 'AutoCAD', 'ISO-19650']
  },
  {
    id: 'f-bim-02',
    name: 'HVAC_Ductwork_Level2_Coordination',
    extension: 'rvt',
    path: 'C:/Projects/Hospital_Expansion/Models/HVAC_Ductwork_Level2_Coordination.rvt',
    size: 142000000,
    dateCreated: '2026-02-10T10:15:00Z',
    dateModified: '2026-10-14T17:40:00Z',
    dateAccessed: '2026-10-19T09:12:00Z',
    isDirectory: false,
    selected: true,
    newName: 'HVAC_Ductwork_Level2_Coordination',
    newExtension: 'rvt',
    status: 'clean',
    metadata: {
      bim: {
        projectNumber: 'HOSP2026',
        originator: 'MEPENG',
        volume: 'ZZ',
        level: '02',
        docType: 'M3',
        role: 'M',
        sheetNumber: '0204',
        discipline: 'Mechanical',
        iso19650: 'HOSP2026-MEPENG-ZZ-02-M3-M-0204'
      }
    },
    tags: ['BIM', 'Revit', 'MEP']
  },
  {
    id: 'f-bim-03',
    name: 'Structural_Framing_Clash_Detection',
    extension: 'nwd',
    path: 'C:/Projects/Hospital_Expansion/Coordination/Structural_Framing_Clash_Detection.nwd',
    size: 78500000,
    dateCreated: '2026-04-05T12:00:00Z',
    dateModified: '2026-10-15T16:00:00Z',
    dateAccessed: '2026-10-19T13:45:00Z',
    isDirectory: false,
    selected: true,
    newName: 'Structural_Framing_Clash_Detection',
    newExtension: 'nwd',
    status: 'clean',
    metadata: {
      bim: {
        projectNumber: 'HOSP2026',
        originator: 'WSP',
        volume: '01',
        level: 'RF',
        docType: 'M3',
        role: 'S',
        sheetNumber: '0001',
        discipline: 'Structural',
        iso19650: 'HOSP2026-WSP-01-RF-M3-S-0001'
      }
    },
    tags: ['BIM', 'Navisworks']
  },

  // Photography with rich EXIF
  {
    id: 'f-img-01',
    name: 'DSC04928_raw',
    extension: 'jpg',
    path: 'C:/Users/Photographer/Pictures/2026_Site_Survey/DSC04928_raw.jpg',
    size: 14200000,
    dateCreated: '2026-08-14T15:23:40Z',
    dateModified: '2026-08-14T15:23:40Z',
    dateAccessed: '2026-10-19T10:00:00Z',
    isDirectory: false,
    selected: true,
    newName: 'DSC04928_raw',
    newExtension: 'jpg',
    status: 'clean',
    metadata: {
      exif: {
        dateTaken: '2026-08-14T15:23:40Z',
        cameraModel: 'Sony Alpha 7R V',
        lens: 'FE 24-70mm F2.8 GM II',
        fNumber: 'f/4.0',
        iso: 100,
        gpsCoords: '37.7749° N, 122.4194° W',
        resolution: '9504 x 6336'
      }
    },
    tags: ['Photo', 'Site Survey', 'Sony Alpha']
  },
  {
    id: 'f-img-02',
    name: 'IMG_8832_concrete_pour',
    extension: 'jpg',
    path: 'C:/Users/Photographer/Pictures/2026_Site_Survey/IMG_8832_concrete_pour.jpg',
    size: 18900000,
    dateCreated: '2026-08-15T09:44:12Z',
    dateModified: '2026-08-15T09:44:12Z',
    dateAccessed: '2026-10-19T10:02:00Z',
    isDirectory: false,
    selected: true,
    newName: 'IMG_8832_concrete_pour',
    newExtension: 'jpg',
    status: 'clean',
    metadata: {
      exif: {
        dateTaken: '2026-08-15T09:44:12Z',
        cameraModel: 'Canon EOS R5',
        lens: 'RF 15-35mm F2.8L IS USM',
        fNumber: 'f/5.6',
        iso: 200,
        gpsCoords: '37.7751° N, 122.4189° W',
        resolution: '8192 x 5464'
      }
    },
    tags: ['Photo', 'Inspection']
  },
  {
    id: 'f-img-03',
    name: 'drone_ortho_grid_north',
    extension: 'tiff',
    path: 'C:/Users/Photographer/Pictures/2026_Site_Survey/drone_ortho_grid_north.tiff',
    size: 65400000,
    dateCreated: '2026-08-16T11:10:05Z',
    dateModified: '2026-08-16T11:10:05Z',
    dateAccessed: '2026-10-19T10:05:00Z',
    isDirectory: false,
    selected: true,
    newName: 'drone_ortho_grid_north',
    newExtension: 'tiff',
    status: 'clean',
    metadata: {
      exif: {
        dateTaken: '2026-08-16T11:10:05Z',
        cameraModel: 'DJI Zenmuse P1',
        lens: 'DJI DL 35mm F2.8',
        fNumber: 'f/5.6',
        iso: 100,
        gpsCoords: '37.7758° N, 122.4180° W',
        resolution: '8192 x 5460'
      }
    },
    tags: ['Drone', 'Aerial', 'Mapping']
  },

  // Document Intelligence & Invoices (OCR)
  {
    id: 'f-doc-01',
    name: 'scan_09282026_inv4091_materials',
    extension: 'pdf',
    path: 'C:/Accounting/Invoices/Unprocessed/scan_09282026_inv4091_materials.pdf',
    size: 3200000,
    dateCreated: '2026-09-28T14:10:00Z',
    dateModified: '2026-09-28T14:10:00Z',
    dateAccessed: '2026-10-18T16:00:00Z',
    isDirectory: false,
    selected: true,
    newName: 'scan_09282026_inv4091_materials',
    newExtension: 'pdf',
    status: 'clean',
    metadata: {
      doc: {
        author: 'Turner Steel Works LLC',
        title: 'Invoice #4091 - Structural Beams Supply',
        company: 'Turner Steel Works LLC',
        revision: '1.0',
        pages: 3,
        ocrSnippet: 'INVOICE 4091 | VENDOR: TURNER STEEL | AMOUNT: $48,250.00 | DUE: 30 DAYS'
      }
    },
    tags: ['Finance', 'Invoice', 'OCR-Processed']
  },
  {
    id: 'f-doc-02',
    name: 'Subcontractor_Agreement_Final_Signed_v2',
    extension: 'docx',
    path: 'C:/Contracts/2026/Subcontractor_Agreement_Final_Signed_v2.docx',
    size: 1450000,
    dateCreated: '2026-07-20T11:00:00Z',
    dateModified: '2026-09-02T13:30:00Z',
    dateAccessed: '2026-10-17T09:15:00Z',
    isDirectory: false,
    selected: true,
    newName: 'Subcontractor_Agreement_Final_Signed_v2',
    newExtension: 'docx',
    status: 'clean',
    metadata: {
      doc: {
        author: 'Legal Dept',
        title: 'Master Subcontractor Services Agreement',
        company: 'Apex General Contractors',
        revision: '2.1',
        pages: 24,
        ocrSnippet: 'THIS AGREEMENT made as of the 20th day of July, 2026, by and between...'
      }
    },
    tags: ['Legal', 'Contract']
  },

  // Media / Audio ID3
  {
    id: 'f-aud-01',
    name: 'track01_master_48k',
    extension: 'mp3',
    path: 'C:/Audio/Studio_Masters/track01_master_48k.mp3',
    size: 9800000,
    dateCreated: '2026-05-10T16:00:00Z',
    dateModified: '2026-05-10T16:00:00Z',
    dateAccessed: '2026-10-12T12:00:00Z',
    isDirectory: false,
    selected: true,
    newName: 'track01_master_48k',
    newExtension: 'mp3',
    status: 'clean',
    metadata: {
      audio: {
        title: 'Midnight Horizon',
        artist: 'Solar Echoes',
        album: 'Acoustic Frontiers',
        track: 1,
        genre: 'Ambient Cinematic',
        year: 2026,
        duration: '4:32',
        bitrate: '320 kbps'
      }
    },
    tags: ['Audio', 'ID3', 'Master']
  },
  {
    id: 'f-aud-02',
    name: 'track02_rough_bounce',
    extension: 'flac',
    path: 'C:/Audio/Studio_Masters/track02_rough_bounce.flac',
    size: 34500000,
    dateCreated: '2026-05-11T18:20:00Z',
    dateModified: '2026-05-11T18:20:00Z',
    dateAccessed: '2026-10-12T12:04:00Z',
    isDirectory: false,
    selected: true,
    newName: 'track02_rough_bounce',
    newExtension: 'flac',
    status: 'clean',
    metadata: {
      audio: {
        title: 'Cascading Echoes',
        artist: 'Solar Echoes',
        album: 'Acoustic Frontiers',
        track: 2,
        genre: 'Ambient Cinematic',
        year: 2026,
        duration: '5:18',
        bitrate: '1411 kbps'
      }
    },
    tags: ['Audio', 'Lossless']
  },

  // Video Assets
  {
    id: 'f-vid-01',
    name: 'clip_b_roll_crane_lift_prores',
    extension: 'mov',
    path: 'C:/Media/Footage/clip_b_roll_crane_lift_prores.mov',
    size: 890000000,
    dateCreated: '2026-08-20T10:00:00Z',
    dateModified: '2026-08-20T10:00:00Z',
    dateAccessed: '2026-10-18T14:00:00Z',
    isDirectory: false,
    selected: true,
    newName: 'clip_b_roll_crane_lift_prores',
    newExtension: 'mov',
    status: 'clean',
    metadata: {
      video: {
        width: 3840,
        height: 2160,
        duration: '01:24',
        fps: 59.94,
        codec: 'Apple ProRes 422 HQ',
        bitrate: '220 Mbps'
      }
    },
    tags: ['Video', '4K UHD', 'ProRes']
  }
];
