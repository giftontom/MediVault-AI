import React, { useId } from 'react';
import { ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { LabReport } from '../types';

interface Props {
  reports: LabReport[];
  testName: string;
  isPrint?: boolean;
}

const CustomDot = (props: any) => {
  const { cx, cy, payload } = props;
  if (!cx || !cy) return null;
  
  const isAbnormal = (payload.min !== 0 || payload.max !== 0) && 
                     (payload.value < payload.min || payload.value > payload.max);
                     
  return (
    <circle 
      cx={cx} 
      cy={cy} 
      r={props.isPrint ? 3 : 5} 
      stroke="white" 
      strokeWidth={props.isPrint ? 1 : 2} 
      fill={isAbnormal ? "#ef4444" : "#0ea5e9"} 
    />
  );
};

const TrendChart: React.FC<Props> = ({ reports, testName, isPrint = false }) => {
  const gradientId = useId(); // Unique ID for this chart instance's gradient

  // 1. Extract data for this specific test across all reports
  const data = reports
    .map(report => {
      const result = report.results.find(r => r.testName.toLowerCase() === testName.toLowerCase());
      if (!result) return null;
      
      // Skip if value is not a number
      if (typeof result.value !== 'number') return null;

      return {
        date: report.reportDate,
        value: result.value,
        unit: result.unit,
        min: result.minReference,
        max: result.maxReference,
        range: (result.minReference || result.maxReference) ? [result.minReference, result.maxReference] : null
      };
    })
    .filter(Boolean)
    .sort((a, b) => new Date(a!.date).getTime() - new Date(b!.date).getTime());

  if (data.length < 2) {
    if (isPrint) return null; // Hide empty charts in print mode
    
    return (
      <div className="h-64 w-full bg-slate-50 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 text-sm p-4 group hover:bg-slate-100 transition-colors">
         <div className="mb-2 bg-white p-2 rounded-full shadow-sm group-hover:scale-110 transition-transform">
            <svg className="w-5 h-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>
         </div>
         <span className="font-medium">Not enough history</span>
         <span className="text-xs mt-1 opacity-70">Need at least 2 reports to show trends</span>
      </div>
    );
  }

  // Define chart content separately so we can reuse it in both containers
  const chartContent = (
    <>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
            <stop offset="95%" stopColor="#10b981" stopOpacity={0.05}/>
          </linearGradient>
        </defs>
        
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        
        <XAxis 
          dataKey="date" 
          tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 500}} 
          axisLine={false}
          tickLine={false}
          tickMargin={10}
          tickFormatter={(value) => new Date(value).toLocaleDateString(undefined, {month: 'short', year: '2-digit'})}
        />
        
        <YAxis 
          tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 500}} 
          axisLine={false}
          tickLine={false}
          domain={['auto', 'auto']}
          width={40}
        />
        
        {!isPrint && (
          <Tooltip 
            contentStyle={{ 
              borderRadius: '12px', 
              border: 'none', 
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
              padding: '12px',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(4px)'
            }}
            cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
            labelStyle={{ color: '#64748b', fontSize: '11px', marginBottom: '8px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}
            formatter={(value: any, name: string, props: any) => {
              if (name === 'range') return [props.payload.range ? `${props.payload.range[0]} - ${props.payload.range[1]}` : 'N/A', 'Normal Range'];
              return [`${value} ${data[0]?.unit || ''}`, 'Result'];
            }}
          />
        )}
        
        {/* Dynamic Normal Range Band */}
        <Area
            type="monotone"
            dataKey="range"
            stroke="none"
            fill={`url(#${gradientId})`}
            connectNulls
            isAnimationActive={!isPrint}
        />

        {/* Actual Value Line */}
        <Line 
          type="monotone" 
          dataKey="value" 
          stroke="#0ea5e9" 
          strokeWidth={isPrint ? 2 : 3} 
          dot={<CustomDot isPrint={isPrint} />}
          activeDot={!isPrint ? { r: 7, strokeWidth: 0, fill: '#0284c7' } : undefined}
          connectNulls
          isAnimationActive={!isPrint}
        />
    </>
  );

  return (
    <div className={`${isPrint ? 'h-64 border border-slate-200' : 'h-80 border border-slate-100 shadow-sm hover:shadow-md'} w-full bg-white rounded-xl p-5 transition-shadow`}>
      <div className="flex justify-between items-start mb-6">
        <div>
            <h3 className={`${isPrint ? 'text-base' : 'text-lg'} font-bold text-slate-800 flex items-center gap-2`}>
            {testName}
            </h3>
            {!isPrint && <p className="text-xs text-slate-400 font-medium mt-1">Historical Trend Analysis</p>}
        </div>
        <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Range
            </span>
            <span className="text-xs text-slate-500 font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded-lg">
            {data.length} Records
            </span>
        </div>
      </div>
      
      <div className={`${isPrint ? 'h-48' : 'h-60'} w-full -ml-4`}>
        {isPrint ? (
          // CRITICAL FIX: Use fixed dimensions for printing. 
          // Recharts ResponsiveContainer does not work inside elements initially hidden with display:none.
          <ComposedChart width={650} height={200} data={data as any[]} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
             {chartContent}
          </ComposedChart>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data as any[]} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              {chartContent}
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default TrendChart;