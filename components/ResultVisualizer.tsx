import React from 'react';
import { LabTestResult, TestStatus } from '../types';

interface Props {
  result: LabTestResult;
  isPrint?: boolean;
}

const ResultVisualizer: React.FC<Props> = ({ result, isPrint = false }) => {
  const { value, minReference, maxReference, status, unit } = result;
  
  const isNumeric = typeof value === 'number';
  
  // Status styling
  const getStatusColor = (s: TestStatus) => {
    switch (s) {
      case TestStatus.Low: return '#f59e0b'; // Amber
      case TestStatus.High: return '#ef4444'; // Red
      case TestStatus.Normal: return '#10b981'; // Emerald
      case TestStatus.Critical: return '#7f1d1d'; // Dark Red
      default: return '#64748b'; // Slate
    }
  };
  
  const statusColor = getStatusColor(status);

  // Calculations for the SVG Gauge
  let hasRange = false;
  let minRange = 0;
  let maxRange = 100;
  let valPosition = 50;
  let minPos = 0;
  let maxPos = 0;

  if (isNumeric && (minReference !== 0 || maxReference !== 0)) {
    hasRange = true;
    const val = value as number;
    const diff = maxReference - minReference;
    const buffer = diff > 0 ? diff * 0.6 : (val * 0.5) || 10;
    
    minRange = Math.max(0, minReference - buffer);
    maxRange = maxReference + buffer;
    const totalSpan = maxRange - minRange;

    if (totalSpan > 0) {
        valPosition = ((val - minRange) / totalSpan) * 100;
        minPos = ((minReference - minRange) / totalSpan) * 100;
        maxPos = ((maxReference - minRange) / totalSpan) * 100;
        valPosition = Math.max(2, Math.min(98, valPosition));
    }
  }

  // Card Styles
  const containerClasses = isPrint 
    ? "bg-white rounded-lg border border-slate-300 p-3 h-full flex flex-col justify-between break-inside-avoid"
    : "bg-white rounded-xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-all duration-200 h-full flex flex-col justify-between";

  return (
    <div className={containerClasses}>
      <div className="flex justify-between items-start mb-3">
        <div className="pr-2">
          <h4 className={`font-bold text-slate-800 leading-tight ${isPrint ? 'text-xs' : 'text-sm'}`}>{result.testName}</h4>
        </div>
        <div className="text-right shrink-0">
           <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider`} 
                 style={{ backgroundColor: isPrint ? 'transparent' : `${statusColor}15`, color: statusColor, border: isPrint ? `1px solid ${statusColor}` : 'none' }}>
            {status}
          </span>
        </div>
      </div>

      <div className="flex items-baseline gap-1 mb-3">
         <span className={`${isPrint ? 'text-lg' : 'text-2xl'} font-bold text-slate-900 tracking-tight`} style={{ color: status === TestStatus.Normal ? undefined : statusColor }}>
           {value}
         </span>
         <span className="text-xs text-slate-500 font-medium">{unit}</span>
      </div>

      {hasRange ? (
        <div className="relative mt-auto select-none pt-2">
          {/* SVG Gauge */}
          <svg width="100%" height="24" className="overflow-visible">
            {/* Background Track */}
            <rect x="0" y="10" width="100%" height="4" rx="2" fill="#f1f5f9" />
            
            {/* Normal Range Zone */}
            <rect 
                x={`${minPos}%`} 
                y="10" 
                width={`${Math.max(0, maxPos - minPos)}%`} 
                height="4" 
                rx="2"
                fill="#10b981" 
                opacity="0.4" 
            />
            
            {/* Ticks */}
            <rect x={`${minPos}%`} y="7" width="1" height="10" fill="#cbd5e1" />
            <rect x={`${maxPos}%`} y="7" width="1" height="10" fill="#cbd5e1" />

            {/* User Value Marker */}
            <g transform={`translate(${valPosition} 0)`}>
                 <polygon points="-3,0 3,0 0,6" fill={statusColor} transform="translate(0, 2)" />
                 <rect x="-1" y="6" width="2" height="12" rx="1" fill={statusColor} />
            </g>
          </svg>
          
          {/* Labels */}
          <div className="flex justify-between mt-1 text-[9px] text-slate-400 font-medium font-mono">
             <span>{minRange.toFixed(0)}</span>
             <span className="text-emerald-600/70">
                 {minReference} - {maxReference}
             </span>
             <span>{maxRange.toFixed(0)}</span>
          </div>
        </div>
      ) : (
         <div className="mt-auto pt-3 border-t border-slate-50">
             <p className="text-xs text-slate-400 italic text-center">
                {isNumeric ? "No reference range" : "Qualitative Result"}
             </p>
         </div>
      )}
    </div>
  );
};

export default ResultVisualizer;