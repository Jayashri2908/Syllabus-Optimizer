import React from 'react';
import './BlueprintDiagram.css';

const DesktopDiagram = () => (
  <svg
    className="blueprint-svg blueprint-desktop"
    viewBox="0 0 1000 300"
    role="img"
    aria-label="Pipeline architecture: ingestion to gap analyzer, branching to ChromaDB and OpenRouter AI, then to the report exporter"
  >
    <defs>
      <marker
        id="bp-arrow-desktop"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 0 L 10 5 L 0 10 z" className="bp-arrowhead" />
      </marker>
      <pattern id="bp-grid-desktop" width="22" height="22" patternUnits="userSpaceOnUse">
        <path d="M 22 0 L 0 0 0 22" className="bp-grid-line" />
      </pattern>
    </defs>

    <rect width="1000" height="300" fill="url(#bp-grid-desktop)" />

    <g className="bp-edge" markerEnd="url(#bp-arrow-desktop)">
      <path d="M 190 159 H 250" />
      <path d="M 420 159 H 480 V 93 H 520" />
      <path d="M 420 159 H 480 V 225 H 520" />
      <path d="M 690 93 H 750 V 159 H 790" />
      <path d="M 690 225 H 750 V 159 H 790" />
    </g>

    <g>
      <text className="bp-step" x="46" y="118">01 / INGEST</text>
      <rect className="bp-node" x="40" y="130" width="150" height="58" rx="6" />
      <text className="bp-title" x="115" y="156" textAnchor="middle">ingestion</text>
      <text className="bp-sub" x="115" y="172" textAnchor="middle">parse · normalize</text>
    </g>

    <g>
      <text className="bp-step" x="266" y="118">02 / ANALYZE</text>
      <rect className="bp-node" x="260" y="130" width="160" height="58" rx="6" />
      <text className="bp-title" x="340" y="156" textAnchor="middle">gap_analyzer</text>
      <text className="bp-sub" x="340" y="172" textAnchor="middle">bloom · co_po · gaps</text>
    </g>

    <g>
      <text className="bp-step" x="522" y="52">03 / STORE</text>
      <rect className="bp-node" x="520" y="64" width="170" height="58" rx="6" />
      <text className="bp-title" x="605" y="90" textAnchor="middle">chromadb</text>
      <text className="bp-sub" x="605" y="106" textAnchor="middle">vectors · retrieval</text>
    </g>

    <g>
      <text className="bp-step" x="522" y="184">04 / REASON</text>
      <rect className="bp-node" x="520" y="196" width="170" height="58" rx="6" />
      <text className="bp-title" x="605" y="222" textAnchor="middle">openrouter_llm</text>
      <text className="bp-sub" x="605" y="238" textAnchor="middle">reason · rewrite</text>
    </g>

    <g>
      <text className="bp-step" x="790" y="118">05 / DELIVER</text>
      <rect className="bp-node" x="790" y="130" width="160" height="58" rx="6" />
      <text className="bp-title" x="870" y="156" textAnchor="middle">exporter</text>
      <text className="bp-sub" x="870" y="172" textAnchor="middle">pdf · excel · word</text>
    </g>
  </svg>
);

const MobileDiagram = () => (
  <svg
    className="blueprint-svg blueprint-mobile"
    viewBox="0 0 360 470"
    role="img"
    aria-label="Pipeline architecture arranged vertically: ingestion, gap analyzer, ChromaDB and OpenRouter AI, then the report exporter"
  >
    <defs>
      <marker
        id="bp-arrow-mobile"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 0 L 10 5 L 0 10 z" className="bp-arrowhead" />
      </marker>
      <pattern id="bp-grid-mobile" width="22" height="22" patternUnits="userSpaceOnUse">
        <path d="M 22 0 L 0 0 0 22" className="bp-grid-line" />
      </pattern>
    </defs>

    <rect width="360" height="470" fill="url(#bp-grid-mobile)" />

    <g className="bp-edge" markerEnd="url(#bp-arrow-mobile)">
      <path d="M 180 92 V 134" />
      <path d="M 180 190 V 214 H 95 V 244" />
      <path d="M 180 190 V 214 H 265 V 244" />
      <path d="M 95 300 V 322 H 180 V 354" />
      <path d="M 265 300 V 322 H 180 V 354" />
    </g>

    <g>
      <text className="bp-step" x="24" y="24">01 / INGEST</text>
      <rect className="bp-node" x="20" y="36" width="320" height="56" rx="6" />
      <text className="bp-title" x="180" y="60" textAnchor="middle">ingestion</text>
      <text className="bp-sub bp-sub-m" x="180" y="76" textAnchor="middle">parse · normalize</text>
    </g>

    <g>
      <text className="bp-step" x="24" y="122">02 / ANALYZE</text>
      <rect className="bp-node" x="20" y="134" width="320" height="56" rx="6" />
      <text className="bp-title" x="180" y="158" textAnchor="middle">gap_analyzer</text>
      <text className="bp-sub bp-sub-m" x="180" y="174" textAnchor="middle">bloom · co_po · gaps</text>
    </g>

    <g>
      <text className="bp-step" x="20" y="232">03 / STORE</text>
      <rect className="bp-node" x="20" y="244" width="150" height="56" rx="6" />
      <text className="bp-title" x="95" y="268" textAnchor="middle">chromadb</text>
      <text className="bp-sub bp-sub-m" x="95" y="284" textAnchor="middle">vectors</text>
    </g>

    <g>
      <text className="bp-step" x="190" y="232">04 / REASON</text>
      <rect className="bp-node" x="190" y="244" width="150" height="56" rx="6" />
      <text className="bp-title" x="265" y="268" textAnchor="middle">openrouter_llm</text>
      <text className="bp-sub bp-sub-m" x="265" y="284" textAnchor="middle">reason · rewrite</text>
    </g>

    <g>
      <text className="bp-step" x="24" y="342">05 / DELIVER</text>
      <rect className="bp-node" x="20" y="354" width="320" height="56" rx="6" />
      <text className="bp-title" x="180" y="378" textAnchor="middle">exporter</text>
      <text className="bp-sub bp-sub-m" x="180" y="394" textAnchor="middle">pdf · excel · word</text>
    </g>
  </svg>
);

const BlueprintDiagram: React.FC = () => (
  <section className="blueprint-diagram" aria-labelledby="blueprint-title">
    <div className="blueprint-header">
      <div className="blueprint-heading">
        <span className="blueprint-kicker">System architecture</span>
        <h2 id="blueprint-title">From document to report</h2>
        <p className="blueprint-lede">
          Every upload travels through the same five-stage pipeline before a report is produced.
        </p>
      </div>
      <span className="blueprint-meta">
        <span className="blueprint-meta-dot" aria-hidden="true" />
        5 stages · end-to-end
      </span>
    </div>

    <div className="blueprint-canvas">
      <DesktopDiagram />
      <MobileDiagram />
    </div>

    <p className="blueprint-caption">
      Documents are parsed, scored, embedded, rewritten with retrieval context, then exported as a
      formatted report.
    </p>
  </section>
);

export default BlueprintDiagram;
