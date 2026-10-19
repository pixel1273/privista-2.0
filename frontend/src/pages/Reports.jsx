import { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  CheckCircle2, 
  Calendar, 
  Award
} from 'lucide-react';
import { api, mockReports } from '../services/api';

function buildReportPayload(rep) {
  return {
    title: rep.title,
    framework: rep.framework,
    score: rep.score,
    date: rep.generatedDate,
    organization: 'Acme Global Data Fiduciary',
    auditor: 'PriVista Automated Privacy Engine v2.4',
    status: rep.status,
    summary: rep.summary,
    evidenceRegistry: {
      totalSources: 28,
      discoveredPII: 342,
      metadataMatched: 314,
      unresolvedGaps: 28
    }
  };
}

export default function Reports() {
  const [reports, setReports] = useState(mockReports);
  const [certDownloaded, setCertDownloaded] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getReports();
        setReports(data || mockReports);
      } catch (err) {
        console.warn('Backend unavailable, using mock reports:', err);
      }
    }
    load();
  }, []);
   
    const handleCertificateDownload = async () => {
    try {
      await api.downloadReport('certificate', 'json', {
        title: 'Data Fiduciary Compliance Certificate (2026 Edition)',
        organization: 'Acme Global Data Fiduciary',
        framework: 'DPDP Act 2023 / GDPR Art. 30',
        status: 'Verified',
        issuedDate: new Date().toISOString().slice(0, 10),
      });
      setCertDownloaded(true);
      setTimeout(() => setCertDownloaded(false), 3000);
    } catch (err) {
      alert('Certificate download failed: ' + (err.response?.data?.detail ?? err.message));
    }
  };
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Audit & Compliance Reports</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Statutory Documentation
            </span>
          </div>
          <p className="text-slate-500 text-sm mt-0.5">
            Export verifiable audit manifests for data protection authorities and enterprise compliance reviews.
          </p>
        </div>
      </div>

      {/* Featured Compliance Certificate Card (White, Blue, Grey) */}
      <div className="bg-white rounded-2xl border border-slate-200 card-shadow p-6 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-blue-500/30">
            <Award size={32} />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Official Readiness Attestation</span>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Verified
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Data Fiduciary Compliance Certificate (2026 Edition)
            </h2>
            <p className="text-xs text-slate-500 max-w-xl">
              Certifies that 28 connected database clusters and object storage buckets comply with the India Digital Personal Data Protection Act (DPDP Act 2023) and EU GDPR Article 30 requirements.
            </p>
          </div>
        </div>

        <button
          onClick= {
           handleCertificateDownload
          }
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow transition-all flex items-center gap-2 shrink-0 cursor-pointer"
        >
          {certDownloaded ? (
            <>
              <CheckCircle2 size={16} />
              <span>Certificate Exported!</span>
            </>
          ) : (
            <>
              <Download size={16} />
              <span>Download Executive Certificate</span>
            </>
          )}
        </button>
      </div>

      {/* Reports List Grid */}
      <div className="space-y-4">
        {reports.map((rep) => (
          <div 
            key={rep.id}
            className="bg-white rounded-xl border border-slate-200 card-shadow p-5 hover:border-blue-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700 shrink-0 mt-0.5">
                <FileText size={20} />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-sm">{rep.title}</h3>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                    {rep.framework}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{rep.summary}</p>
                <div className="flex items-center gap-3 text-[11px] text-slate-400 font-medium pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    Generated: {rep.generatedDate}
                  </span>
                  <span>•</span>
                  <span>Score: <strong className="text-slate-800">{rep.score}</strong></span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
                            <button
                onClick={() =>
                  api.downloadReport(rep.id, 'json', buildReportPayload(rep))
                    .catch(err => alert('Export failed: ' + err.message))
                }
                className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download size={14} />
                <span>Export Audit JSON</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
