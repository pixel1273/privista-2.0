import { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  CheckCircle2, 
  Calendar, 
  Award,
  FileSpreadsheet,
  FileCode,
  Loader2
} from 'lucide-react';
import { api, mockReports, mockInventory, mockEvidenceGaps } from '../services/api';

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
  const [downloadingId, setDownloadingId] = useState(null);
  const [successId, setSuccessId] = useState(null);
  const [csvDownloaded, setCsvDownloaded] = useState(false);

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

  const handleDownload = async (id, format, payload = null) => {
    const actionKey = `${id}_${format}`;
    setDownloadingId(actionKey);
    try {
      await api.downloadReport(id, format, payload);
      setSuccessId(actionKey);
      setTimeout(() => {
        setSuccessId((prev) => (prev === actionKey ? null : prev));
      }, 3000);
    } catch (err) {
      console.error(`Download failed for ${id} (${format}):`, err);
      alert(`Report download failed: ${err.response?.data?.detail ?? err.message}`);
    } finally {
      setDownloadingId(null);
    }
  };

  const exportTechnicalCSV = async () => {
    try {
      setDownloadingId('csv');
      const [inventoryData, gapsData] = await Promise.all([
        api.getInventory().catch(() => mockInventory),
        api.getEvidenceGaps().catch(() => mockEvidenceGaps),
      ]);

      const inventory = inventoryData?.length ? inventoryData : mockInventory;
      const gaps = gapsData?.length ? gapsData : mockEvidenceGaps;

      const escapeCell = (val) => {
        if (val === null || val === undefined) return '""';
        const str = Array.isArray(val) ? val.join(', ') : String(val);
        return `"${str.replace(/"/g, '""')}"`;
      };

      const lines = [];

      // ── SECTION 1: Evidence Inventory ──────────────────────────────────────────
      lines.push('=== EVIDENCE INVENTORY ===');
      lines.push(['Field', 'Class', 'Source', 'Purpose', 'Retention', 'Status'].map(escapeCell).join(','));
      inventory.forEach((item) => {
        lines.push([
          item.field ?? '',
          item.class ?? '',
          item.source ?? '',
          item.purpose ?? 'Unspecified',
          item.retention ?? 'Undefined',
          item.status ?? 'Evidence Gap',
        ].map(escapeCell).join(','));
      });

      lines.push(''); // Blank row separator

      // ── SECTION 2: Evidence Gaps ──────────────────────────────────────────────
      lines.push('=== EVIDENCE GAPS ===');
      lines.push(['Field', 'Source', 'Severity', 'Missing Attributes', 'Recommendation'].map(escapeCell).join(','));
      gaps.forEach((gap) => {
        const missing = Array.isArray(gap.missingAttributes) && gap.missingAttributes.length > 0
          ? gap.missingAttributes.join(', ')
          : (gap.gapReason ?? 'Unspecified Metadata');

        lines.push([
          gap.field ?? '',
          gap.source ?? '',
          gap.severity ?? 'High',
          missing,
          gap.recommendation ?? 'Assign missing metadata.',
        ].map(escapeCell).join(','));
      });

      const csvString = lines.join('\r\n');
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `privista_technical_evidence_manifest_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setCsvDownloaded(true);
      setTimeout(() => setCsvDownloaded(false), 3000);
    } catch (err) {
      console.error('CSV export failed:', err);
      alert('CSV export failed: ' + (err.message ?? 'Unknown error'));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Technical Evidence Reports</h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Audit-Ready Artifacts
            </span>
          </div>
          <p className="text-slate-500 text-sm mt-0.5">
            Export structured technical evidence inventories and missing-metadata gap reports in PDF and JSON formats.
          </p>
        </div>
      </div>

      {/* Featured Technical Evidence Manifest Card */}
      <div className="bg-white rounded-2xl border border-slate-200 card-shadow p-6 flex flex-col lg:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-blue-500/30">
            <Award size={32} />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Technical Evidence Manifest</span>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Ready for Human Review
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Privacy Evidence Inventory &amp; Gap Register Manifest
            </h2>
            <p className="text-xs text-slate-500 max-w-xl">
              Consolidated technical evidence documenting discovered personal data fields, purpose/retention metadata coverage, and identified evidence gaps without automated legal compliance determination.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full lg:w-auto justify-end">
          {/* CSV Download */}
          <button
            onClick={exportTechnicalCSV}
            disabled={downloadingId !== null}
            className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl text-xs font-bold shadow-xs hover:shadow transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            title="Download Raw Evidence in CSV Format"
          >
            {csvDownloaded ? (
              <>
                <CheckCircle2 size={16} className="text-emerald-600" />
                <span>CSV Saved</span>
              </>
            ) : downloadingId === 'csv' ? (
              <>
                <Loader2 size={16} className="animate-spin text-slate-600" />
                <span>Exporting…</span>
              </>
            ) : (
              <>
                <FileSpreadsheet size={16} className="text-emerald-600" />
                <span>Download CSV</span>
              </>
            )}
          </button>

          {/* JSON Download */}
          <button
            onClick={() => handleDownload('evidence_manifest', 'json', {
              title: 'Personal Data Technical Evidence & Gap Manifest',
              organization: 'Enterprise Data Environment',
              category: 'Technical Privacy Evidence Inventory (PS-019)',
              status: 'Evidence Compiled for Human Review',
              disclaimer: 'Technical discovery evidence only. Does not constitute automated legal compliance determination or lawful basis inference.',
              issuedDate: new Date().toISOString().slice(0, 10),
            })}
            disabled={downloadingId !== null}
            className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            title="Download Structured Machine-Readable JSON Manifest"
          >
            {successId === 'evidence_manifest_json' ? (
              <>
                <CheckCircle2 size={16} className="text-emerald-400" />
                <span>JSON Exported!</span>
              </>
            ) : downloadingId === 'evidence_manifest_json' ? (
              <>
                <Loader2 size={16} className="animate-spin text-slate-300" />
                <span>Generating JSON…</span>
              </>
            ) : (
              <>
                <FileCode size={16} className="text-amber-400" />
                <span>Download JSON</span>
              </>
            )}
          </button>

          {/* PDF Download */}
          <button
            onClick={() => handleDownload('evidence_manifest', 'pdf', {
              title: 'Personal Data Technical Evidence & Gap Manifest',
              organization: 'Enterprise Data Environment',
              category: 'Technical Privacy Evidence Inventory (PS-019)',
              status: 'Evidence Compiled for Human Review',
              disclaimer: 'Technical discovery evidence only. Does not constitute automated legal compliance determination or lawful basis inference.',
              issuedDate: new Date().toISOString().slice(0, 10),
            })}
            disabled={downloadingId !== null}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            title="Download Formal Audit-Ready PDF Evidence Report"
          >
            {successId === 'evidence_manifest_pdf' ? (
              <>
                <CheckCircle2 size={16} className="text-white" />
                <span>PDF Exported!</span>
              </>
            ) : downloadingId === 'evidence_manifest_pdf' ? (
              <>
                <Loader2 size={16} className="animate-spin text-white" />
                <span>Building PDF…</span>
              </>
            ) : (
              <>
                <Download size={16} />
                <span>Download PDF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Reports List Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Available Evidence &amp; Compliance Audit Reports
          </h2>
          <span className="text-xs text-slate-400 font-medium">{reports.length} Reports Available</span>
        </div>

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
              {/* PDF button */}
              <button
                onClick={() => handleDownload(rep.id, 'pdf', buildReportPayload(rep))}
                disabled={downloadingId !== null}
                className="px-3 py-1.5 border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 text-slate-700 hover:text-blue-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                title="Download formatted PDF report"
              >
                {successId === `${rep.id}_pdf` ? (
                  <>
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    <span>PDF Ready</span>
                  </>
                ) : downloadingId === `${rep.id}_pdf` ? (
                  <>
                    <Loader2 size={14} className="animate-spin text-blue-600" />
                    <span>PDF…</span>
                  </>
                ) : (
                  <>
                    <Download size={14} />
                    <span>PDF</span>
                  </>
                )}
              </button>

              {/* JSON button */}
              <button
                onClick={() => handleDownload(rep.id, 'json', buildReportPayload(rep))}
                disabled={downloadingId !== null}
                className="px-3 py-1.5 border border-slate-200 hover:border-slate-400 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                title="Download raw JSON data"
              >
                {successId === `${rep.id}_json` ? (
                  <>
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    <span>JSON Ready</span>
                  </>
                ) : downloadingId === `${rep.id}_json` ? (
                  <>
                    <Loader2 size={14} className="animate-spin text-slate-600" />
                    <span>JSON…</span>
                  </>
                ) : (
                  <>
                    <FileCode size={14} />
                    <span>JSON</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
