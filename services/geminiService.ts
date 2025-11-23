import { GoogleGenAI, Type, Schema, GenerateContentResponse } from "@google/genai";
import { AIAnalysisResponse, LabReport, LabTestResult, TestStatus, PatientProfile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// 1. Schema for pure data extraction (Relaxed types to prevent JSON breakage)
const EXTRACTION_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    reportDate: { type: Type.STRING, description: "Date (YYYY-MM-DD)" },
    patientName: { type: Type.STRING, description: "Name" },
    patientAge: { type: Type.STRING, description: "Age" },
    patientGender: { type: Type.STRING, description: "Gender" },
    tests: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Test Name" },
          value: { type: Type.STRING, description: "Result Value" },
          unit: { type: Type.STRING, description: "Unit" },
          minRef: { type: Type.STRING, description: "Min Ref" },
          maxRef: { type: Type.STRING, description: "Max Ref" },
          category: { type: Type.STRING, description: "Category" }
        },
        required: ["name", "value", "category"]
      }
    }
  },
  required: ["reportDate", "tests"]
};

// 2. Schema for text insights
const INSIGHTS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING, description: "Concise summary." },
    recommendations: { type: Type.STRING, description: "Short actionable advice." }
  },
  required: ["summary", "recommendations"]
};

const cleanJsonString = (text: string): string => {
  if (!text) return "{}";
  let clean = text.replace(/```json\n?|```/g, '').trim();
  const firstOpen = clean.indexOf('{');
  const lastClose = clean.lastIndexOf('}');
  if (firstOpen !== -1 && lastClose !== -1 && lastClose > firstOpen) {
    clean = clean.substring(firstOpen, lastClose + 1);
  }
  return clean;
};

const safeParseFloat = (val: string | number | undefined): number => {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  const cleaned = val.replace(/[^0-9.-]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function makeGeminiRequest<T>(
  requestFn: () => Promise<T>, 
  retries = 5, 
  backoff = 30000 // Increased initial backoff to 30s for strict safety
): Promise<T> {
  try {
    return await requestFn();
  } catch (error: any) {
    // Handle nested error objects from Google API
    const innerError = error?.error || error;
    const msg = innerError?.message || '';
    const status = innerError?.status || innerError?.code;

    const isRateLimit = status === 429 || 
                        msg.includes('429') || 
                        msg.includes('quota') || 
                        msg.includes('exhausted') ||
                        msg.includes('Resource has been exhausted');

    if (retries > 0 && isRateLimit) {
      console.warn(`Rate limit hit. Pausing for ${backoff/1000}s before retry...`);
      await delay(backoff);
      // Exponential backoff: 30s -> 60s -> 120s -> etc.
      return makeGeminiRequest(requestFn, retries - 1, backoff * 2); 
    }
    throw error;
  }
}

export const extractLabData = async (files: { data: string; mimeType: string }[]): Promise<{ 
  reportDate: string; 
  results: LabTestResult[];
  patientName?: string;
  patientAge?: string;
  patientGender?: string;
}> => {
  try {
    const fileParts = files.map(f => ({
        inlineData: { mimeType: f.mimeType, data: f.data }
    }));

    const response = await makeGeminiRequest<GenerateContentResponse>(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          ...fileParts,
          { text: "Extract lab results, Patient Name, Age, Gender. Return JSON. Use exact values from image." }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: EXTRACTION_SCHEMA,
        temperature: 0,
      }
    }));

    const text = cleanJsonString(response.text || "{}");
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error("Invalid JSON format from AI");
    }
    
    const results: LabTestResult[] = (data.tests || []).map((t: any) => {
      const numVal = parseFloat(t.value);
      const isNumeric = !isNaN(numVal);
      const min = safeParseFloat(t.minRef);
      const max = safeParseFloat(t.maxRef);
      let status = TestStatus.Normal;
      
      if (isNumeric && (min !== 0 || max !== 0)) {
         if (min !== 0 && numVal < min) status = TestStatus.Low;
         if (max !== 0 && numVal > max) status = TestStatus.High;
      } else {
         const valStr = String(t.value).toLowerCase();
         if (valStr.includes('high') || valStr.includes('positive') || valStr.includes('detected')) status = TestStatus.High;
      }
      
      return {
        testName: t.name,
        value: isNumeric ? numVal : t.value,
        unit: t.unit || '',
        minReference: min,
        maxReference: max,
        status,
        category: t.category || 'General'
      };
    });

    return {
      reportDate: data.reportDate || new Date().toISOString().split('T')[0],
      patientName: data.patientName,
      patientAge: data.patientAge,
      patientGender: data.patientGender,
      results
    };

  } catch (error: any) {
    console.error("Extraction Error:", error);
    const msg = error?.message || error?.error?.message || '';
    if (msg.includes('429') || msg.includes('quota') || msg.includes('exhausted')) {
       throw new Error("AI Rate Limit exceeded. Retrying in background...");
    }
    throw new Error("Failed to extract data. Ensure image is clear.");
  }
};

export const generateReportInsights = async (results: LabTestResult[]): Promise<{ summary: string; recommendations: string }> => {
  try {
    if (results.length === 0) return { summary: "No data.", recommendations: "None." };
    
    const dataString = results.map(r => `${r.testName}:${r.value}`).join('; ');

    const response = await makeGeminiRequest<GenerateContentResponse>(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [{ 
          text: `Medical analysis. Concise summary & recommendations. Data: ${dataString}` 
        }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: INSIGHTS_SCHEMA,
        temperature: 0.4
      }
    }));

    const text = cleanJsonString(response.text || "{}");
    return JSON.parse(text);
  } catch (error) {
    console.warn("Insights skipped due to error:", error);
    return { summary: "Detailed analysis pending.", recommendations: "Consult your physician." };
  }
};

export const generateHolisticSummary = async (profile: PatientProfile): Promise<string> => {
  try {
    const historySummary = profile.reports.slice(0, 5).map(r => ({
      d: r.reportDate,
      abn: r.results.filter(res => res.status !== TestStatus.Normal).map(res => res.testName)
    }));

    const response = await makeGeminiRequest<GenerateContentResponse>(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Patient: ${profile.name}. History: ${JSON.stringify(historySummary)}. Write concise holistic health summary (Markdown).`,
    }));

    return response.text || "No summary generated.";
  } catch (error) {
    return "Summary update pending.";
  }
}