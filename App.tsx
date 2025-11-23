import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PatientProfile, LabReport, TestStatus, LabTestResult, Attachment } from './types';
import { extractLabData, generateReportInsights, generateHolisticSummary } from './services/geminiService';
import ResultVisualizer from './components/ResultVisualizer';
import TrendChart from './components/TrendChart';

// Icons
const UploadIcon = () => <svg className="w-8 h-8 text-medical-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>;
const ChartIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>;
const FileIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const UserIcon = () => <svg className="w-16 h-16 text-medical-100" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" clipRule="evenodd" /></svg>;
const ActivityIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
const HeartIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>;
const EyeIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>;
const CloseIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;
const PencilIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>;
const SaveIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>;
const PrintIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>;

// PDF Toolbar Icons
const ZoomInIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>;
const ZoomOutIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" /></svg>;
const RotateIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>;
const DownloadIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;
const LayersIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>;
const ListIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>;

const groupResultsByCategory = (results: LabTestResult[]) => {
  const grouped: Record<string, LabTestResult[]> = {};
  results.forEach(r => {
    const cat = r.category || 'General';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(r);
  });
  return grouped;
};

const getConsolidatedLatestResults = (reports: LabReport[]) => {
    const latestMap = new Map<string, { result: LabTestResult; reportDate: string; reportId: string }>();
    const sorted = [...reports].sort((a, b) => new Date(a.reportDate).getTime() - new Date(b.reportDate).getTime());
    sorted.forEach(report => {
      report.results.forEach(result => {
        latestMap.set(result.testName, { result, reportDate: report.reportDate, reportId: report.id });
      });
    });
    return Array.from(latestMap.values()).reverse();
};

const normalizeReport = (r: LabReport): LabReport => {
    if (!r.attachments && r.rawFileBase64 && r.mimeType) {
        return {
            ...r,
            attachments: [{ fileName: r.fileName, mimeType: r.mimeType, data: r.rawFileBase64 }]
        };
    }
    return { ...r, attachments: r.attachments || [] };
};

const MarkdownRenderer: React.FC<{ content: string; theme?: 'dark' | 'light' }> = ({ content, theme = 'dark' }) => {
  const lines = content.split('\n');
  const isLight = theme === 'light';
  
  const parseBold = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div className={`space-y-3 text-sm leading-relaxed ${isLight ? 'text-slate-700' : 'text-medical-50'}`}>
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith('###')) {
            return <h3 key={index} className={`text-lg font-bold mt-5 mb-2 border-b pb-1 ${isLight ? 'text-slate-800 border-slate-200' : 'text-white border-medical-400/30'}`}>{parseBold(trimmed.replace(/^#+\s*/, ''))}</h3>
        }
        
        if (trimmed.startsWith('##')) {
            return <h4 key={index} className={`text-base font-bold mt-4 mb-1 ${isLight ? 'text-slate-800' : 'text-white'}`}>{parseBold(trimmed.replace(/^#+\s*/, ''))}</h4>
        }

        if (trimmed.startsWith('* ') || trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
            const cleanText = trimmed.replace(/^[\*\-\•]\s*/, '');
            return (
                <div key={index} className="flex items-start gap-2 pl-2 mb-1">
                    <span className={`${isLight ? 'text-slate-400' : 'text-medical-300'} mt-1.5 text-[6px] shrink-0`}>●</span>
                    <span>{parseBold(cleanText)}</span>
                </div>
            )
        }
        return <p key={index}>{parseBold(trimmed)}</p>;
      })}
    </div>
  );
};

const LoadingStatusMessage = ({ currentFile, isInsights, waiting }: { currentFile?: string; isInsights: boolean; waiting?: boolean }) => {
  return (
      <div className="flex flex-col items-center justify-center p-4">
         <div className="text-lg font-semibold text-medical-900 animate-pulse transition-all duration-500 text-center">
            {waiting ? "Pacing requests (20s)..." : isInsights ? "Generating insights..." : "Extracting lab values..."}
         </div>
         {currentFile && <p className="text-sm text-slate-500 mt-1">Processing: {currentFile}</p>}
      </div>
  );
};

// ... PDF components (PdfPage, EnhancedPdfViewer, FileViewerModal) remain same ...
const PdfPage: React.FC<{ pdf: any; pageNum: number; scale: number; rotation: number }> = ({ pdf, pageNum, scale, rotation }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isRendering, setIsRendering] = useState(true);

  useEffect(() => {
    let renderTask: any = null;

    const renderPage = async () => {
      if (!canvasRef.current || !pdf) return;
      
      setIsRendering(true);
      try {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale, rotation });
        
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        const outputScale = window.devicePixelRatio || 1;
        
        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = Math.floor(viewport.width) + "px";
        canvas.style.height = Math.floor(viewport.height) + "px";

        const transform = outputScale !== 1 
          ? [outputScale, 0, 0, outputScale, 0, 0] 
          : null;

        const renderContext = {
          canvasContext: context,
          transform: transform,
          viewport: viewport,
        };
        
        renderTask = page.render(renderContext);
        await renderTask.promise;
        setIsRendering(false);
      } catch (e: any) {
        if (e.name !== 'RenderingCancelledException') {
            console.error(`Error rendering page ${pageNum}`, e);
        }
      }
    };

    renderPage();

    return () => {
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdf, pageNum, scale, rotation]);

  return (
    <div className="mb-6 shadow-lg rounded-sm overflow-hidden bg-white relative transition-all duration-200 ease-in-out">
       <canvas ref={canvasRef} className="block mx-auto" />
       {isRendering && (
           <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-[1px]">
               <div className="w-6 h-6 border-2 border-medical-500 border-t-transparent rounded-full animate-spin"></div>
           </div>
       )}
    </div>
  );
};

