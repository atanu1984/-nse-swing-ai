import React, { useEffect, useState } from 'react';
import { AlertOctagon, RefreshCw, FileWarning } from 'lucide-react';
import { fetchRejections } from '../services/api';

export const RejectionsPage: React.FC = () => {
  const [rejections, setRejections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await fetchRejections();
        setRejections(data);
      } catch (err) {
        console.error('Error fetching rejections:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <AlertOctagon className="h-6 w-6 text-red-400" />
          Explain Rejections & Disqualifications
        </h1>
        <p className="text-xs text-gray-400">
          Transparency in action: Review why specific stocks were rejected by the multi-layer pipeline to avoid weak setups.
        </p>
      </div>

      {rejections.length === 0 ? (
        <div className="glass-card p-12 text-center text-gray-400">
          No rejected stocks logged in current scan.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rejections.map((item) => (
            <div key={item.id} className="glass-card p-5 border border-red-500/20 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">{item.symbol.replace('.NS', '')}</h3>
                  <p className="text-xs text-gray-400">{item.company_name}</p>
                </div>
                <span className="rounded-lg bg-red-500/20 px-2 py-1 text-xs font-bold text-red-300 border border-red-500/30">
                  Score: {item.overall_score}
                </span>
              </div>

              <div className="rounded-xl bg-red-950/20 p-3.5 border border-red-500/20 text-xs text-red-300 space-y-1">
                <span className="font-bold flex items-center gap-1">
                  <FileWarning className="h-3.5 w-3.5 text-red-400" />
                  Primary Disqualification Reason:
                </span>
                <p className="text-gray-300 text-[11px] font-medium leading-relaxed">
                  {item.primary_rejection_reason}
                </p>
              </div>

              {item.detailed_reasons?.fundamental_findings && (
                <ul className="space-y-1 text-[11px] text-gray-400">
                  {item.detailed_reasons.fundamental_findings.slice(0, 2).map((f: string, i: number) => (
                    <li key={i} className="flex items-start gap-1">
                      <span className="text-red-400">•</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
