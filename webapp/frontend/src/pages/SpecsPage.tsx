import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Activity,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  Download,
  FileText,
  Grid3X3,
  Hash,
  Hexagon,
  Layers,
  Palette,
  RotateCcw,
  Server,
  Sparkles,
  type LucideIcon
} from 'lucide-react';
import { exportPDF, getSystemHealth } from '../services/api';
import { useSyllabus } from '../context/SyllabusContext';
import { PDFOptions, SystemHealth } from '../types';
import {
  DEFAULT_PDF_OPTIONS,
  PDF_ACCENTS,
  loadPDFOptions,
  savePDFOptions
} from '../lib/pdfOptions';
import BlueprintDiagram from '../components/BlueprintDiagram';
import './SpecsPage.css';

type ToggleKey = keyof Omit<PDFOptions, 'accent'>;

interface OptionDefinition {
  key: ToggleKey;
  title: string;
  description: string;
  icon: LucideIcon;
}

const OPTION_DEFINITIONS: OptionDefinition[] = [
  {
    key: 'cover_page',
    title: 'Cover page',
    description: 'Branded title page with course identity and report date.',
    icon: FileText
  },
  {
    key: 'summary_dashboard',
    title: 'Executive summary',
    description: 'At-a-glance score cards for quality, NEP, and accreditation.',
    icon: Sparkles
  },
  {
    key: 'bloom_chart',
    title: "Bloom's chart",
    description: 'Visual distribution of cognitive levels across outcomes.',
    icon: BarChart3
  },
  {
    key: 'co_po_mapping',
    title: 'CO–PO matrix',
    description: 'Full outcome-to-program mapping grid with attainment levels.',
    icon: Grid3X3
  },
  {
    key: 'references',
    title: 'References',
    description: 'Textbooks, reference books, and online resources.',
    icon: BookOpen
  },
  {
    key: 'page_numbers',
    title: 'Page numbers',
    description: 'Polished “Page X of Y” footer on every page.',
    icon: Hash
  }
];