const EnhancedPdfViewer: React.FC<{ data: Uint8Array }> = ({ data }) => {
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [pages, setPages] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [scale, setScale] = useState(1.2);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    const loadPdf = async () => {
      try {
        const pdfLib = (window as any).pdfjsLib;
        if (!pdfLib) throw new Error("PDF Library not loaded");
        const loadingTask = pdfLib.getDocument({ data });
        const pdf = await loadingTask.promise;
        setPdfDoc(pdf);
        setPages(Array.from({ length: pdf.numPages }, (_, i) => i + 1));
      } catch (e) {
        console.error("PDF Load Error:", e);
        setError("Unable to render PDF directly. Please use the download button.");
      }
    };
    loadPdf();
  }, [data]);

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.2, 3.0));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.2, 0.6));
  const handleRotate = () => setRotation(prev => (prev + 90) % 360);
  const handleReset = () => { setScale(1.2); setRotation(0); };

  if (error) return <div className="text-red-500 p-4 text-center mt-10 bg-white rounded-lg shadow">{error}</div>;
  if (!pdfDoc) return <div className="text-slate-500 p-12 text-center">Loading Document...</div>;

  return (
    <div className="flex flex-col h-full bg-slate-700">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-800 text-white shadow-md z-20 shrink-0 pdf-toolbar">
          <div className="flex items-center gap-1 text-xs font-medium text-slate-300">
              <span>{pages.length} Page{pages.length !== 1 && 's'}</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-700 rounded-lg p-1">
              <button onClick={handleZoomOut} className="p-1.5 hover:bg-slate-600 rounded"><ZoomOutIcon /></button>
              <span className="text-xs font-mono w-12 text-center">{Math.round(scale * 100)}%</span>
              <button onClick={handleZoomIn} className="p-1.5 hover:bg-slate-600 rounded"><ZoomInIcon /></button>
          </div>
          <div className="flex items-center gap-2">
              <button onClick={handleRotate} className="p-1.5 hover:bg-slate-700 rounded"><RotateIcon /></button>
              <button onClick={handleReset} className="text-xs hover:underline text-slate-400 ml-2">Reset</button>
          </div>
      </div>
      <div className="flex-1 overflow-y-auto p-8 bg-slate-600/50 scroll-smooth">
        <div className="flex flex-col items-center min-h-full">
            {pages.map(num => (
                <PdfPage key={num} pdf={pdfDoc} pageNum={num} scale={scale} rotation={rotation} />
            ))}
        </div>
      </div>
    </div>
  );
};

