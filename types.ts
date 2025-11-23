
export enum TestStatus {
  Normal = 'Normal',
  Low = 'Low',
  High = 'High',
  Critical = 'Critical',
  Unknown = 'Unknown'
}

export interface LabTestResult {
  testName: string;
  value: number | string; // Changed to allow text (e.g., "Negative")
  unit: string;
  minReference: number;
  maxReference: number;
  status: TestStatus;
  category: string; // e.g., Hematology, Lipid Profile
  notes?: string;
}

export interface Attachment {
  fileName: string;
  mimeType: string;
  data: string; // Base64
}

export interface LabReport {
  id: string;
  fileName: string; // Main display name (usually first file name)
  uploadDate: string; // ISO string
  reportDate: string; // Extracted date from report
  results: LabTestResult[];
  summary: string;
  aiRecommendations: string;
  
  // New Multi-file support
  attachments: Attachment[];
  
  // Legacy fields (optional for backward compatibility)
  rawFileBase64?: string; 
  mimeType?: string;
}

export interface PatientProfile {
  name: string;
  age: number;
  gender: string;
  bloodType: string;
  reports: LabReport[];
  overallHealthSummary: string;
}

// AI Response Schemas
export interface AIAnalysisResponse {
  reportDate: string;
  tests: Array<{
    name: string;
    value: number | string;
    unit: string;
    refRange: string;
    category: string;
  }>;
  summary: string;
  recommendations: string;
}