const SpecsPage = () => {
  const [healthData, setHealthData] = useState<SystemHealth>({
    status: 'checking...',
    latency: 0,
    service: 'Connecting...'
  });
  const [pdfOptions, setPdfOptions] = useState<PDFOptions>(() => loadPDFOptions());
  const [isExporting, setIsExporting] = useState(false);
  const { currentSyllabus, analysisResult, optimizedSyllabus } = useSyllabus();

  useEffect(() => {
    let active = true;
    const checkHealth = async () => {
      const data = await getSystemHealth();
      if (active) setHealthData(data);
    };
    checkHealth();

    // Poll every 10 seconds for real-time heartbeat effect
    const interval = setInterval(checkHealth, 10000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    savePDFOptions(pdfOptions);
  }, [pdfOptions]);

  const isOnline = healthData.status === 'healthy';
  const chromaOnline = healthData.chromadb === 'connected';
  const llmActive = healthData.llm && healthData.llm.includes('active');
  const llmProviders = (healthData.llm?.split('/')[0] ?? '')
    .split(',')
    .map((provider) => provider.trim())
    .filter(Boolean);
  const llmLabel = llmProviders.length
    ? llmProviders
        .map((provider) => provider.charAt(0).toUpperCase() + provider.slice(1))
        .join(' · ')
    : 'Unknown';

  const exportSource = currentSyllabus ?? optimizedSyllabus;
  const accent = PDF_ACCENTS[pdfOptions.accent];
  const enabledSections = useMemo(
    () => OPTION_DEFINITIONS.filter(option => pdfOptions[option.key]).length,
    [pdfOptions]
  );

  const toggleOption = (key: ToggleKey) => {
    setPdfOptions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const resetOptions = () => {
    setPdfOptions({ ...DEFAULT_PDF_OPTIONS });
    toast.success('PDF options reset to defaults.');
  };

  const handleExportPDF = async () => {
    if (!exportSource) return;
    const toastId = toast.loading('Building your PDF report...');
    setIsExporting(true);
    try {
      const blob = await exportPDF(exportSource, analysisResult, pdfOptions);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${exportSource.course_code || 'syllabus'}_report.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('PDF report downloaded.', { id: toastId });
    } catch {
      toast.error('Could not generate the PDF. Check the backend logs.', { id: toastId });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="page-container animate-fade-in pdf-specs-page" style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <h1>Architecture &amp; Specs</h1>
        <p>Live system telemetry, pipeline architecture, and report export controls.</p>
      </div>

      {/* KPI Dashboard */}
      <div className="kpi-grid mb-4">
        <div className="kpi-card glass-card">
          <div className="kpi-icon"><Server size={24} className="text-secondary" /></div>
          <div className="kpi-content">
            <span className="kpi-label">API Gateway</span>
            <div className={`status-indicator ${isOnline ? 'online' : 'offline'}`}>
              <span className="dot" /> {isOnline ? 'Connected' : 'Offline'}
            </div>
          </div>
        </div>

        <div className="kpi-card glass-card">
          <div className="kpi-icon"><Activity size={24} className={isOnline ? 'text-emerald' : 'text-amber'} /></div>
          <div className="kpi-content">
            <span className="kpi-label">Gateway Latency</span>
            <div className="kpi-value">
              {healthData.latency ? `${healthData.latency} ms` : '--'}
            </div>
          </div>
        </div>

        <div className="kpi-card glass-card">
          <div className="kpi-icon"><Database size={24} className={chromaOnline ? 'text-indigo' : 'text-amber'} /></div>
          <div className="kpi-content">
            <span className="kpi-label">Vector Store (ChromaDB)</span>
            <div className={`status-indicator ${chromaOnline ? 'online' : 'offline'}`}>
              <span className="dot" /> {chromaOnline ? `Active (${healthData.chromadb_documents ?? 0} docs)` : 'Unreachable'}
            </div>
          </div>
        </div>

        <div className="kpi-card glass-card">
          <div className="kpi-icon"><Cpu size={24} className={llmActive ? 'text-amber' : 'text-secondary'} /></div>
          <div className="kpi-content">
            <span className="kpi-label">AI Engine</span>
            <div className={`status-indicator ${llmActive ? 'online' : 'offline'}`}>
              <span className="dot" /> {llmActive ? llmLabel : 'No models configured'}
            </div>
          </div>
        </div>
      </div>

      {/* PDF Report Studio */}
      <section className="pdf-studio glass-card mt-4" aria-labelledby="pdf-studio-title">
        <div className="pdf-studio-header">
          <div className="pdf-studio-title">
            <div className="pdf-studio-icon">
              <FileText size={22} />
            </div>
            <div>
              <h2 id="pdf-studio-title">PDF Report Studio</h2>
              <p>Choose exactly what your exported report contains. Settings apply to every PDF you download.</p>
            </div>
          </div>
          <span className="pdf-studio-badge">
            <CheckCircle2 size={14} /> {enabledSections}/{OPTION_DEFINITIONS.length} sections
          </span>
        </div>

        <div className="pdf-studio-grid">
          <div className="pdf-controls">
            <div className="pdf-controls-heading">
              <span className="pdf-controls-label">Report sections</span>
              <span className="pdf-controls-hint">Toggle to include or omit</span>
            </div>

            <div className="pdf-option-list">
              {OPTION_DEFINITIONS.map(option => {
                const Icon = option.icon;
                const enabled = pdfOptions[option.key];
                return (
                  <button
                    key={option.key}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    className={`pdf-option ${enabled ? 'is-on' : ''}`}
                    onClick={() => toggleOption(option.key)}
                  >
                    <span className="pdf-option-icon"><Icon size={18} /></span>
                    <span className="pdf-option-copy">
                      <span className="pdf-option-title">{option.title}</span>
                      <span className="pdf-option-desc">{option.description}</span>
                    </span>
                    <span className="pdf-switch" aria-hidden="true">
                      <span className="pdf-switch-knob" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pdf-accent-block">
              <div className="pdf-controls-heading">
                <span className="pdf-controls-label"><Palette size={14} /> Accent colour</span>
                <span className="pdf-controls-hint">{accent.label}</span>
              </div>
              <div className="pdf-accent-row" role="radiogroup" aria-label="PDF accent colour">
                {(Object.keys(PDF_ACCENTS) as Array<keyof typeof PDF_ACCENTS>).map(key => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={pdfOptions.accent === key}
                    aria-label={PDF_ACCENTS[key].label}
                    title={PDF_ACCENTS[key].label}
                    className={`pdf-accent-swatch ${pdfOptions.accent === key ? 'is-active' : ''}`}
                    style={{ backgroundColor: PDF_ACCENTS[key].hex }}
                    onClick={() => setPdfOptions(prev => ({ ...prev, accent: key }))}
                  >
                    {pdfOptions.accent === key && <CheckCircle2 size={14} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="pdf-actions">
              <button
                type="button"
                className="btn-primary pdf-export-btn"
                onClick={handleExportPDF}
                disabled={!exportSource || isExporting}
              >
                {isExporting ? <span className="pdf-spinner" aria-hidden="true" /> : <Download size={17} />}
                {isExporting ? 'Building PDF…' : 'Export PDF'}
              </button>
              <button type="button" className="btn-secondary pdf-reset-btn" onClick={resetOptions}>
                <RotateCcw size={15} /> Reset
              </button>
            </div>

            <div className={`pdf-source ${exportSource ? 'has-source' : ''}`}>
              {exportSource ? (
                <>
                  <Layers size={15} />
                  <span>
                    Using <strong>{exportSource.course_code || 'current course'}</strong> — {exportSource.course_title}
                  </span>
                </>
              ) : (
                <>
                  <Layers size={15} />
                  <span>
                    No syllabus loaded yet. <Link to="/generate">Generate one</Link> or <Link to="/analyze">analyze a file</Link> to export it.
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="pdf-preview-panel" aria-label="Live PDF layout preview">
            <div className="pdf-preview-stage">
              <div
                className="pdf-sheet"
                style={{ '--pdf-accent': accent.hex } as React.CSSProperties}
              >
                {pdfOptions.cover_page ? (
                  <div className="pdf-sheet-cover">
                    <span className="pdf-sheet-accent" />
                    <span className="pdf-sheet-kicker">SCDO · COURSE REPORT</span>
                    <span className="pdf-sheet-university">
                      {exportSource?.university_name || 'Your University'}
                    </span>
                    <span className="pdf-sheet-title">
                      {exportSource?.course_title || 'Course Syllabus'}
                    </span>
                    <span className="pdf-sheet-subtitle">
                      {exportSource?.course_code || 'COURSE CODE'} · Semester {exportSource?.semester || 'I'} · {exportSource?.credits || '3-0-0'} credits
                    </span>
                    <span className="pdf-sheet-rule" />
                    <span className="pdf-sheet-date">Generated December 2026</span>
                    <span className="pdf-sheet-brand">Prepared with SCDO</span>
                  </div>
                ) : (
                  <div className="pdf-sheet-inner-head">
                    <span className="pdf-sheet-kicker">SCDO · COURSE REPORT</span>
                    <span className="pdf-sheet-title-sm">
                      {exportSource?.course_title || 'Course Syllabus'}
                    </span>
                  </div>
                )}

                {pdfOptions.summary_dashboard && (
                  <div className="pdf-sheet-block">
                    <span className="pdf-sheet-section-title">Executive summary</span>
                    <div className="pdf-sheet-metrics">
                      <span className="pdf-sheet-metric"><b>86</b>Quality</span>
                      <span className="pdf-sheet-metric"><b>92%</b>NEP</span>
                      <span className="pdf-sheet-metric"><b>A</b>NBA</span>
                    </div>
                  </div>
                )}

                {pdfOptions.bloom_chart && (
                  <div className="pdf-sheet-block">
                    <span className="pdf-sheet-section-title">Bloom&apos;s distribution</span>
                    <div className="pdf-sheet-bars" aria-hidden="true">
                      {[42, 68, 54, 80, 36, 58].map((height, index) => (
                        <span key={index} style={{ height: `${height}%` }} />
                      ))}
                    </div>
                  </div>
                )}

                {pdfOptions.co_po_mapping && (
                  <div className="pdf-sheet-block">
                    <span className="pdf-sheet-section-title">CO–PO matrix</span>
                    <div className="pdf-sheet-matrix" aria-hidden="true">
                      {Array.from({ length: 24 }).map((_, index) => (
                        <span key={index} className={`pdf-cell lvl-${(index * 7) % 3}`} />
                      ))}
                    </div>
                  </div>
                )}

                {pdfOptions.references && (
                  <div className="pdf-sheet-block">
                    <span className="pdf-sheet-section-title">References</span>
                    <span className="pdf-sheet-line" />
                    <span className="pdf-sheet-line short" />
                  </div>
                )}

                {pdfOptions.page_numbers && (
                  <span className="pdf-sheet-page">Page 1 of 8</span>
                )}
              </div>
            </div>
            <p className="pdf-preview-caption">Live A4 preview · updates as you toggle sections</p>
          </div>
        </div>
      </section>

      {/* Interactive Flow */}
      <div className="mt-4">
        <BlueprintDiagram />
      </div>

      {/* Tech Stack Specs */}
      <div className="specs-grid mt-4">
        <div className="glass-card tech-spec-card p-6">
          <div className="spec-card-header">
            <div className="icon-wrapper bg-indigo-light">
              <Hexagon size={20} />
            </div>
            <h3>Frontend Engine</h3>
          </div>

          <div className="spec-stats-grid">
            <div className="stat-item">
              <span className="stat-label">Framework</span>
              <span className="stat-value">React 19 + Vite 8</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Design System</span>
              <span className="stat-value">Glassmorphism UI</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Routing</span>
              <span className="stat-value">React Router 7 · lazy</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Visualisation</span>
              <span className="stat-value">Three.js / R3F</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">State</span>
              <span className="stat-value">Context + localStorage</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Motion</span>
              <span className="stat-value">Framer Motion</span>
            </div>
          </div>
        </div>

        <div className="glass-card tech-spec-card p-6">
          <div className="spec-card-header">
            <div className="icon-wrapper bg-emerald">
              <Database size={20} />
            </div>
            <h3>Backend Pipeline</h3>
          </div>

          <div className="spec-stats-grid">
            <div className="stat-item">
              <span className="stat-label">Framework</span>
              <span className="stat-value">FastAPI · Python 3.12</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Extraction</span>
              <span className="stat-value">PyMuPDF + OCR fallback</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Vector Store</span>
              <span className="stat-value">ChromaDB embeddings</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Gen Core</span>
              <span className="stat-value">Instructor JSON schema</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Reports</span>
              <span className="stat-value">ReportLab + matplotlib</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Exports</span>
              <span className="stat-value">PDF · Excel · Word · LaTeX</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpecsPage;