const FileViewerModal: React.FC<{ attachments: Attachment[]; fileName: string; onClose: () => void }> = ({ attachments, fileName, onClose }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);
  const currentFile = attachments[activeIndex];

  useEffect(() => {
    if (!currentFile) return;
    try {
        const base64Raw = currentFile.data.includes(',') ? currentFile.data.split(',')[1] : currentFile.data;
        const base64 = base64Raw.replace(/[\r\n\s]/g, '');
        const binaryString = window.atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
        
        if (currentFile.mimeType === 'application/pdf') setPdfBytes(bytes);
        else setPdfBytes(null);

        const blob = new Blob([bytes], { type: currentFile.mimeType });
        const url = URL.createObjectURL(blob);
        setBlobUrl(url);
        setError(null);
    } catch (e) {
        setError("Unable to load document.");
    }
    return () => { if (blobUrl) URL.revokeObjectURL(blobUrl); };
  }, [currentFile]);

  if (!attachments || attachments.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-4 bg-slate-900/95 backdrop-blur-sm modal-overlay">
      <div className="bg-white w-full max-w-6xl h-full sm:h-[90vh] sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex justify-between items-center px-4 py-3 border-b border-slate-200 bg-white z-30">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="p-2 bg-medical-50 text-medical-600 rounded-lg shrink-0"><FileIcon /></div>
            <div className="min-w-0">
              <h3 className="font-bold text-slate-800 text-sm sm:text-base truncate">{fileName}</h3>
              <p className="text-xs text-slate-500 truncate">{attachments.length > 1 ? `File ${activeIndex + 1} of ${attachments.length}` : 'Document Viewer'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-2">
            {blobUrl && <a href={blobUrl} download={currentFile.fileName} className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-medical-50 rounded-lg text-xs font-bold"><DownloadIcon /> <span className="hidden sm:inline">Download</span></a>}
            <button onClick={onClose} className="p-2 hover:bg-red-50 hover:text-red-500 rounded-full"><CloseIcon /></button>
          </div>
        </div>
        <div className="flex-grow flex overflow-hidden relative bg-slate-100">
           {attachments.length > 1 && (
               <div className="w-48 bg-slate-50 border-r border-slate-200 overflow-y-auto flex-shrink-0 hidden sm:block">
                   <div className="p-3 space-y-2">
                       {attachments.map((att, idx) => (
                           <button key={idx} onClick={() => setActiveIndex(idx)} className={`w-full text-left p-2 rounded-lg text-xs font-medium ${activeIndex === idx ? 'bg-white border border-medical-200 shadow-sm' : 'hover:bg-slate-100'}`}>
                               <div className="truncate">{att.fileName}</div>
                           </button>
                       ))}
                   </div>
               </div>
           )}
           <div className="flex-grow overflow-hidden relative flex flex-col">
               {error ? <div className="flex items-center justify-center h-full">{error}</div> : (
                   currentFile.mimeType === 'application/pdf' && pdfBytes ? <EnhancedPdfViewer data={pdfBytes} /> : 
                   blobUrl ? <div className="w-full h-full overflow-auto flex items-center justify-center p-8"><img src={blobUrl} className="max-w-full shadow-lg bg-white" /></div> : 
                   <div className="flex items-center justify-center h-full">Loading...</div>
               )}
           </div>
        </div>
      </div>
    </div>
  );
};

type ConsolidatedResult = {
  result: LabTestResult;
  reportDate: string;
  reportId: string;
};

// --- PRINTABLE REPORT COMPONENT ---
const PrintableReport: React.FC<{ profile: PatientProfile, consolidatedResults: ConsolidatedResult[], reports: LabReport[], idPrefix?: string }> = ({ profile, consolidatedResults, reports, idPrefix }) => {
  const categorizedResults = React.useMemo(() => {
      return groupResultsByCategory(consolidatedResults.map(c => c.result));
  }, [consolidatedResults]);

  const testsWithTrends = React.useMemo(() => {
      const counts: Record<string, number> = {};
      reports.forEach(r => {
          r.results.forEach(res => {
              counts[res.testName] = (counts[res.testName] || 0) + 1;
          });
      });
      return Object.keys(counts).filter(t => counts[t] >= 2);
  }, [reports]);

  return (
    <div className="bg-white w-full max-w-[210mm] mx-auto p-8 print-content">
       <div className="flex justify-between items-center border-b-2 border-slate-800 pb-6 mb-8">
         <div className="flex items-center gap-3">
            <div className="bg-medical-600 text-white p-2 rounded-lg">
                 <ActivityIcon />
            </div>
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Medical Health Report</h1>
                <p className="text-slate-500 text-sm">MediVault AI Comprehensive Analysis</p>
            </div>
         </div>
         <div className="text-right">
            <h2 className="text-xl font-bold text-slate-800">{profile.name}</h2>
            <div className="flex gap-3 text-sm text-slate-600 mt-1 justify-end">
                <span><strong>Age:</strong> {profile.age}</span>
                <span><strong>Sex:</strong> {profile.gender}</span>
                <span><strong>Blood:</strong> {profile.bloodType}</span>
            </div>
            <p className="text-xs text-slate-400 mt-2">Generated: {new Date().toLocaleDateString()} • {new Date().toLocaleTimeString()}</p>
         </div>
       </div>

       {/* 1. Holistic Summary */}
       <div className="mb-10">
          <h3 className="text-lg font-bold text-slate-800 uppercase tracking-wider border-b border-slate-200 mb-4 pb-1 flex items-center gap-2">
              <HeartIcon /> Holistic Health Summary
          </h3>
          <div className="text-sm text-slate-700 text-justify leading-relaxed bg-slate-50 p-6 rounded-xl border border-slate-100">
             <MarkdownRenderer content={profile.overallHealthSummary} theme="light" />
          </div>
       </div>

       {/* 2. Consolidated Vitals Snapshot */}
       <div className="mb-10 print-break-inside-avoid">
          <h3 className="text-lg font-bold text-slate-800 uppercase tracking-wider border-b border-slate-200 mb-4 pb-1">Current Vitals Snapshot</h3>
          {Object.keys(categorizedResults).length === 0 ? <p className="text-sm text-slate-500">No vitals data available.</p> : (
              <div className="space-y-6">
                  {Object.entries(categorizedResults).map(([category, results]: [string, LabTestResult[]]) => (
                      <div key={category} className="print-break-inside-avoid">
                          <h4 className="text-sm font-bold text-slate-500 uppercase mb-3 pl-2 border-l-4 border-medical-500 bg-slate-50 py-1">{category}</h4>
                          <div className="grid grid-cols-3 gap-4">
                              {results.map((result, i) => {
                                  const meta = consolidatedResults.find(c => c.result === result);
                                  return (
                                      <div key={i} className="border border-slate-200 rounded bg-white print-break-inside-avoid p-1">
                                          <ResultVisualizer result={result} isPrint={true} />
                                          <div className="px-2 pb-1 text-[8px] text-slate-400 text-right mt-1 border-t border-slate-50 pt-1">
                                              {meta ? new Date(meta.reportDate).toLocaleDateString() : '-'}
                                          </div>
                                      </div>
                                  )
                              })}
                          </div>
                      </div>
                  ))}
              </div>
          )}
       </div>
       
       {/* 3. Trend Charts */}
       {testsWithTrends.length > 0 && (
           <div className="print-break-before mb-10">
              <h3 className="text-lg font-bold text-slate-800 uppercase tracking-wider border-b border-slate-200 mb-6 pb-1">Historical Trends</h3>
              <div className="grid grid-cols-1 gap-6">
                 {testsWithTrends.map(test => (
                     <div key={test} className="print-break-inside-avoid border border-slate-200 rounded-xl p-4 bg-white">
                        <TrendChart reports={reports} testName={test} isPrint={true} />
                     </div>
                 ))}
              </div>
           </div>
       )}

       {/* 4. Report History Log */}
       <div className="print-break-before">
           <h3 className="text-lg font-bold text-slate-800 uppercase tracking-wider border-b border-slate-200 mb-4 pb-1">Report History</h3>
           <table className="w-full text-sm text-left">
               <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                   <tr>
                       <th className="px-4 py-2 rounded-tl-lg">Date</th>
                       <th className="px-4 py-2">File Name</th>
                       <th className="px-4 py-2 rounded-tr-lg">Results Extracted</th>
                   </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                   {reports.map((r, i) => (
                       <tr key={i} className="border-b border-slate-50">
                           <td className="px-4 py-2 font-medium">{new Date(r.reportDate).toLocaleDateString()}</td>
                           <td className="px-4 py-2 text-slate-600 truncate max-w-[200px]">{r.fileName}</td>
                           <td className="px-4 py-2 text-slate-500">{r.results.length} Tests</td>
                       </tr>
                   ))}
               </tbody>
           </table>
       </div>
       
       <div className="mt-12 pt-4 border-t border-slate-200 text-center text-xs text-slate-400">
           Report generated by MediVault AI • Not a substitute for professional medical advice.
       </div>
    </div>
  )
}

const ExportPreviewModal: React.FC<{ 
  profile: PatientProfile; 
  consolidatedResults: ConsolidatedResult[]; 
  reports: LabReport[]; 
  onClose: () => void; 
}> = ({ profile, consolidatedResults, reports, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-slate-900/50 backdrop-blur-sm modal-overlay">
      <div className="bg-white w-full h-full md:h-auto md:max-w-5xl md:mx-auto md:my-4 md:rounded-xl shadow-2xl flex flex-col overflow-hidden relative">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white shrink-0 modal-header">
          <div className="flex items-center gap-2">
            <div className="bg-medical-600 text-white p-1.5 rounded-lg"><PrintIcon /></div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Print Preview</h2>
              <p className="text-xs text-slate-500">Review the report layout before printing</p>
            </div>
          </div>
          <div className="flex items-center gap-3 modal-actions">
            <button onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium transition-colors">Cancel</button>
            <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-medical-600 text-white hover:bg-medical-700 rounded-lg text-sm font-bold shadow-sm transition-colors">
              <PrintIcon /> Print / Save as PDF
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-100 p-4 md:p-8 custom-scrollbar">
          <div className="max-w-[210mm] mx-auto shadow-2xl">
            <PrintableReport profile={profile} consolidatedResults={consolidatedResults} reports={reports} idPrefix="preview" />
          </div>
        </div>
      </div>
    </div>
  );
};

const initialProfile: PatientProfile = {
  name: "Alexander Doe",
  age: 34,
  gender: "Male",
  bloodType: "O+",
  reports: [],
  overallHealthSummary: "No reports uploaded yet."
};

const App: React.FC = () => {
  const [profile, setProfile] = useState<PatientProfile>(initialProfile);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'upload'>('dashboard');
  const [dashboardView, setDashboardView] = useState<'latest' | 'report' | 'trends'>('latest');
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [processingFile, setProcessingFile] = useState<string>("");
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  
  const [isUpdatingSummary, setIsUpdatingSummary] = useState(false);
  const [processingReportId, setProcessingReportId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [groupHistoryByDate, setGroupHistoryByDate] = useState(true);
  const [viewingReport, setViewingReport] = useState<LabReport | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editProfileForm, setEditProfileForm] = useState({ name: '', age: 0, gender: '', bloodType: '' });
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const reports = profile.reports.map(normalizeReport);
  const selectedReport = reports.find(r => r.id === selectedReportId) || reports[0] || null;
  const consolidatedResults = getConsolidatedLatestResults(reports);
  
  const commonTests = Array.from(new Set(reports.flatMap(r => r.results.map(res => res.testName)))).slice(0, 5);

  const groupedReports = React.useMemo(() => {
    if (!groupHistoryByDate) return null;
    const groups: Record<string, LabReport[]> = {};
    reports.forEach(r => {
        const date = new Date(r.reportDate);
        const key = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        if (!groups[key]) groups[key] = [];
        groups[key].push(r);
    });
    return groups;
  }, [reports, groupHistoryByDate]);

  useEffect(() => {
    const saved = localStorage.getItem('medivault_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        parsed.reports = parsed.reports.map(normalizeReport);
        setProfile(parsed);
        if (parsed.reports.length > 0 && !selectedReportId) setSelectedReportId(parsed.reports[0].id);
      } catch(e) {}
    }
  }, []);

  useEffect(() => { localStorage.setItem('medivault_profile', JSON.stringify(profile)); }, [profile]);

  useEffect(() => {
      if (isEditingProfile) setEditProfileForm({ name: profile.name, age: profile.age, gender: profile.gender, bloodType: profile.bloodType });
  }, [isEditingProfile, profile]);

  const handleSaveProfile = () => {
      setProfile(prev => ({ ...prev, name: editProfileForm.name, age: editProfileForm.age, gender: editProfileForm.gender, bloodType: editProfileForm.bloodType }));
      setIsEditingProfile(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    
    setIsAnalyzing(true);
    setUploadError(null);

    try {
      const files: File[] = Array.from(fileList);
      
      const filePromises = files.map(file => new Promise<Attachment>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve({ fileName: file.name, mimeType: file.type, data: (reader.result as string).includes(',') ? (reader.result as string).split(',')[1] : (reader.result as string) });
          reader.onerror = reject;
          reader.readAsDataURL(file);
      }));
      const cleanAttachments = await Promise.all(filePromises);
      
      const newReports: LabReport[] = [];
      const initialName = initialProfile.name;
      let firstNewReportId: string | null = null;

      let currentName = profile.name;
      let currentAge = profile.age;
      let currentGender = profile.gender;

      for (let i = 0; i < cleanAttachments.length; i++) {
          const attachment = cleanAttachments[i];
          setProcessingFile(attachment.fileName);
          setIsGeneratingInsights(false); 
          setIsWaiting(false);

          try {
            // 1. Extract Data (First Pass) - Show this ASAP
            const extraction = await extractLabData([attachment]);
            const newId = Date.now().toString() + Math.random().toString(36).substring(2, 9);
            if (!firstNewReportId) firstNewReportId = newId;

            // Update profile info if default
            if (currentName === initialName && extraction.patientName) {
                currentName = extraction.patientName;
                currentAge = extraction.patientAge ? parseInt(extraction.patientAge) : currentAge;
                currentGender = extraction.patientGender || currentGender;
            }
            
            // Update Profile demographics
            setProfile(current => {
                if (current.name === initialName && extraction.patientName) {
                   return { 
                       ...current, 
                       name: extraction.patientName, 
                       age: extraction.patientAge ? parseInt(extraction.patientAge) : current.age, 
                       gender: extraction.patientGender || current.gender 
                   };
                }
                return current;
            });

            // Create Report with placeholders
            const newReport: LabReport = { 
                id: newId, 
                fileName: attachment.fileName, 
                uploadDate: new Date().toISOString(), 
                reportDate: extraction.reportDate, 
                results: extraction.results, 
                summary: "Generating insights...", 
                aiRecommendations: "Generating recommendations...", 
                attachments: [attachment] 
            };
            
            newReports.push(newReport);

            // Push report to state immediately so charts work
            setProfile(currentProfile => {
                const updated = [newReport, ...currentProfile.reports].sort((a, b) => new Date(b.reportDate).getTime() - new Date(a.reportDate).getTime());
                return { ...currentProfile, reports: updated };
            });

            // 2. Generate Insights (Second Pass) - Update text later
            setIsGeneratingInsights(true);
            const insights = await generateReportInsights(extraction.results);
            
            setProfile(currentProfile => ({ 
                ...currentProfile, 
                reports: currentProfile.reports.map(r => r.id === newId ? { ...r, summary: insights.summary, aiRecommendations: insights.recommendations } : r) 
            }));
            
            if (processingReportId === newId) setProcessingReportId(null);
            setProcessingReportId(newId);

          } catch (err: any) {
             console.error(`Error processing ${attachment.fileName}:`, err);
             setUploadError(prev => (prev ? `${prev}\n` : "") + `Error processing ${attachment.fileName}: ${err.message}`);
          }

          // 3. Guaranteed Pacing for Free Tier (Even if error occurred above)
          // Wait 30s before next file to stay well under ~15 RPM limit.
          if (i < cleanAttachments.length - 1) {
               setIsWaiting(true);
               await new Promise(resolve => setTimeout(resolve, 30000));
               setIsWaiting(false);
          }
      }

      if (newReports.length === 0 && uploadError) {
          // If nothing succeeded, keep analyzing false so error shows
      } else {
          if (firstNewReportId) {
              setSelectedReportId(firstNewReportId);
              setProcessingReportId(firstNewReportId);
          }
          
          setActiveTab('dashboard');
          setDashboardView('report');
          
          // Final holistic summary
          const profileForSummary: PatientProfile = {
              name: currentName,
              age: currentAge,
              gender: currentGender,
              bloodType: profile.bloodType,
              reports: [...newReports, ...profile.reports],
              overallHealthSummary: ""
          };
          setIsUpdatingSummary(true);
          generateHolisticSummary(profileForSummary).then((holistic) => { 
              setProfile(prev => ({ ...prev, overallHealthSummary: holistic })); 
              setIsUpdatingSummary(false); 
          });
      }

    } catch (err: any) { 
        if (!uploadError) {
             setUploadError(err.message || "Failed to process reports."); 
        }
    } finally {
        setIsAnalyzing(false);
        setIsWaiting(false);
    }
  };

  return (
    <>
      {isExportModalOpen && (
        <div className="print-source">
           <PrintableReport profile={profile} consolidatedResults={consolidatedResults} reports={reports} idPrefix="print" />
        </div>
      )}

      {isExportModalOpen && (
        <ExportPreviewModal 
          profile={profile} 
          consolidatedResults={consolidatedResults} 
          reports={reports} 
          onClose={() => setIsExportModalOpen(false)} 
        />
      )}

      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col no-print">
        {viewingReport && <FileViewerModal attachments={normalizeReport(viewingReport).attachments} fileName={viewingReport.fileName} onClose={() => setViewingReport(null)} />}

        <header className="bg-white shadow-sm sticky top-0 z-40 border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
              <div className="bg-medical-600 text-white p-1.5 rounded-lg shadow-md"><ActivityIcon /></div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">MediVault <span className="text-medical-500">AI</span></h1>
            </div>
            <div className="flex items-center gap-6">
                <nav className="flex space-x-2 sm:space-x-6">
                    <button onClick={() => setActiveTab('dashboard')} className={`${activeTab === 'dashboard' ? 'text-medical-600 bg-medical-50' : 'text-slate-500 hover:text-slate-700'} px-4 py-2 rounded-full text-sm font-semibold transition-all`}>Dashboard</button>
                    <button onClick={() => setActiveTab('upload')} className={`${activeTab === 'upload' ? 'text-medical-600 bg-medical-50' : 'text-slate-500 hover:text-slate-700'} px-4 py-2 rounded-full text-sm font-semibold transition-all`}>Upload</button>
                </nav>
                {profile.reports.length > 0 && (
                     <button 
                        onClick={() => setIsExportModalOpen(true)} 
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors shadow-sm bg-slate-800 text-white hover:bg-slate-900"
                     >
                        <PrintIcon /> <span className="hidden sm:inline">Export Report</span>
                     </button>
                )}
            </div>
          </div>
        </header>

        <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'upload' && (
            <div className="max-w-2xl mx-auto mt-10 fade-in">
              <h2 className="text-2xl font-bold text-slate-800 mb-2 text-center">Upload New Lab Report</h2>
              <p className="text-slate-500 text-center mb-8">AI will analyze your PDFs or Images and update your health profile.</p>
              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8">
                <label className={`relative block border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ${isAnalyzing ? 'bg-slate-50 border-slate-300 cursor-wait' : 'border-medical-200 hover:bg-medical-50 hover:border-medical-400 hover:scale-[1.01]'}`}>
                  <input type="file" className="hidden" accept="image/*,application/pdf" multiple onChange={handleFileUpload} disabled={isAnalyzing} />
                  {isAnalyzing ? (
                     <div className="space-y-6 py-4 w-full max-w-md">
                        <div className="relative mx-auto w-20 h-20">
                           <div className="absolute inset-0 rounded-full border-4 border-slate-200"></div>
                           <div className="absolute inset-0 rounded-full border-4 border-medical-500 border-t-transparent animate-spin"></div>
                           <div className="absolute inset-0 flex items-center justify-center"><ActivityIcon /></div>
                        </div>
                        <div className="text-center">
                           <LoadingStatusMessage currentFile={processingFile} isInsights={isGeneratingInsights} waiting={isWaiting} />
                           <p className="text-xs text-slate-400 mt-2 italic">Optimizing for AI speed limits</p>
                        </div>
                     </div>
                  ) : (
                     <><div className="bg-medical-50 text-medical-500 p-4 rounded-full mb-4 shadow-sm group-hover:scale-110 transition-transform"><UploadIcon /></div><h3 className="text-lg font-bold text-slate-800">Drag & drop or click to upload</h3><p className="text-slate-500 text-sm mt-2">Supports multiple files (PDF, JPG, PNG)</p></>
                  )}
                </label>
                {uploadError && <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg text-sm border border-red-100 flex items-center gap-2 whitespace-pre-wrap"><span>⚠️</span>{uploadError}</div>}
              </div>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row items-start md:items-center gap-6 relative group">
                <div className="bg-gradient-to-br from-medical-500 to-medical-700 p-4 rounded-full text-white shadow-md shrink-0"><UserIcon /></div>
                <div className="flex-grow w-full">
                  {isEditingProfile ? (
                     <div className="space-y-4 max-w-3xl">
                         <div className="flex items-center gap-4">
                             <input type="text" value={editProfileForm.name} onChange={(e) => setEditProfileForm(prev => ({...prev, name: e.target.value}))} className="text-2xl font-bold text-slate-900 border-b-2 border-medical-200 focus:border-medical-500 focus:outline-none bg-transparent px-1 w-full md:w-auto" placeholder="Patient Name" />
                             <div className="flex gap-2">
                                  <button onClick={handleSaveProfile} className="flex items-center gap-1 px-3 py-1.5 bg-medical-600 text-white rounded-lg text-xs font-bold hover:bg-medical-700 transition-colors"><SaveIcon /> Save</button>
                                  <button onClick={() => setIsEditingProfile(false)} className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-200 transition-colors">Cancel</button>
                             </div>
                         </div>
                         <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                             <div><label className="text-xs uppercase tracking-wider text-slate-400 font-semibold block mb-1">Age</label><input type="number" value={editProfileForm.age} onChange={(e) => setEditProfileForm(prev => ({...prev, age: parseInt(e.target.value) || 0}))} className="w-full border border-slate-200 rounded px-2 py-1 text-sm focus:border-medical-500 focus:outline-none" /></div>
                             <div><label className="text-xs uppercase tracking-wider text-slate-400 font-semibold block mb-1">Gender</label><select value={editProfileForm.gender} onChange={(e) => setEditProfileForm(prev => ({...prev, gender: e.target.value}))} className="w-full border border-slate-200 rounded px-2 py-1 text-sm focus:border-medical-500 focus:outline-none"><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
                             <div><label className="text-xs uppercase tracking-wider text-slate-400 font-semibold block mb-1">Blood Type</label><input type="text" value={editProfileForm.bloodType} onChange={(e) => setEditProfileForm(prev => ({...prev, bloodType: e.target.value}))} className="w-full border border-slate-200 rounded px-2 py-1 text-sm focus:border-medical-500 focus:outline-none" placeholder="e.g. O+" /></div>
                         </div>
                     </div>
                  ) : (
                      <>
                          <div className="flex items-center gap-3"><h2 className="text-3xl font-bold text-slate-900">{profile.name}</h2><span className="bg-medical-100 text-medical-700 text-xs font-bold px-2 py-1 rounded uppercase">Patient</span></div>
                          <div className="flex flex-wrap gap-4 sm:gap-8 mt-2 text-sm text-slate-600">
                              <div className="flex flex-col"><span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Age / Sex</span><span className="font-medium">{profile.age} Years / {profile.gender}</span></div>
                              <div className="flex flex-col"><span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Blood Type</span><span className="font-medium">{profile.bloodType || 'Unknown'}</span></div>
                              <div className="flex flex-col"><span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Reports</span><span className="font-medium">{profile.reports.length} Files Analyzed</span></div>
                              <div className="flex flex-col"><span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Last Update</span><span className="font-medium">{profile.reports.length > 0 ? new Date(profile.reports[0].reportDate).toLocaleDateString() : 'N/A'}</span></div>
                          </div>
                          <button onClick={() => setIsEditingProfile(true)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-medical-600 hover:bg-medical-50 rounded-full transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100" title="Edit Profile"><PencilIcon /></button>
                      </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-4 space-y-6">
                      <div className="bg-gradient-to-br from-medical-900 to-slate-900 rounded-2xl p-1 shadow-lg text-white relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-24 h-24 bg-medical-500 opacity-20 rounded-full blur-2xl"></div>
                          <div className="bg-transparent p-5 relative z-10">
                              <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-3">
                                  <div className="p-1 bg-medical-500 rounded-lg"><HeartIcon /></div>
                                  <h3 className="font-bold text-lg">Health Summary</h3>
                                  {isUpdatingSummary && <span className="text-xs ml-auto bg-white/10 px-2 py-1 rounded animate-pulse">Updating...</span>}
                              </div>
                              <div className="max-h-[300px] overflow-y-auto custom-scrollbar pr-2"><MarkdownRenderer content={profile.overallHealthSummary} theme="dark" /></div>
                          </div>
                      </div>
                      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-[500px]">
                          <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-2xl flex justify-between items-center">
                              <h3 className="font-bold text-slate-800 flex items-center gap-2"><FileIcon /> Report History</h3>
                              <button onClick={() => setGroupHistoryByDate(!groupHistoryByDate)} className={`p-1.5 rounded text-slate-500 hover:bg-slate-200 transition-colors ${groupHistoryByDate ? 'bg-slate-200 text-medical-700' : ''}`} title="Toggle Group by Month">{groupHistoryByDate ? <LayersIcon /> : <ListIcon />}</button>
                          </div>
                          <div className="overflow-y-auto p-2 space-y-2 flex-1 custom-scrollbar">
                              {reports.length === 0 ? <p className="text-center text-slate-400 text-sm py-8">No reports uploaded yet.</p> : groupHistoryByDate ? Object.entries(groupedReports || ({} as Record<string, LabReport[]>)).map(([month, monthReports]: [string, LabReport[]]) => (
                                  <div key={month} className="mb-3"><h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 mb-1 mt-2">{month}</h4><div className="space-y-1">{(monthReports as LabReport[]).map(report => <ReportHistoryItem key={report.id} report={report} isSelected={selectedReportId === report.id} onSelect={() => { setSelectedReportId(report.id); setDashboardView('report'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} onView={(e) => { e.stopPropagation(); setViewingReport(report); }} />)}</div></div>
                              )) : reports.map((report) => <ReportHistoryItem key={report.id} report={report} isSelected={selectedReportId === report.id} onSelect={() => { setSelectedReportId(report.id); setDashboardView('report'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} onView={(e) => { e.stopPropagation(); setViewingReport(report); }} />)}
                          </div>
                      </div>
                  </div>

                  <div className="lg:col-span-8">
                      <div className="flex space-x-1 bg-slate-200/50 p-1 rounded-xl mb-6">
                          <button onClick={() => setDashboardView('latest')} className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${dashboardView === 'latest' ? 'bg-white text-medical-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Latest Vitals (Consolidated)</button>
                          <button onClick={() => setDashboardView('report')} className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${dashboardView === 'report' ? 'bg-white text-medical-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Selected Report View</button>
                          <button onClick={() => setDashboardView('trends')} className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${dashboardView === 'trends' ? 'bg-white text-medical-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Trends & Charts</button>
                      </div>

                      {dashboardView === 'latest' && (
                          <div className="space-y-6 animate-fade-in">
                              <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-start gap-3">
                                  <div className="bg-blue-100 p-2 rounded-lg text-blue-600 shrink-0"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
                                  <div><h4 className="font-bold text-blue-900 text-sm">Consolidated Health View</h4><p className="text-blue-800 text-sm mt-1">This view aggregates the most recent result for <span className="font-semibold">every test type</span> found in your history. It gives you a complete snapshot of your current health status, even if the latest report was partial.</p></div>
                              </div>
                              {consolidatedResults.length > 0 ? (
                                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                                      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50"><h3 className="font-bold text-slate-800">Most Recent Values</h3><span className="text-xs text-slate-500 font-medium">{consolidatedResults.length} Unique Metrics</span></div>
                                      <div className="p-6">
                                           {(() => {
                                              const categorized = groupResultsByCategory(consolidatedResults.map(c => c.result));
                                              return Object.entries(categorized).map(([category, catResults]: [string, LabTestResult[]]) => (
                                                  <div key={category} className="mb-8 last:mb-0"><h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">{category}</h4><div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">{catResults.map((result, i) => (<div key={i} className="relative"><ResultVisualizer result={result} /><div className="absolute top-2 right-2 text-[9px] text-slate-300 bg-white/80 px-1 rounded backdrop-blur-sm">{new Date(consolidatedResults.find(c => c.result === result)?.reportDate || '').toLocaleDateString()}</div></div>))}</div></div>
                                              ));
                                           })()}
                                      </div>
                                  </div>
                              ) : <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-dashed">No data available. Upload a report.</div>}
                          </div>
                      )}

                      {dashboardView === 'report' && (
                          <div className="space-y-6 animate-fade-in">
                              {selectedReport ? (
                                  <>
                                      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                                          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                                              <div><div className="flex items-center gap-2"><h3 className="font-bold text-slate-800 text-lg">{selectedReport.fileName}</h3>{processingReportId === selectedReport.id && <span className="text-xs px-2 py-0.5 bg-medical-100 text-medical-700 rounded-full animate-pulse">AI Refining Recommendations...</span>}</div><p className="text-xs text-slate-500">Analyzed on {new Date(selectedReport.uploadDate).toLocaleDateString()}{selectedReport.attachments?.length > 1 && ` • ${selectedReport.attachments.length} files`}</p></div>
                                              <button onClick={() => setViewingReport(selectedReport)} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"><EyeIcon /> View Original</button>
                                          </div>
                                          <div className="p-6">
                                              <div className="mb-8 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-xl p-5 relative transition-all duration-500">
                                                  <div className="absolute top-4 right-4 text-emerald-200"><svg className="w-12 h-12 opacity-20" fill="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg></div>
                                                  <h4 className="text-emerald-800 font-bold text-base mb-2 flex items-center gap-2"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>AI Recommendations & Analysis</h4>
                                                  <div className="text-emerald-900/80 text-sm leading-relaxed whitespace-pre-wrap">{selectedReport.aiRecommendations}</div>
                                                  <div className="mt-4 pt-4 border-t border-emerald-200/50"><h5 className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">Report Summary</h5><p className="text-sm text-emerald-900">{selectedReport.summary}</p></div>
                                              </div>
                                              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Detailed Test Results</h4>
                                              <div>{Object.entries(groupResultsByCategory(selectedReport.results)).map(([category, categoryResults]) => (<div key={category} className="mb-8 last:mb-0"><h5 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3 pl-1 border-l-4 border-medical-400">{category}</h5><div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">{categoryResults.map((result, idx) => <ResultVisualizer key={idx} result={result} />)}</div></div>))}</div>
                                          </div>
                                      </div>
                                  </>
                              ) : <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-dashed">Please select a report from the history sidebar.</div>}
                          </div>
                      )}

                      {dashboardView === 'trends' && (
                          <div className="space-y-6 animate-fade-in">
                               {commonTests.length > 0 ? <div className="grid gap-6">{commonTests.map((test) => <TrendChart key={test} reports={reports} testName={test} />)}</div> : <div className="bg-white p-8 rounded-xl border border-dashed border-slate-300 text-center text-slate-500">Not enough data to generate trends. Upload more reports.</div>}
                          </div>
                      )}
                  </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
};

const ReportHistoryItem: React.FC<{ report: LabReport; isSelected: boolean; onSelect: () => void; onView: (e: React.MouseEvent) => void; }> = ({ report, isSelected, onSelect, onView }) => (
    <div className={`p-3 rounded-xl transition-all border group relative ${isSelected ? 'bg-medical-50 border-medical-200 shadow-sm' : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200'}`}>
        <div className="cursor-pointer" onClick={onSelect}>
            <div className="flex justify-between items-start mb-1"><h4 className={`font-semibold text-sm truncate pr-6 ${isSelected ? 'text-medical-700' : 'text-slate-800'}`}>{report.fileName}</h4><span className="text-[10px] text-slate-400 shrink-0">{new Date(report.reportDate).toLocaleDateString()}</span></div>
            <div className="flex items-center gap-2 mt-1">{report.results.some(r => r.status === TestStatus.High || r.status === TestStatus.Low || r.status === TestStatus.Critical) ? <span className="text-[10px] px-1.5 py-0.5 bg-red-100 text-red-600 rounded font-medium">Abnormal</span> : <span className="text-[10px] px-1.5 py-0.5 bg-emerald-100 text-emerald-600 rounded font-medium">Normal</span>}{report.attachments && report.attachments.length > 1 && <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded font-medium flex items-center gap-1"><LayersIcon /> {report.attachments.length}</span>}</div>
        </div>
        <button onClick={onView} className="absolute top-3 right-3 p-1.5 bg-white border border-slate-200 rounded-md text-slate-500 hover:text-medical-600 hover:border-medical-200 hover:shadow-sm opacity-0 group-hover:opacity-100 transition-opacity" title="View Original File"><EyeIcon /></button>
    </div>
);

export default App;