import React, { useState, useEffect } from 'react';

// ============================================================================
// FIRST PRINCIPLES DEEP DIVE: IDENTITY FRAUD DETECTION
// A recursive exploration from surface knowledge to irreducible axioms
// For AI Architects, Fraud Analysts, and System Designers
// ============================================================================
//
// "The thief wears a stolen face. The system must see the seam."
//
// Here we trace the paradox at the heart of identity fraud:
// the synthetic person appears more real than the thin-file graduate,
// the account takeover speaks with the voice of the true owner,
// and 85-95% of synthetic identities evade detection because
// patience makes the fraudster indistinguishable from the genuine.
//
// Until burst-out. Until the mask falls.
// This document maps where the seams must show.
//
// ============================================================================

// GitHub URL for companion markdown document
const COMPANION_MD_BASE_URL = 'https://github.com/rajnishkhatri/ml-fraud-react/blob/main/docs/identity-fraud-first-principles-companion.md';

// Supplementary deep dive URLs
const SUPPLEMENTARY_URLS = {
  graphNeuralNetworks: '#gnn-fraud-rings',
  federatedLearning: '#federated-learning',
  sequenceModels: '#temporal-patterns',
  explainability: '#shap-explainability',
  consortium: '#consortium-data',
};

// Reference Link Component for consistent styling and linking
const ReferenceLink = ({ section, anchor, children, tooltip, className = "" }) => {
  const url = `${COMPANION_MD_BASE_URL}${anchor ? `#${anchor}` : ''}`;

  return (
    <div className="group relative inline-block">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border border-slate-600/50 bg-slate-800/30 text-slate-300 hover:text-slate-100 hover:border-slate-500 transition-all duration-200 hover:bg-slate-700/50 ${className}`}
        title={tooltip || `Deep dive: ${section}`}
      >
        <span className="text-xs">📖</span>
        {children}
        <span className="text-xs opacity-70">↗</span>
      </a>
      {tooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 text-xs text-slate-200 bg-slate-900 border border-slate-700 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
          {tooltip}
        </div>
      )}
    </div>
  );
};

// Supplementary Link Component for deep dive documents
const SupplementaryLink = ({ docKey, children, tooltip, className = "" }) => {
  const url = SUPPLEMENTARY_URLS[docKey] || '#';

  return (
    <div className="group relative inline-block">
      <a
        href={url}
        className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border border-emerald-600/50 bg-emerald-900/20 text-emerald-300 hover:text-emerald-100 hover:border-emerald-500 transition-all duration-200 hover:bg-emerald-800/30 ${className}`}
        title={tooltip || `Deep Dive: ${docKey}`}
      >
        <span className="text-xs">🔬</span>
        {children}
        <span className="text-xs opacity-70">↗</span>
      </a>
    </div>
  );
};

// Expandable Deep Dive Panel Component
const DeepDivePanel = ({ title, icon, color = "emerald", defaultExpanded = false, children }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const colorClasses = {
    emerald: {
      border: 'border-emerald-500/50',
      bg: 'bg-emerald-900/20',
      text: 'text-emerald-400',
      hoverBg: 'hover:bg-emerald-900/30',
      headerBg: 'bg-emerald-900/30',
    },
    violet: {
      border: 'border-violet-500/50',
      bg: 'bg-violet-900/20',
      text: 'text-violet-400',
      hoverBg: 'hover:bg-violet-900/30',
      headerBg: 'bg-violet-900/30',
    },
    cyan: {
      border: 'border-cyan-500/50',
      bg: 'bg-cyan-900/20',
      text: 'text-cyan-400',
      hoverBg: 'hover:bg-cyan-900/30',
      headerBg: 'bg-cyan-900/30',
    },
    pink: {
      border: 'border-pink-500/50',
      bg: 'bg-pink-900/20',
      text: 'text-pink-400',
      hoverBg: 'hover:bg-pink-900/30',
      headerBg: 'bg-pink-900/30',
    },
    amber: {
      border: 'border-amber-500/50',
      bg: 'bg-amber-900/20',
      text: 'text-amber-400',
      hoverBg: 'hover:bg-amber-900/30',
      headerBg: 'bg-amber-900/30',
    },
    red: {
      border: 'border-red-500/50',
      bg: 'bg-red-900/20',
      text: 'text-red-400',
      hoverBg: 'hover:bg-red-900/30',
      headerBg: 'bg-red-900/30',
    },
  };

  const styles = colorClasses[color] || colorClasses.emerald;

  return (
    <div className={`rounded-xl border ${styles.border} ${styles.bg} overflow-hidden`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full px-5 py-4 flex items-center justify-between ${styles.headerBg} ${styles.hoverBg} transition-colors`}
      >
        <div className="flex items-center gap-3">
          <span className="text-lg">{icon}</span>
          <span className={`font-semibold ${styles.text}`}>{title}</span>
          <span className="text-xs text-slate-500 bg-slate-800/50 px-2 py-0.5 rounded">Deep Dive</span>
        </div>
        <span className={`${styles.text} transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
          ▼
        </span>
      </button>

      {isExpanded && (
        <div className="px-5 py-4 border-t border-slate-700/30">
          {children}
        </div>
      )}
    </div>
  );
};

// Code Block Component for displaying code snippets
const CodeBlock = ({ language = "python", title, children }) => (
  <div className="rounded-lg overflow-hidden bg-slate-900/70 border border-slate-700/50">
    {title && (
      <div className="px-4 py-2 bg-slate-800/50 border-b border-slate-700/50 flex items-center gap-2">
        <span className="text-xs text-slate-500">{language}</span>
        <span className="text-xs text-slate-400">{title}</span>
      </div>
    )}
    <pre className="p-4 text-xs text-slate-300 font-mono overflow-x-auto">
      <code>{children}</code>
    </pre>
  </div>
);

// SVG Pipeline Diagram - Identity Fraud Detection Pipeline
const PipelineDiagram = () => (
  <div className="rounded-lg overflow-hidden bg-slate-900/70 border border-slate-700/50">
    <div className="px-4 py-2 bg-slate-800/50 border-b border-slate-700/50 flex items-center gap-2">
      <span className="text-xs">📊</span>
      <span className="text-xs text-slate-400">Identity Fraud Detection Pipeline</span>
    </div>
    <div className="p-4 overflow-x-auto">
      <svg viewBox="0 0 800 520" className="w-full min-w-[600px]" style={{ minHeight: '400px' }}>
        <defs>
          <marker id="arrowhead-pipe" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#64748b" />
          </marker>
          <marker id="arrowhead-green" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#34d399" />
          </marker>
          <marker id="arrowhead-amber" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#fbbf24" />
          </marker>
        </defs>
        
        {/* Ingestion Layer */}
        <rect x="20" y="20" width="160" height="120" rx="8" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5,5" />
        <text x="100" y="38" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="bold">INGESTION</text>
        
        <rect x="35" y="50" width="55" height="25" rx="4" fill="#292524" stroke="#78716c" strokeWidth="1" />
        <text x="62" y="67" textAnchor="middle" fill="#d6d3d1" fontSize="8">App Event</text>
        
        <rect x="35" y="80" width="55" height="25" rx="4" fill="#292524" stroke="#78716c" strokeWidth="1" />
        <text x="62" y="97" textAnchor="middle" fill="#d6d3d1" fontSize="8">TX Event</text>
        
        <rect x="110" y="65" width="55" height="30" rx="4" fill="#292524" stroke="#f59e0b" strokeWidth="1.5" />
        <text x="137" y="84" textAnchor="middle" fill="#fbbf24" fontSize="8">Kafka</text>
        
        <line x1="90" y1="62" x2="110" y2="75" stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        <line x1="90" y1="92" x2="110" y2="82" stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        
        {/* Streaming Layer */}
        <rect x="200" y="20" width="180" height="120" rx="8" fill="none" stroke="#22d3ee" strokeWidth="2" strokeDasharray="5,5" />
        <text x="290" y="38" textAnchor="middle" fill="#67e8f9" fontSize="11" fontWeight="bold">STREAMING (sec-min)</text>
        
        <rect x="215" y="55" width="65" height="30" rx="4" fill="#292524" stroke="#22d3ee" strokeWidth="1.5" />
        <text x="247" y="74" textAnchor="middle" fill="#67e8f9" fontSize="8">Flink</text>
        
        <rect x="300" y="45" width="65" height="25" rx="4" fill="#292524" stroke="#ef4444" strokeWidth="1" />
        <text x="332" y="62" textAnchor="middle" fill="#fca5a5" fontSize="8">Redis</text>
        
        <rect x="300" y="80" width="65" height="25" rx="4" fill="#292524" stroke="#8b5cf6" strokeWidth="1" />
        <text x="332" y="97" textAnchor="middle" fill="#c4b5fd" fontSize="8">Neo4j</text>
        
        <line x1="165" y1="80" x2="215" y2="70" stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        <line x1="280" y1="62" x2="300" y2="57" stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        <line x1="280" y1="78" x2="300" y2="88" stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        
        {/* Batch Layer */}
        <rect x="200" y="160" width="180" height="100" rx="8" fill="none" stroke="#a78bfa" strokeWidth="2" strokeDasharray="5,5" />
        <text x="290" y="178" textAnchor="middle" fill="#c4b5fd" fontSize="11" fontWeight="bold">BATCH (hours)</text>
        
        <rect x="215" y="195" width="65" height="30" rx="4" fill="#292524" stroke="#a78bfa" strokeWidth="1.5" />
        <text x="247" y="214" textAnchor="middle" fill="#c4b5fd" fontSize="8">Spark</text>
        
        <rect x="300" y="195" width="65" height="30" rx="4" fill="#292524" stroke="#f472b6" strokeWidth="1" />
        <text x="332" y="214" textAnchor="middle" fill="#f9a8d4" fontSize="8">Feast</text>
        
        <line x1="165" y1="95" x2="180" y2="140" stroke="#64748b" strokeWidth="1" />
        <line x1="180" y1="140" x2="215" y2="195" stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        <line x1="280" y1="210" x2="300" y2="210" stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        
        {/* Inference Layer */}
        <rect x="420" y="20" width="180" height="120" rx="8" fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="5,5" />
        <text x="510" y="38" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="bold">INFERENCE (&lt;100ms)</text>
        
        <rect x="435" y="55" width="70" height="35" rx="4" fill="#292524" stroke="#10b981" strokeWidth="1.5" />
        <text x="470" y="77" textAnchor="middle" fill="#34d399" fontSize="8">Triton</text>
        
        <polygon points="555,72 525,52 525,92" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="535" y="77" textAnchor="middle" fill="#fbbf24" fontSize="7">?</text>
        
        <line x1="365" y1="57" x2="410" y2="57" stroke="#64748b" strokeWidth="1" />
        <line x1="410" y1="57" x2="435" y2="67" stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        <line x1="365" y1="92" x2="410" y2="92" stroke="#64748b" strokeWidth="1" />
        <line x1="410" y1="92" x2="435" y2="80" stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        <line x1="505" y1="72" x2="525" y2="72" stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        
        {/* Outcomes Layer */}
        <rect x="620" y="20" width="160" height="120" rx="8" fill="none" stroke="#ec4899" strokeWidth="2" strokeDasharray="5,5" />
        <text x="700" y="38" textAnchor="middle" fill="#f472b6" fontSize="11" fontWeight="bold">OUTCOMES</text>
        
        <rect x="635" y="50" width="60" height="22" rx="4" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1" />
        <text x="665" y="65" textAnchor="middle" fill="#fca5a5" fontSize="8">Block</text>
        <text x="715" y="65" fill="#64748b" fontSize="7">&gt;0.9</text>
        
        <rect x="635" y="78" width="60" height="22" rx="4" fill="#422006" stroke="#f59e0b" strokeWidth="1" />
        <text x="665" y="93" textAnchor="middle" fill="#fbbf24" fontSize="8">Queue</text>
        <text x="715" y="93" fill="#64748b" fontSize="7">0.4-0.9</text>
        
        <rect x="635" y="106" width="60" height="22" rx="4" fill="#052e16" stroke="#22c55e" strokeWidth="1" />
        <text x="665" y="121" textAnchor="middle" fill="#86efac" fontSize="8">Approve</text>
        <text x="715" y="121" fill="#64748b" fontSize="7">&lt;0.4</text>
        
        <line x1="555" y1="55" x2="600" y2="55" stroke="#64748b" strokeWidth="1" />
        <line x1="600" y1="55" x2="635" y2="61" stroke="#ef4444" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        <line x1="555" y1="72" x2="635" y2="89" stroke="#f59e0b" strokeWidth="1" markerEnd="url(#arrowhead-amber)" />
        <line x1="555" y1="89" x2="600" y2="110" stroke="#64748b" strokeWidth="1" />
        <line x1="600" y1="110" x2="635" y2="117" stroke="#22c55e" strokeWidth="1" markerEnd="url(#arrowhead-green)" />
        
        {/* Feedback Loop */}
        <rect x="420" y="160" width="360" height="100" rx="8" fill="none" stroke="#06b6d4" strokeWidth="2" strokeDasharray="5,5" />
        <text x="600" y="178" textAnchor="middle" fill="#22d3ee" fontSize="11" fontWeight="bold">FEEDBACK LOOP</text>
        
        <rect x="435" y="195" width="70" height="30" rx="4" fill="#292524" stroke="#06b6d4" strokeWidth="1" />
        <text x="470" y="214" textAnchor="middle" fill="#22d3ee" fontSize="8">Analyst</text>
        
        <rect x="545" y="195" width="70" height="30" rx="4" fill="#292524" stroke="#8b5cf6" strokeWidth="1" />
        <text x="580" y="214" textAnchor="middle" fill="#c4b5fd" fontSize="8">Labeling</text>
        
        <rect x="655" y="195" width="70" height="30" rx="4" fill="#292524" stroke="#10b981" strokeWidth="1" />
        <text x="690" y="214" textAnchor="middle" fill="#34d399" fontSize="8">Retrain</text>
        
        <line x1="665" y1="100" x2="665" y2="160" stroke="#64748b" strokeWidth="1" />
        <line x1="665" y1="160" x2="470" y2="160" stroke="#64748b" strokeWidth="1" />
        <line x1="470" y1="160" x2="470" y2="195" stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        
        <line x1="505" y1="210" x2="545" y2="210" stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        <line x1="615" y1="210" x2="655" y2="210" stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowhead-pipe)" />
        
        <line x1="690" y1="195" x2="690" y2="160" stroke="#64748b" strokeWidth="1" />
        <line x1="690" y1="160" x2="510" y2="160" stroke="#64748b" strokeWidth="1" />
        <line x1="510" y1="160" x2="490" y2="140" stroke="#64748b" strokeWidth="1" />
        <line x1="490" y1="140" x2="490" y2="90" stroke="#10b981" strokeWidth="1.5" markerEnd="url(#arrowhead-green)" />
        
        {/* Labels */}
        <text x="115" y="150" fill="#64748b" fontSize="8" fontStyle="italic">Events flow in</text>
        <text x="560" y="150" fill="#64748b" fontSize="8" fontStyle="italic">Scores flow out</text>
        <text x="550" y="245" fill="#64748b" fontSize="8" fontStyle="italic">Labels improve model</text>
      </svg>
    </div>
  </div>
);

// SVG Sequence Diagram - Federated Learning Pattern
const FederatedLearningDiagram = () => (
  <div className="rounded-lg overflow-hidden bg-slate-900/70 border border-slate-700/50">
    <div className="px-4 py-2 bg-slate-800/50 border-b border-slate-700/50 flex items-center gap-2">
      <span className="text-xs">📊</span>
      <span className="text-xs text-slate-400">FedAvg Pattern for Identity Fraud</span>
    </div>
    <div className="p-4 overflow-x-auto">
      <svg viewBox="0 0 600 400" className="w-full min-w-[500px]" style={{ minHeight: '350px' }}>
        <defs>
          <marker id="arrowhead-seq" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="#64748b" />
          </marker>
          <marker id="arrowhead-seq-dash" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="#94a3b8" />
          </marker>
        </defs>
        
        {/* Participant boxes */}
        <rect x="80" y="20" width="80" height="35" rx="4" fill="#292524" stroke="#8b5cf6" strokeWidth="2" />
        <text x="120" y="42" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="bold">Central Server</text>
        
        <rect x="220" y="20" width="60" height="35" rx="4" fill="#292524" stroke="#22d3ee" strokeWidth="2" />
        <text x="250" y="42" textAnchor="middle" fill="#67e8f9" fontSize="10" fontWeight="bold">Bank A</text>
        
        <rect x="340" y="20" width="60" height="35" rx="4" fill="#292524" stroke="#22d3ee" strokeWidth="2" />
        <text x="370" y="42" textAnchor="middle" fill="#67e8f9" fontSize="10" fontWeight="bold">Bank B</text>
        
        <rect x="460" y="20" width="60" height="35" rx="4" fill="#292524" stroke="#22d3ee" strokeWidth="2" />
        <text x="490" y="42" textAnchor="middle" fill="#67e8f9" fontSize="10" fontWeight="bold">Bank C</text>
        
        {/* Lifelines */}
        <line x1="120" y1="55" x2="120" y2="380" stroke="#64748b" strokeWidth="1" strokeDasharray="4,4" />
        <line x1="250" y1="55" x2="250" y2="380" stroke="#64748b" strokeWidth="1" strokeDasharray="4,4" />
        <line x1="370" y1="55" x2="370" y2="380" stroke="#64748b" strokeWidth="1" strokeDasharray="4,4" />
        <line x1="490" y1="55" x2="490" y2="380" stroke="#64748b" strokeWidth="1" strokeDasharray="4,4" />
        
        {/* Step 1: Distribute Global Model v1 */}
        <line x1="120" y1="80" x2="250" y2="80" stroke="#8b5cf6" strokeWidth="1.5" markerEnd="url(#arrowhead-seq)" />
        <line x1="120" y1="95" x2="370" y2="95" stroke="#8b5cf6" strokeWidth="1.5" markerEnd="url(#arrowhead-seq)" />
        <line x1="120" y1="110" x2="490" y2="110" stroke="#8b5cf6" strokeWidth="1.5" markerEnd="url(#arrowhead-seq)" />
        <text x="30" y="95" fill="#c4b5fd" fontSize="9">Distribute</text>
        <text x="30" y="107" fill="#c4b5fd" fontSize="9">Model v1</text>
        
        {/* Local Training Box */}
        <rect x="210" y="130" width="310" height="70" rx="4" fill="none" stroke="#10b981" strokeWidth="1" strokeDasharray="3,3" />
        <text x="365" y="145" textAnchor="middle" fill="#34d399" fontSize="9" fontWeight="bold">LOCAL TRAINING (parallel)</text>
        
        {/* Self-loops for training */}
        <path d="M 260 160 C 280 150, 290 150, 290 165 C 290 175, 280 180, 260 170" fill="none" stroke="#22d3ee" strokeWidth="1" />
        <text x="250" y="185" textAnchor="middle" fill="#67e8f9" fontSize="7">Train on</text>
        <text x="250" y="193" textAnchor="middle" fill="#67e8f9" fontSize="7">private data</text>
        
        <path d="M 380 160 C 400 150, 410 150, 410 165 C 410 175, 400 180, 380 170" fill="none" stroke="#22d3ee" strokeWidth="1" />
        <text x="370" y="185" textAnchor="middle" fill="#67e8f9" fontSize="7">Train on</text>
        <text x="370" y="193" textAnchor="middle" fill="#67e8f9" fontSize="7">private data</text>
        
        <path d="M 500 160 C 520 150, 530 150, 530 165 C 530 175, 520 180, 500 170" fill="none" stroke="#22d3ee" strokeWidth="1" />
        <text x="490" y="185" textAnchor="middle" fill="#67e8f9" fontSize="7">Train on</text>
        <text x="490" y="193" textAnchor="middle" fill="#67e8f9" fontSize="7">private data</text>
        
        {/* Step 2: Send Gradients */}
        <line x1="250" y1="220" x2="120" y2="235" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="5,3" markerEnd="url(#arrowhead-seq-dash)" />
        <line x1="370" y1="235" x2="120" y2="250" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="5,3" markerEnd="url(#arrowhead-seq-dash)" />
        <line x1="490" y1="250" x2="120" y2="265" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="5,3" markerEnd="url(#arrowhead-seq-dash)" />
        <text x="30" y="245" fill="#fbbf24" fontSize="9">Gradients</text>
        <text x="30" y="257" fill="#fbbf24" fontSize="9">(NOT data)</text>
        
        {/* Privacy callout */}
        <rect x="170" y="270" width="140" height="25" rx="4" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1" />
        <text x="240" y="287" textAnchor="middle" fill="#fca5a5" fontSize="8">🔒 Raw data never leaves bank</text>
        
        {/* Step 3: Aggregate */}
        <path d="M 110 300 C 80 310, 80 320, 110 330" fill="none" stroke="#8b5cf6" strokeWidth="1.5" />
        <text x="60" y="320" fill="#c4b5fd" fontSize="8">Aggregate</text>
        
        {/* Step 4: Distribute v2 */}
        <line x1="120" y1="340" x2="250" y2="340" stroke="#10b981" strokeWidth="1.5" markerEnd="url(#arrowhead-seq)" />
        <line x1="120" y1="355" x2="370" y2="355" stroke="#10b981" strokeWidth="1.5" markerEnd="url(#arrowhead-seq)" />
        <line x1="120" y1="370" x2="490" y2="370" stroke="#10b981" strokeWidth="1.5" markerEnd="url(#arrowhead-seq)" />
        <text x="30" y="355" fill="#34d399" fontSize="9">Distribute</text>
        <text x="30" y="367" fill="#34d399" fontSize="9">Model v2</text>
        
        {/* Legend */}
        <rect x="540" y="80" width="55" height="80" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />
        <text x="567" y="95" textAnchor="middle" fill="#94a3b8" fontSize="7" fontWeight="bold">LEGEND</text>
        <line x1="547" y1="107" x2="563" y2="107" stroke="#8b5cf6" strokeWidth="1.5" />
        <text x="567" y="110" fill="#94a3b8" fontSize="6">Model</text>
        <line x1="547" y1="122" x2="563" y2="122" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3,2" />
        <text x="567" y="125" fill="#94a3b8" fontSize="6">Gradients</text>
        <line x1="547" y1="137" x2="563" y2="137" stroke="#10b981" strokeWidth="1.5" />
        <text x="567" y="140" fill="#94a3b8" fontSize="6">Updated</text>
        <text x="555" y="155" fill="#64748b" fontSize="6" fontStyle="italic">Repeat</text>
      </svg>
    </div>
  </div>
);

// Main Component
const IdentityFraudFirstPrinciplesGuide = ({ onBack }) => {
  const [activePhase, setActivePhase] = useState(0);
  const [expandedAxioms, setExpandedAxioms] = useState({});
  const [expandedWhyChains, setExpandedWhyChains] = useState({});
  const [quizAnswers, setQuizAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [animatedItems, setAnimatedItems] = useState([]);
  
  // Staggered animation effect
  useEffect(() => {
    setAnimatedItems([]);
    for (let i = 0; i < 25; i++) {
      setTimeout(() => {
        setAnimatedItems(prev => [...prev, i]);
      }, i * 60);
    }
  }, [activePhase]);

  const phases = [
    { id: 0, name: 'BASELINE', label: 'What Is It?', icon: '◯', color: 'amber' },
    { id: 1, name: 'ASSUMPTIONS', label: 'Challenge Beliefs', icon: '◇', color: 'cyan' },
    { id: 2, name: 'AXIOMS', label: 'Drill to Truth', icon: '△', color: 'violet' },
    { id: 3, name: 'MECHANISMS', label: 'How It Works', icon: '□', color: 'emerald' },
    { id: 4, name: 'APPLICATION', label: 'Where It Applies', icon: '⬡', color: 'pink' },
    { id: 5, name: 'SYNTHESIS', label: 'Test Understanding', icon: '◎', color: 'indigo' },
  ];

  const toggleAxiom = (id) => {
    setExpandedAxioms(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleWhyChain = (id) => {
    setExpandedWhyChains(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // ============================================================================
  // PHASE 0: ESTABLISH BASELINE (WHAT)
  // ============================================================================
  const BaselinePhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-amber-500 pl-6 py-2">
        <p className="text-amber-400 font-mono text-sm tracking-widest">PHASE 1: ESTABLISH BASELINE</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">What is Identity Fraud at its most literal level?</h2>
        <p className="text-slate-400 mt-2 italic">
          "The thief wears a stolen face. The system must see the seam."
        </p>
      </div>

      {/* Core Definition */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-sm">1</span>
          The Observable Phenomenon
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-3">What Is Identity Fraud?</h4>
              <p className="text-slate-300 leading-relaxed">
                Identity fraud is the use of another person's identifying information—or the fabrication of 
                fictitious identity data—to obtain goods, services, or credit without legitimate authorization.
                It spans a spectrum from <span className="text-amber-300">purely synthetic constructions</span> to 
                the <span className="text-amber-300">complete takeover of existing legitimate accounts</span>.
              </p>
              <div className="mt-4 p-4 bg-slate-800/50 rounded-lg font-mono text-sm">
                <p className="text-slate-400">// The fundamental challenge:</p>
                <p className="text-amber-300">85-95% of synthetic identities evade traditional models</p>
                <p className="text-emerald-300">Because they appear indistinguishable from</p>
                <p className="text-violet-300">legitimate thin-file consumers until bust-out</p>
              </div>
            </div>
            
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-3">The Seven Attack Vectors</h4>
              <ul className="text-slate-300 space-y-3">
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Synthetic Identity Fraud:</strong> Frankenstein identities combining real SSN + fabricated data
                    <p className="text-xs text-slate-400 mt-1">$3.3B US lender exposure, 6mo-5yr cultivation</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>True-Name Identity Theft:</strong> Real victim's identity stolen wholesale
                    <p className="text-xs text-slate-400 mt-1">Behavioral discontinuities are key signals</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Account Takeover (ATO):</strong> Existing accounts compromised
                    <p className="text-xs text-slate-400 mt-1">91%+ accuracy achievable with behavioral biometrics</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Piggybacking Schemes:</strong> Authorized user tradeline manipulation
                    <p className="text-xs text-slate-400 mt-1">~50% of synthetic identities use piggybacking</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Business Identity Fraud:</strong> Synthetic businesses with stolen officer names
                    <p className="text-xs text-slate-400 mt-1">Minimal verification + fabricated EINs</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Cross-Sector Fraud:</strong> Same identity exploited across institutional silos
                    <p className="text-xs text-slate-400 mt-1">Banking, insurance, mortgage, crypto, retail</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Fraud Rings:</strong> Coordinated networks sharing infrastructure
                    <p className="text-xs text-slate-400 mt-1">Detected through graph analysis, 0.991 AUC achievable</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="space-y-4">
            {/* Synthetic Identity Lifecycle Diagram */}
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-3">The Synthetic Identity Lifecycle</h4>
              <div className="bg-slate-800/50 rounded-lg p-4">
                <svg viewBox="0 0 300 200" className="w-full h-48">
                  {/* Phase 1: Creation */}
                  <rect x="10" y="20" width="80" height="50" rx="8" fill="none" stroke="#f59e0b" strokeWidth="2" />
                  <text x="50" y="40" textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="bold">CREATION</text>
                  <text x="50" y="55" textAnchor="middle" fill="#94a3b8" fontSize="7">1-2 weeks</text>
                  <text x="50" y="65" textAnchor="middle" fill="#64748b" fontSize="6">Apply → Deny → File Created</text>
                  
                  {/* Phase 2: Cultivation */}
                  <rect x="110" y="20" width="80" height="50" rx="8" fill="none" stroke="#10b981" strokeWidth="2" />
                  <text x="150" y="40" textAnchor="middle" fill="#34d399" fontSize="9" fontWeight="bold">CULTIVATION</text>
                  <text x="150" y="55" textAnchor="middle" fill="#94a3b8" fontSize="7">6mo - 5+ years</text>
                  <text x="150" y="65" textAnchor="middle" fill="#64748b" fontSize="6">Build credit, patience</text>
                  
                  {/* Phase 3: Bust-Out */}
                  <rect x="210" y="20" width="80" height="50" rx="8" fill="none" stroke="#ef4444" strokeWidth="2" />
                  <text x="250" y="40" textAnchor="middle" fill="#f87171" fontSize="9" fontWeight="bold">BUST-OUT</text>
                  <text x="250" y="55" textAnchor="middle" fill="#94a3b8" fontSize="7">Days</text>
                  <text x="250" y="65" textAnchor="middle" fill="#64748b" fontSize="6">Max all lines, vanish</text>
                  
                  {/* Arrows */}
                  <line x1="90" y1="45" x2="110" y2="45" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowhead)" />
                  <line x1="190" y1="45" x2="210" y2="45" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowhead)" />
                  
                  {/* Detection Window */}
                  <rect x="10" y="90" width="280" height="45" rx="8" fill="none" stroke="#8b5cf6" strokeWidth="1" strokeDasharray="4,4" />
                  <text x="150" y="105" textAnchor="middle" fill="#a78bfa" fontSize="8" fontWeight="bold">DETECTION WINDOW</text>
                  <text x="150" y="120" textAnchor="middle" fill="#64748b" fontSize="7">Traditional models miss cultivation phase—appears legitimate</text>
                  <text x="150" y="130" textAnchor="middle" fill="#64748b" fontSize="7">Only visible at bust-out when damage is done</text>
                  
                  {/* Key insight */}
                  <text x="150" y="160" textAnchor="middle" fill="#ec4899" fontSize="8" fontStyle="italic">
                    "The synthetic identity is more patient than your model's training window"
                  </text>
                  
                  {/* Piggybacking accelerator */}
                  <rect x="110" y="150" width="80" height="25" rx="4" fill="none" stroke="#22d3ee" strokeWidth="1" />
                  <text x="150" y="165" textAnchor="middle" fill="#67e8f9" fontSize="6">Piggybacking: $1k+ per tradeline</text>
                  <text x="150" y="173" textAnchor="middle" fill="#67e8f9" fontSize="6">Accelerates cultivation</text>
                  
                  <defs>
                    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                      <polygon points="0 0, 10 3.5, 0 7" fill="#64748b" />
                    </marker>
                  </defs>
                </svg>
              </div>
              <p className="text-slate-400 text-sm mt-2 text-center italic">
                "Patience is the fraudster's weapon. The synthetic identity wins by waiting."
              </p>
            </div>
            
            {/* The SSN Vulnerability */}
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-3">The Post-2011 SSN Vulnerability</h4>
              <p className="text-slate-300 text-sm mb-3">
                SSA randomization (July 2011) eliminated geographic and temporal validation patterns:
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-slate-300 text-sm">Pre-2011: SSN encoded state/date → detectable</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <span className="text-slate-300 text-sm">Post-2011: Random combinations → unverifiable</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-violet-500"></div>
                  <span className="text-slate-300 text-sm">Most fakes: unissued or assigned to minors</span>
                </div>
              </div>
              <div className="mt-4 p-3 bg-amber-900/20 border border-amber-700/30 rounded-lg">
                <p className="text-amber-300 text-sm font-mono">
                  Children, elderly, deceased = SSN pools for fraud
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Statistics */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-sm">2</span>
          The Scale of the Problem
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-amber-400">$3.3B</div>
            <div className="text-sm text-slate-400 mt-1">Synthetic ID Exposure</div>
            <div className="text-xs text-slate-500">(US lenders, 2024)</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-emerald-400">85-95%</div>
            <div className="text-sm text-slate-400 mt-1">Evasion Rate</div>
            <div className="text-xs text-slate-500">(Traditional models)</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-violet-400">£2.1B</div>
            <div className="text-sm text-slate-400 mt-1">Cifas Prevented (UK)</div>
            <div className="text-xs text-slate-500">(2024 consortium)</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-cyan-400">0.991</div>
            <div className="text-sm text-slate-400 mt-1">GNN AUC Achievable</div>
            <div className="text-xs text-slate-500">(50M transaction datasets)</div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-pink-400">19%</div>
            <div className="text-sm text-slate-400 mt-1">False Positive Cost</div>
            <div className="text-xs text-slate-500">(of total fraud costs)</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-red-400">61%</div>
            <div className="text-sm text-slate-400 mt-1">Users Reduce Usage</div>
            <div className="text-xs text-slate-500">(after false positive)</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-orange-400">1:5000</div>
            <div className="text-sm text-slate-400 mt-1">Class Imbalance</div>
            <div className="text-xs text-slate-500">(fraud:legitimate)</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-teal-400">90x</div>
            <div className="text-sm text-slate-400 mt-1">Active Learning Gain</div>
            <div className="text-xs text-slate-500">(1K vs 150K labels)</div>
          </div>
        </div>
      </div>

      {/* The Human-in-the-Loop Foundation */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-sm">3</span>
          The Human-in-the-Loop Foundation
        </h3>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-cyan-400 font-medium mb-3">Why Analysts Are Essential</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-cyan-500">•</span>
                <span>Extreme class imbalance (0.1-1% fraud)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-500">•</span>
                <span>Delayed ground truth (2-5 years for bust-out)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-500">•</span>
                <span>Adversarial concept drift (fraudsters adapt)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-500">•</span>
                <span>Feature discovery through investigation</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-violet-400 font-medium mb-3">Tiered Review Architecture</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-violet-500">L1:</span>
                <span>&lt;1ms rule-based pre-filtering</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500">L2:</span>
                <span>10-50ms ML scoring (approve/block)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500">L3:</span>
                <span>100-500ms complex analysis + graph</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500">L4:</span>
                <span>Minutes-hours human review</span>
              </li>
            </ul>
            <p className="text-slate-400 text-xs mt-2 italic">Target: 50:50 manual approve/decline split</p>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-pink-400 font-medium mb-3">Alert Fatigue Economics</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-pink-500">•</span>
                <span>False positives = 19% of fraud costs</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-pink-500">•</span>
                <span>Actual fraud = only 7% of costs</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-pink-500">•</span>
                <span>Blocking good transactions = 75x fraud cost</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-pink-500">•</span>
                <span>Active learning: 90x efficiency gain</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 1: CHALLENGE ASSUMPTIONS
  // ============================================================================
  const AssumptionsPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-cyan-500 pl-6 py-2">
        <p className="text-cyan-400 font-mono text-sm tracking-widest">PHASE 2: CHALLENGE ASSUMPTIONS</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">What do we believe that may not be true?</h2>
        <p className="text-slate-400 mt-2 italic">
          "A model without understanding is a borrowed eye. Question the eye."
        </p>
      </div>

      {/* Common Beliefs to Challenge */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6">The Eight Beliefs We Must Question</h3>
        
        <div className="space-y-4">
          {[
            {
              belief: "More identity data prevents more fraud",
              reality: "Fraudsters with 'fullz' (complete identity packages) have as much data as you. Synthetic identities are built from real components. Information asymmetry collapses at the data layer.",
              implication: "Focus on behavioral signals that cannot be purchased: transaction velocity, session timing, navigation patterns, device interactions"
            },
            {
              belief: "SSN verification catches synthetic identities",
              reality: "Post-2011 SSNs are randomized—no geographic/temporal validation possible. Synthetics use real SSNs from children, elderly, or deceased. The SSN itself may be valid; the identity around it is not.",
              implication: "Layer eCBSV (electronic Consent-Based SSN Verification), credit bureau cross-checks, and behavioral signals"
            },
            {
              belief: "XGBoost is always the best model for fraud",
              reality: "XGBoost excels at tabular per-transaction classification. It cannot see graph structure—the relationships between accounts, devices, and addresses that reveal fraud rings.",
              implication: "Hybrid architecture: GNN embeddings for network structure + XGBoost for final classification"
            },
            {
              belief: "Real-time scoring is sufficient",
              reality: "Synthetic identity fraud cultivates for 6 months to 5+ years. You cannot detect cultivation at the transaction level—the behavior during cultivation is indistinguishable from legitimate thin-file consumers.",
              implication: "Build temporal sequence models (LSTM, Transformer) that analyze behavior patterns over long windows"
            },
            {
              belief: "Individual institutions can solve fraud alone",
              reality: "Cross-sector fraud exploits institutional silos. The same synthetic identity opens accounts at banks, insurers, and retailers. No single institution sees the full pattern.",
              implication: "Consortium integration (Cifas, Plaid Beacon, Early Warning) provides network effects no single institution can replicate"
            },
            {
              belief: "Ground truth arrives quickly enough for retraining",
              reality: "Bust-out fraud may not be identified for 2-5 years. Chargebacks take weeks. The model can silently deteriorate during blind periods when labels are unavailable.",
              implication: "Monitor proxy metrics: prediction drift, feature distribution changes, confidence calibration shifts"
            },
            {
              belief: "Oversampling (SMOTE) is the best approach for imbalance",
              reality: "Empirical evidence suggests Random Under-Sampling often outperforms SMOTE for fraud detection. Focal Loss and cost-sensitive learning may work better than synthetic minority generation.",
              implication: "Experiment with under-sampling, focal loss, and class-weighted objectives before assuming SMOTE"
            },
            {
              belief: "AI can fully automate fraud detection",
              reality: "Novel fraud patterns emerge through analyst investigation. Regulations (ECOA, FCRA, GDPR Art.22) require explainability. The feedback loop from analyst decisions to model retraining is essential.",
              implication: "Analysts are not vestigial. They are label generators, pattern discoverers, calibrators, and regulatory compliance guardians."
            }
          ].map((item, idx) => (
            <div 
              key={idx}
              className={`bg-slate-900/50 rounded-lg overflow-hidden transition-all duration-500 ${animatedItems.includes(idx + 1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            >
              <button
                onClick={() => toggleWhyChain(`assumption-${idx}`)}
                className="w-full p-5 text-left flex items-start justify-between gap-4 hover:bg-slate-800/50 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-red-400 text-sm">❌ BELIEF:</span>
                    <span className="text-slate-100 font-medium">"{item.belief}"</span>
                  </div>
                </div>
                <span className={`text-cyan-400 transition-transform ${expandedWhyChains[`assumption-${idx}`] ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </button>
              
              {expandedWhyChains[`assumption-${idx}`] && (
                <div className="px-5 pb-5 border-t border-slate-700/50 pt-4 space-y-4">
                  <div>
                    <p className="text-emerald-400 text-sm font-medium mb-1">✓ REALITY:</p>
                    <p className="text-slate-300">{item.reality}</p>
                  </div>
                  <div className="p-3 bg-cyan-900/20 border border-cyan-700/30 rounded-lg">
                    <p className="text-cyan-400 text-sm font-medium mb-1">→ IMPLICATION:</p>
                    <p className="text-cyan-200 text-sm">{item.implication}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* The Ladder of Inference */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(9) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6">The Ladder of Inference in Fraud Detection</h3>
        
        <div className="bg-slate-900/50 rounded-lg p-6">
          <svg viewBox="0 0 400 250" className="w-full h-64">
            {/* Ladder rungs */}
            <rect x="100" y="20" width="200" height="35" rx="4" fill="none" stroke="#f87171" strokeWidth="2" />
            <text x="200" y="42" textAnchor="middle" fill="#fca5a5" fontSize="10">CONCLUSIONS DRAWN</text>
            
            <rect x="100" y="65" width="200" height="35" rx="4" fill="none" stroke="#fb923c" strokeWidth="2" />
            <text x="200" y="87" textAnchor="middle" fill="#fdba74" fontSize="10">ASSUMPTIONS MADE</text>
            
            <rect x="100" y="110" width="200" height="35" rx="4" fill="none" stroke="#fbbf24" strokeWidth="2" />
            <text x="200" y="132" textAnchor="middle" fill="#fde047" fontSize="10">INTERPRETATION APPLIED</text>
            
            <rect x="100" y="155" width="200" height="35" rx="4" fill="none" stroke="#a3e635" strokeWidth="2" />
            <text x="200" y="177" textAnchor="middle" fill="#bef264" fontSize="10">DATA SELECTED</text>
            
            <rect x="100" y="200" width="200" height="35" rx="4" fill="none" stroke="#22d3ee" strokeWidth="2" />
            <text x="200" y="222" textAnchor="middle" fill="#67e8f9" fontSize="10">OBSERVABLE DATA</text>
            
            {/* Arrows connecting rungs */}
            <line x1="200" y1="55" x2="200" y2="65" stroke="#94a3b8" strokeWidth="1" />
            <line x1="200" y1="100" x2="200" y2="110" stroke="#94a3b8" strokeWidth="1" />
            <line x1="200" y1="145" x2="200" y2="155" stroke="#94a3b8" strokeWidth="1" />
            <line x1="200" y1="190" x2="200" y2="200" stroke="#94a3b8" strokeWidth="1" />
            
            {/* Side annotations */}
            <text x="320" y="40" fill="#64748b" fontSize="8">"This is fraud"</text>
            <text x="320" y="85" fill="#64748b" fontSize="8">"Low score = fraudster"</text>
            <text x="320" y="130" fill="#64748b" fontSize="8">"Thin file = suspicious"</text>
            <text x="320" y="175" fill="#64748b" fontSize="8">Credit history, device</text>
            <text x="320" y="220" fill="#64748b" fontSize="8">All available signals</text>
            
            {/* Warning */}
            <text x="50" y="130" fill="#ec4899" fontSize="9" fontStyle="italic">Each step</text>
            <text x="50" y="142" fill="#ec4899" fontSize="9" fontStyle="italic">adds bias</text>
          </svg>
        </div>
        
        <div className="mt-4 p-4 bg-cyan-900/20 border border-cyan-700/30 rounded-lg">
          <p className="text-cyan-300 text-sm">
            <strong>First principles check:</strong> At which rung did we start reasoning by analogy 
            ("this looks like past fraud") rather than from fundamentals ("what makes this behavior 
            necessarily fraudulent")?
          </p>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 2: DRILL TO AXIOMS
  // ============================================================================
  const AxiomsPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-violet-500 pl-6 py-2">
        <p className="text-violet-400 font-mono text-sm tracking-widest">PHASE 3: DRILL TO AXIOMS</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">What are the irreducible truths of identity fraud detection?</h2>
        <p className="text-slate-400 mt-2 italic">
          "Remove any axiom, and a category of attack slips through unseen."
        </p>
      </div>

      {/* The Six Axioms */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-2">The Six Axioms of Identity Fraud Detection</h3>
        <p className="text-slate-400 mb-6">Click each axiom to reveal its implications, detection signals, and failure modes.</p>
        
        <div className="space-y-4">
          {[
            {
              id: 'axiom-1',
              number: '1',
              title: 'Identity Requires Consistent History',
              quote: '"The synthetic self has no childhood."',
              core: 'A legitimate identity accumulates history over time—credit events, addresses, employers, relationships. A synthetic identity is born fully formed. The absence of history is signal.',
              signals: ['Credit file age vs. stated age', 'First-seen date inconsistencies', 'Authorized user without primary history', 'Velocity of credit-building'],
              failure: 'Legitimate thin-file consumers (immigrants, young adults) also lack history. Age-appropriate thin files are normal; age-inappropriate are suspicious.',
              color: 'amber'
            },
            {
              id: 'axiom-2',
              number: '2',
              title: 'Behavior Encodes Intent',
              quote: '"Different hungers leave different tracks."',
              core: 'Legitimate customers want utility. Fraudsters want value conversion. Different goals produce different behavioral signatures: checkout timing, navigation patterns, product selection, return velocity.',
              signals: ['Session depth before critical actions', 'Checkout speed anomalies', 'Product selection patterns (use vs. resale)', 'Post-approval behavior changes'],
              failure: 'Patient fraudsters who mimic normal behavior. Triangulation fraud where end-customer behavior is legitimate.',
              color: 'emerald'
            },
            {
              id: 'axiom-3',
              number: '3',
              title: 'Coordination Leaves Graph Scars',
              quote: '"When wolves hunt in packs, the snow remembers their paths."',
              core: 'Fraud rings share infrastructure: devices, IPs, addresses, phone numbers. This sharing creates graph structure—edges connecting nodes that should not be connected.',
              signals: ['Betweenness centrality (bridge accounts)', 'Community detection (fraud clusters)', 'Shared identifier analysis', 'Temporal correlation of applications'],
              failure: 'Operational security. Using each identifier once. Rapidly rotating infrastructure. The graph signal weakens when the graph keeps changing.',
              color: 'cyan'
            },
            {
              id: 'axiom-4',
              number: '4',
              title: 'Information Asymmetry Favors the Defender',
              quote: '"The thief carries an incomplete map."',
              core: 'The fraudster knows stolen/fabricated data. The defender sees both sides—the current transaction AND the full history. Deviation from baseline is detectable.',
              signals: ['Velocity deviation from account baseline', 'Time-of-day anomalies', 'Geographic impossibilities', 'Device/browser fingerprint changes'],
              failure: 'Account takeover with full access. Insider threats. New accounts with no baseline to deviate from.',
              color: 'violet'
            },
            {
              id: 'axiom-5',
              number: '5',
              title: 'Delayed Ground Truth Demands Proxy Signals',
              quote: '"The label arrives after the wound."',
              core: 'Fraud labels arrive weeks to years after the event. The model cannot wait for ground truth. Proxy signals—chargebacks, complaints, account behavior—must substitute.',
              signals: ['Chargeback patterns', 'Early delinquency signals', 'Account closure velocity', 'Cross-institution consortium flags'],
              failure: 'When the proxy signal is itself gamed. When sophisticated fraud avoids all early indicators.',
              color: 'pink'
            },
            {
              id: 'axiom-6',
              number: '6',
              title: 'Statistical Separability Enables Classification',
              quote: '"The grape and the stone may be ground together, but the wine tells them apart."',
              core: 'For ML to work, fraud and legitimate behavior must be distinguishable in feature space. The other axioms guarantee this separation exists. Feature engineering surfaces it. Models encode it.',
              signals: ['The combined signals from Axioms 1-5', 'Feature importance validates separation', 'Evaluation metrics measure it', 'Explainability reveals it'],
              failure: 'When all other axioms fail simultaneously. When adversarial adaptation erases all distinguishing signals.',
              color: 'red'
            }
          ].map((axiom, idx) => (
            <div 
              key={axiom.id}
              className={`bg-slate-900/50 rounded-lg overflow-hidden transition-all duration-500 ${animatedItems.includes(idx + 1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            >
              <button
                onClick={() => toggleAxiom(axiom.id)}
                className="w-full p-5 text-left flex items-start justify-between gap-4 hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <span className={`w-10 h-10 rounded-full bg-${axiom.color}-500/20 flex items-center justify-center text-${axiom.color}-400 font-bold flex-shrink-0`}
                    style={{ backgroundColor: `var(--${axiom.color}-900, rgba(100,100,100,0.2))` }}>
                    {axiom.number}
                  </span>
                  <div>
                    <h4 className={`text-${axiom.color}-400 font-semibold`} style={{ color: `var(--${axiom.color}-400)` }}>{axiom.title}</h4>
                    <p className="text-slate-400 text-sm mt-1 italic">"{axiom.quote}"</p>
                  </div>
                </div>
                <span className={`text-${axiom.color}-400 transition-transform ${expandedAxioms[axiom.id] ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </button>
              
              {expandedAxioms[axiom.id] && (
                <div className="px-5 pb-5 border-t border-slate-700/50 pt-4 space-y-4">
                  <div>
                    <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Core Truth</p>
                    <p className="text-slate-200">{axiom.core}</p>
                  </div>
                  
                  <div>
                    <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">Detection Signals</p>
                    <div className="flex flex-wrap gap-2">
                      {axiom.signals.map((signal, i) => (
                        <span key={i} className={`px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs border border-slate-600`}>
                          {signal}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-red-900/20 border border-red-700/30 rounded-lg">
                    <p className="text-red-400 text-xs uppercase tracking-wider mb-1">When This Axiom Fails</p>
                    <p className="text-red-300 text-sm">{axiom.failure}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Axiom Dependency Diagram */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(7) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6">How the Axioms Feed Statistical Separability</h3>
        
        <div className="bg-slate-900/50 rounded-lg p-6">
          <svg viewBox="0 0 450 300" className="w-full h-72">
            {/* Axiom 6 at top - the culmination */}
            <rect x="150" y="10" width="150" height="45" rx="8" fill="none" stroke="#ef4444" strokeWidth="2" />
            <text x="225" y="28" textAnchor="middle" fill="#f87171" fontSize="10" fontWeight="bold">AXIOM 6</text>
            <text x="225" y="42" textAnchor="middle" fill="#94a3b8" fontSize="8">Statistical Separability</text>
            
            {/* Connecting lines to Axiom 6 */}
            <line x1="100" y1="100" x2="175" y2="55" stroke="#f59e0b" strokeWidth="1.5" />
            <line x1="225" y1="100" x2="225" y2="55" stroke="#10b981" strokeWidth="1.5" />
            <line x1="350" y1="100" x2="275" y2="55" stroke="#22d3ee" strokeWidth="1.5" />
            
            {/* Middle row - Axioms 1, 2, 3 */}
            <rect x="25" y="100" width="120" height="45" rx="8" fill="none" stroke="#f59e0b" strokeWidth="2" />
            <text x="85" y="118" textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="bold">AXIOM 1</text>
            <text x="85" y="132" textAnchor="middle" fill="#94a3b8" fontSize="7">Consistent History</text>
            
            <rect x="165" y="100" width="120" height="45" rx="8" fill="none" stroke="#10b981" strokeWidth="2" />
            <text x="225" y="118" textAnchor="middle" fill="#34d399" fontSize="9" fontWeight="bold">AXIOM 2</text>
            <text x="225" y="132" textAnchor="middle" fill="#94a3b8" fontSize="7">Behavioral Intent</text>
            
            <rect x="305" y="100" width="120" height="45" rx="8" fill="none" stroke="#22d3ee" strokeWidth="2" />
            <text x="365" y="118" textAnchor="middle" fill="#67e8f9" fontSize="9" fontWeight="bold">AXIOM 3</text>
            <text x="365" y="132" textAnchor="middle" fill="#94a3b8" fontSize="7">Graph Scars</text>
            
            {/* Bottom row - Axioms 4, 5 */}
            <rect x="75" y="180" width="120" height="45" rx="8" fill="none" stroke="#8b5cf6" strokeWidth="2" />
            <text x="135" y="198" textAnchor="middle" fill="#a78bfa" fontSize="9" fontWeight="bold">AXIOM 4</text>
            <text x="135" y="212" textAnchor="middle" fill="#94a3b8" fontSize="7">Info Asymmetry</text>
            
            <rect x="255" y="180" width="120" height="45" rx="8" fill="none" stroke="#ec4899" strokeWidth="2" />
            <text x="315" y="198" textAnchor="middle" fill="#f472b6" fontSize="9" fontWeight="bold">AXIOM 5</text>
            <text x="315" y="212" textAnchor="middle" fill="#94a3b8" fontSize="7">Delayed Ground Truth</text>
            
            {/* Cross-connections */}
            <line x1="85" y1="145" x2="135" y2="180" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3,3" />
            <line x1="225" y1="145" x2="135" y2="180" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3,3" />
            <line x1="225" y1="145" x2="315" y2="180" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3,3" />
            <line x1="365" y1="145" x2="315" y2="180" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3,3" />
            
            {/* Legend */}
            <text x="225" y="250" textAnchor="middle" fill="#64748b" fontSize="9">
              Each axiom contributes unique detection signals →
            </text>
            <text x="225" y="265" textAnchor="middle" fill="#64748b" fontSize="9">
              → Combined signals enable statistical separation of fraud from legitimate
            </text>
            <text x="225" y="285" textAnchor="middle" fill="#ef4444" fontSize="9" fontStyle="italic">
              "Remove any axiom, and a category of attack slips through unseen."
            </text>
          </svg>
        </div>
      </div>

      {/* Recursive Why Chain Example */}
      <DeepDivePanel title="Recursive Why Chain: Why Do Graph Neural Networks Detect Fraud Rings?" icon="🔍" color="violet">
        <div className="space-y-4">
          <div className="text-slate-300 text-sm">
            <p className="mb-4">Applying the 5 Whys to drill to axiom-level understanding:</p>
            
            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-violet-400">Claim: GNNs achieve 0.991 AUC on fraud ring detection</p>
              </div>
              
              <div className="p-3 bg-slate-800/50 rounded-lg border-l-2 border-violet-500 ml-4">
                <p className="text-slate-400">Why 1: Why do GNNs outperform tabular models here?</p>
                <p className="text-slate-200 mt-1">→ GNNs learn from both node features AND graph structure</p>
              </div>
              
              <div className="p-3 bg-slate-800/50 rounded-lg border-l-2 border-violet-500 ml-8">
                <p className="text-slate-400">Why 2: Why does graph structure matter for fraud?</p>
                <p className="text-slate-200 mt-1">→ Fraud rings share infrastructure (devices, addresses, IPs)</p>
              </div>
              
              <div className="p-3 bg-slate-800/50 rounded-lg border-l-2 border-violet-500 ml-12">
                <p className="text-slate-400">Why 3: Why do fraud rings share infrastructure?</p>
                <p className="text-slate-200 mt-1">→ Infrastructure has cost; reuse enables scale</p>
              </div>
              
              <div className="p-3 bg-slate-800/50 rounded-lg border-l-2 border-violet-500 ml-16">
                <p className="text-slate-400">Why 4: Why does sharing create detectable patterns?</p>
                <p className="text-slate-200 mt-1">→ Legitimate users rarely share identifiers with strangers</p>
              </div>
              
              <div className="p-3 bg-emerald-900/20 rounded-lg border border-emerald-500 ml-20">
                <p className="text-emerald-400 font-bold">AXIOM 3: Coordination Leaves Graph Scars</p>
                <p className="text-emerald-200 mt-1">Sharing infrastructure creates graph edges. Graph edges between unrelated accounts are anomalous. GNNs detect this anomaly.</p>
                <p className="text-emerald-400 text-xs mt-2">Stopping criterion: Domain-independent truth, reconstruction test passes</p>
              </div>
            </div>
          </div>
        </div>
      </DeepDivePanel>
    </div>
  );

  // ============================================================================
  // PHASE 3: MECHANISMS
  // ============================================================================
  const MechanismsPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-emerald-500 pl-6 py-2">
        <p className="text-emerald-400 font-mono text-sm tracking-widest">PHASE 4: UNDERSTAND MECHANISMS</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">How does the detection machinery actually work?</h2>
        <p className="text-slate-400 mt-2 italic">
          "Axioms tell you what to look for. Architecture tells you how to look in time."
        </p>
      </div>

      {/* Two-Stage Detection Architecture */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">1</span>
          The Two-Stage Detection Architecture
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-amber-500">
            <h4 className="text-amber-400 font-medium mb-3">Stage 1: Real-Time (0-100ms)</h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Decision window:</span>
                <span className="text-slate-200 font-mono">&lt;100ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Coverage:</span>
                <span className="text-slate-200">~70% auto-approved</span>
              </div>
              <div>
                <span className="text-slate-400">Features (~10):</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {['Rule checks', 'Logistic regression', 'Device signals', 'Velocity'].map(f => (
                    <span key={f} className="px-2 py-0.5 bg-amber-500/10 text-amber-300 text-xs rounded">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Model:</span>
                <span className="text-slate-200">Rules + Simple LR</span>
              </div>
            </div>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-violet-500">
            <h4 className="text-violet-400 font-medium mb-3">Stage 2: Complex Analysis (30-100ms)</h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Decision window:</span>
                <span className="text-slate-200 font-mono">30-100ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Coverage:</span>
                <span className="text-slate-200">~25% auto-decided</span>
              </div>
              <div>
                <span className="text-slate-400">Features (50+):</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {['XGBoost/GBM', 'Graph features', 'Behavioral', 'Consortium'].map(f => (
                    <span key={f} className="px-2 py-0.5 bg-violet-500/10 text-violet-300 text-xs rounded">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Model:</span>
                <span className="text-slate-200">XGBoost + GNN embeddings</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-slate-900/50 rounded-lg">
          <p className="text-slate-400 text-sm">
            <span className="text-emerald-400 font-medium">Remaining ~5%:</span> Routes to human analysts for manual review.
            Mastercard achieves end-to-end latency &lt;150ms including scoring, receipt, and result transmission.
          </p>
        </div>
      </div>

      {/* Model Architecture Selection */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">2</span>
          Model Architecture Selection: Which Model for Which Signal?
        </h3>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-cyan-400 font-medium mb-3 text-sm flex items-center gap-2">
              <span>🕸️</span> Graph Neural Networks
            </h4>
            <p className="text-slate-400 text-xs mb-2">Best for: Axiom 3 (Coordination)</p>
            <ul className="text-slate-300 text-xs space-y-1">
              <li>• GraphSAGE: Inductive, neighbor sampling</li>
              <li>• GAT/GATv2: Attention on neighbors</li>
              <li>• CARE-GNN: Camouflage resistance</li>
              <li>• 0.991 AUC on 50M datasets</li>
            </ul>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-violet-400 font-medium mb-3 text-sm flex items-center gap-2">
              <span>📈</span> Sequence Models
            </h4>
            <p className="text-slate-400 text-xs mb-2">Best for: Axiom 2 (Behavioral Intent)</p>
            <ul className="text-slate-300 text-xs space-y-1">
              <li>• LSTM-Attention: Long-term patterns</li>
              <li>• Transformer: No sequence length limit</li>
              <li>• TCN-GAN: State-of-art fake detection</li>
              <li>• 0.95 AUC on TwiBot-22</li>
            </ul>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-pink-400 font-medium mb-3 text-sm flex items-center gap-2">
              <span>🔄</span> Autoencoders
            </h4>
            <p className="text-slate-400 text-xs mb-2">Best for: Novel pattern detection</p>
            <ul className="text-slate-300 text-xs space-y-1">
              <li>• VAE: Unsupervised anomaly detection</li>
              <li>• Donut: 0.75-0.9 F1 without labels</li>
              <li>• Stacked VAE: 0.942 F1</li>
              <li>• Detects what models haven't seen</li>
            </ul>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-amber-400 font-medium mb-3 text-sm flex items-center gap-2">
              <span>🌲</span> Gradient Boosting
            </h4>
            <p className="text-slate-400 text-xs mb-2">Best for: Tabular features + Interpretability</p>
            <ul className="text-slate-300 text-xs space-y-1">
              <li>• XGBoost: Complex patterns</li>
              <li>• LightGBM: Training efficiency</li>
              <li>• CatBoost: Categorical handling</li>
              <li>• 99% metrics on IEEE-CIS (590K)</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-emerald-900/20 border border-emerald-700/30 rounded-lg">
          <p className="text-emerald-300 text-sm">
            <strong>NVIDIA Blueprint Pattern:</strong> GNN embeddings (relational structure) → feeding → XGBoost (final classification).
            Achieves both network awareness and interpretability.
          </p>
        </div>
      </div>

      {/* Feature Freshness Architecture */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">3</span>
          Feature Freshness Architecture (Lambda Pattern)
        </h3>
        
        <PipelineDiagram />
        
        <div className="mt-4 grid md:grid-cols-3 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-amber-400 font-medium mb-2 text-sm">Batch (Hours)</h4>
            <ul className="text-slate-300 text-xs space-y-1">
              <li>• Historical aggregates</li>
              <li>• Account tenure calculations</li>
              <li>• Credit bureau data refresh</li>
            </ul>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-cyan-400 font-medium mb-2 text-sm">Streaming (Seconds-Minutes)</h4>
            <ul className="text-slate-300 text-xs space-y-1">
              <li>• Transaction velocity</li>
              <li>• Sliding window aggregates</li>
              <li>• Graph edge updates</li>
            </ul>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-violet-400 font-medium mb-2 text-sm">Real-Time (Milliseconds)</h4>
            <ul className="text-slate-300 text-xs space-y-1">
              <li>• Request-time signals</li>
              <li>• Device fingerprint lookup</li>
              <li>• IP geolocation</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Federated Learning Architecture */}
      <DeepDivePanel title="Federated Learning: Cross-Institutional Detection Without Data Sharing" icon="🔐" color="cyan">
        <div className="space-y-4">
          <p className="text-slate-300 text-sm">
            Consortium models provide network effects essential for fraud detection—signals no single institution can replicate—but 
            raw data sharing faces regulatory and competitive barriers.
          </p>
          
          <FederatedLearningDiagram />
          
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div className="bg-slate-800/50 rounded-lg p-4">
              <h4 className="text-cyan-400 font-medium mb-2 text-sm">FedFraud (Wiley, 2025)</h4>
              <ul className="text-slate-300 text-xs space-y-1">
                <li>• Trust-aware client aggregation</li>
                <li>• Asynchronous communication</li>
                <li>• F1: 0.90, AUC: 0.96</li>
                <li>• 1.5% privacy leakage (vs 35% FedAvg)</li>
              </ul>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <h4 className="text-pink-400 font-medium mb-2 text-sm">Privacy-Enhancing Technologies</h4>
              <ul className="text-slate-300 text-xs space-y-1">
                <li>• Differential Privacy: Noise in gradients</li>
                <li>• Secure Aggregation: Encrypted sharing</li>
                <li>• Homomorphic Encryption: Compute on encrypted data</li>
                <li>• SMPC: Joint pattern matching</li>
              </ul>
            </div>
          </div>
        </div>
      </DeepDivePanel>

      {/* Explainability Architecture */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(3) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">4</span>
          Explainability: The Regulatory Non-Negotiable
        </h3>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-amber-400 font-medium mb-3 text-sm">ECOA / FCRA (US)</h4>
            <p className="text-slate-300 text-xs">
              Adverse action notices must explain why credit was denied. "The model said so" is not compliant.
            </p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-violet-400 font-medium mb-3 text-sm">GDPR Article 22 (EU)</h4>
            <p className="text-slate-300 text-xs">
              Right to meaningful information about automated decision-making logic. Explainability is law.
            </p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-pink-400 font-medium mb-3 text-sm">Explainability Methods</h4>
            <ul className="text-slate-300 text-xs space-y-1">
              <li>• <strong>SHAP:</strong> Global + per-prediction</li>
              <li>• <strong>LIME:</strong> Faster local approximations</li>
              <li>• <strong>Counterfactual:</strong> "If X was Y..."</li>
            </ul>
          </div>
        </div>
        
        <CodeBlock language="python" title="SHAP Explanation Example">
{`import shap

# Train explainer on background data
explainer = shap.TreeExplainer(xgb_model)

# Generate explanation for flagged transaction
shap_values = explainer.shap_values(transaction_features)

# Top contributing factors (for adverse action notice)
feature_impacts = sorted(
    zip(feature_names, shap_values[0]),
    key=lambda x: abs(x[1]), 
    reverse=True
)[:5]

# Example output:
# "This application was flagged due to:
#  1. Credit file age (36 months) inconsistent with stated age (45 years)
#  2. High velocity of recent credit inquiries (7 in 30 days)
#  3. Device fingerprint associated with 3 other declined applications
#  4. Application IP location 800 miles from stated address
#  5. Authorized user tradelines from unrelated primary accounts"`}
        </CodeBlock>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 4: APPLICATION
  // ============================================================================
  const ApplicationPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-pink-500 pl-6 py-2">
        <p className="text-pink-400 font-mono text-sm tracking-widest">PHASE 5: CONTEXTUALIZE & APPLY</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">Where do these principles apply—and where do they fail?</h2>
        <p className="text-slate-400 mt-2 italic">
          "Every axiom has a boundary. Know the boundary before you trust the axiom."
        </p>
      </div>

      {/* Application Contexts */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400 text-sm">1</span>
          Where Each Axiom Applies Best
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Axiom</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Best Application</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Primary Model</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Boundary Condition</th>
              </tr>
            </thead>
            <tbody className="text-slate-300">
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4 text-amber-400">1. Consistent History</td>
                <td className="py-3 px-4">Synthetic ID detection at onboarding</td>
                <td className="py-3 px-4">Rule-based + Credit bureau</td>
                <td className="py-3 px-4">Fails for legitimate thin-file consumers</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4 text-emerald-400">2. Behavioral Intent</td>
                <td className="py-3 px-4">ATO detection, cultivation-phase anomalies</td>
                <td className="py-3 px-4">LSTM/Transformer, Behavioral biometrics</td>
                <td className="py-3 px-4">Fails when fraudster mimics normal behavior</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4 text-cyan-400">3. Graph Scars</td>
                <td className="py-3 px-4">Fraud ring detection, piggybacking</td>
                <td className="py-3 px-4">GraphSAGE, GAT, Community detection</td>
                <td className="py-3 px-4">Fails when rings use each identifier once</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4 text-violet-400">4. Info Asymmetry</td>
                <td className="py-3 px-4">Deviation from baseline detection</td>
                <td className="py-3 px-4">XGBoost with velocity features</td>
                <td className="py-3 px-4">Fails for new accounts, ATO with full access</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4 text-pink-400">5. Delayed Ground Truth</td>
                <td className="py-3 px-4">Drift detection, proxy signal monitoring</td>
                <td className="py-3 px-4">PRODEM framework, DDM/ADWIN</td>
                <td className="py-3 px-4">Fails when proxy signals are themselves gamed</td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-red-400">6. Statistical Separability</td>
                <td className="py-3 px-4">All ML-based fraud detection</td>
                <td className="py-3 px-4">All supervised models</td>
                <td className="py-3 px-4">Fails when all other axioms fail simultaneously</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* The Cold Start Problem */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400 text-sm">2</span>
          The Cold Start Problem: When Axiom 4 Fails
        </h3>
        
        <p className="text-slate-300 mb-4">
          At onboarding, there is no behavioral history. Axiom 4 (Information Asymmetry) cannot help—there is no baseline to deviate from.
          The system must rely on other signals:
        </p>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-amber-400 font-medium mb-3 text-sm">Identity Verification Signals</h4>
            <ul className="text-slate-300 text-xs space-y-1">
              <li>• Document verification (Jumio, Onfido)</li>
              <li>• Biometric face matching</li>
              <li>• Knowledge-based authentication</li>
              <li>• eCBSV SSN verification</li>
            </ul>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-cyan-400 font-medium mb-3 text-sm">Device/Network Signals</h4>
            <ul className="text-slate-300 text-xs space-y-1">
              <li>• Device fingerprinting (ThreatMetrix)</li>
              <li>• IP geolocation analysis</li>
              <li>• VPN/Tor/Proxy detection</li>
              <li>• Browser characteristics</li>
            </ul>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-violet-400 font-medium mb-3 text-sm">Consortium Signals</h4>
            <ul className="text-slate-300 text-xs space-y-1">
              <li>• Plaid Beacon fraud reports</li>
              <li>• Cifas cross-platform flags</li>
              <li>• Early Warning Services</li>
              <li>• Credit bureau fraud alerts</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-4 p-4 bg-pink-900/20 border border-pink-700/30 rounded-lg">
          <p className="text-pink-300 text-sm">
            <strong>Population-level priors:</strong> When individual history is unavailable, use application velocity, 
            registration time patterns, and geographic risk profiles as baseline risk assessment.
          </p>
        </div>
      </div>

      {/* Consortium Data: The Network Effect */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400 text-sm">3</span>
          Consortium Data: The Network Effect No Single Institution Can Replicate
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-cyan-400 font-medium mb-3">Cifas (UK)</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-cyan-500">•</span>
                <span>750+ members across banking, telecoms, insurers, government</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-500">•</span>
                <span>National Fraud Database for real-time cross-sector sharing</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-500">•</span>
                <span>£2.1 billion in fraud losses prevented (2024)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-500">•</span>
                <span>Four-pillar standard of proof for case filing</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-violet-400 font-medium mb-3">US Equivalents</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-violet-500">•</span>
                <span><strong>Early Warning:</strong> Bank-owned consortium for deposit/ACH fraud</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500">•</span>
                <span><strong>Plaid Beacon:</strong> Fintech/bank consortium, synthetic ID, ATO</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500">•</span>
                <span><strong>Socure:</strong> 2,700+ customers, 2B+ identities, 150M outcomes/year</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500">•</span>
                <span><strong>Privacy-preserving:</strong> Tokenized PII, aggregate scores, encrypted exchange</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* When Everything Fails */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(3) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center text-red-400 text-sm">!</span>
          When All Axioms Fail: The Undetectable Fraud
        </h3>
        
        <p className="text-slate-300 mb-4">
          Consider the theoretical "perfect" synthetic identity:
        </p>
        
        <div className="bg-red-900/20 border border-red-700/30 rounded-lg p-5">
          <ul className="text-slate-300 text-sm space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-red-500">1.</span>
              <span><strong>Axiom 1 bypassed:</strong> Cultivated for 5+ years with consistent, age-appropriate history</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-500">2.</span>
              <span><strong>Axiom 2 bypassed:</strong> Patient behavior indistinguishable from legitimate thin-file consumer</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-500">3.</span>
              <span><strong>Axiom 3 bypassed:</strong> No shared infrastructure—each identifier used once, rapidly rotated</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-500">4.</span>
              <span><strong>Axiom 4 bypassed:</strong> Behavior consistent with established baseline</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-500">5.</span>
              <span><strong>Axiom 5 bypassed:</strong> No early warning signals triggered</span>
            </li>
          </ul>
          
          <div className="mt-4 p-3 bg-slate-900/50 rounded-lg">
            <p className="text-red-300 text-sm italic">
              "This is why 85-95% of synthetic identities evade traditional models. 
              The axioms guarantee detection is possible—but only if the fraudster violates at least one."
            </p>
          </div>
        </div>
        
        <div className="mt-4 p-4 bg-emerald-900/20 border border-emerald-700/30 rounded-lg">
          <p className="text-emerald-300 text-sm">
            <strong>The defense:</strong> Layer multiple axiom-based detections. Make it economically infeasible 
            to avoid all of them simultaneously. Consortium data raises the bar by sharing signals across institutional boundaries.
          </p>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 5: SYNTHESIS
  // ============================================================================
  const SynthesisPhase = () => {
    const quizQuestions = [
      {
        id: 'q1',
        question: "Why do 85-95% of synthetic identities evade traditional fraud models?",
        options: [
          "Traditional models lack computing power",
          "Synthetic identities appear indistinguishable from legitimate thin-file consumers during cultivation",
          "Banks don't share data with each other",
          "Machine learning doesn't work for fraud detection"
        ],
        correct: 1,
        explanation: "Synthetic identities cultivate for months to years with small purchases and timely payments—behavior identical to legitimate credit-building. Traditional models trained on transaction-level features cannot distinguish patient fraud from genuine thin-file consumers."
      },
      {
        id: 'q2',
        question: "Which model architecture best detects fraud rings that share devices and addresses?",
        options: [
          "XGBoost with tabular features",
          "LSTM for sequence modeling",
          "Graph Neural Networks (GNNs)",
          "Variational Autoencoders"
        ],
        correct: 2,
        explanation: "GNNs (like GraphSAGE, GAT) learn from both node features AND graph structure. Fraud rings create detectable graph patterns through shared infrastructure—edges connecting accounts that should not be connected. This is Axiom 3: Coordination Leaves Graph Scars."
      },
      {
        id: 'q3',
        question: "Why is oversampling (SMOTE) not always the best approach for fraud detection imbalance?",
        options: [
          "SMOTE is too computationally expensive",
          "Empirical evidence suggests Random Under-Sampling often outperforms SMOTE for fraud",
          "SMOTE only works for image classification",
          "Fraud detection doesn't have class imbalance"
        ],
        correct: 1,
        explanation: "Research shows Random Under-Sampling often outperforms SMOTE for fraud detection. Focal Loss and cost-sensitive learning may work better than synthetic minority generation. The key is experimentation rather than assuming SMOTE is always optimal."
      },
      {
        id: 'q4',
        question: "What is the primary purpose of the PRODEM framework in fraud detection?",
        options: [
          "To generate synthetic training data",
          "To predict when the primary fraud model will make errors without requiring immediate ground truth",
          "To encrypt transaction data",
          "To speed up model inference"
        ],
        correct: 1,
        explanation: "PRODEM addresses delayed ground truth (Axiom 5) by using a meta-model that predicts when the primary fraud model will err. It monitors proxy metrics—prediction drift, feature distribution changes, confidence calibration—when labels are unavailable."
      },
      {
        id: 'q5',
        question: "Why is explainability non-negotiable in production fraud detection systems?",
        options: [
          "It makes the model faster",
          "Regulations (ECOA, FCRA, GDPR Article 22) require explanation of automated decisions",
          "Explainability improves model accuracy",
          "It's only needed for research papers"
        ],
        correct: 1,
        explanation: "ECOA and FCRA require adverse action notices explaining credit denials. GDPR Article 22 mandates meaningful information about automated decision-making logic. 'The model said so' is not legally compliant. SHAP, LIME, and counterfactual explanations are regulatory necessities."
      },
      {
        id: 'q6',
        question: "What happens when Axiom 4 (Information Asymmetry) fails at account onboarding?",
        options: [
          "The system shuts down",
          "There is no behavioral baseline to deviate from—must use identity verification, device signals, and consortium data",
          "The account is automatically approved",
          "Graph analysis takes over completely"
        ],
        correct: 1,
        explanation: "At onboarding, there is no behavioral history—no baseline for deviation detection. The system must rely on identity verification (document, biometric), device/network signals (fingerprint, geolocation, proxy detection), and consortium data (Plaid Beacon, Cifas) instead."
      }
    ];

    const handleAnswer = (questionId, answerIndex) => {
      setQuizAnswers(prev => ({ ...prev, [questionId]: answerIndex }));
    };

    const calculateScore = () => {
      let correct = 0;
      quizQuestions.forEach(q => {
        if (quizAnswers[q.id] === q.correct) correct++;
      });
      return correct;
    };

    return (
      <div className="space-y-8">
        <div className="border-l-4 border-indigo-500 pl-6 py-2">
          <p className="text-indigo-400 font-mono text-sm tracking-widest">PHASE 6: SYNTHESIS</p>
          <h2 className="text-3xl font-serif text-slate-100 mt-2">Test Your Understanding</h2>
          <p className="text-slate-400 mt-2 italic">
            "Understanding is not proven by recitation, but by reconstruction."
          </p>
        </div>

        {/* Quiz Section */}
        <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h3 className="text-xl font-semibold text-slate-100 mb-6">First Principles Assessment</h3>
          
          <div className="space-y-6">
            {quizQuestions.map((q, idx) => (
              <div key={q.id} className="bg-slate-900/50 rounded-lg p-5">
                <p className="text-slate-200 font-medium mb-4">
                  <span className="text-indigo-400 mr-2">{idx + 1}.</span>
                  {q.question}
                </p>
                
                <div className="space-y-2">
                  {q.options.map((option, optIdx) => (
                    <button
                      key={optIdx}
                      onClick={() => handleAnswer(q.id, optIdx)}
                      disabled={showResults}
                      className={`w-full text-left p-3 rounded-lg border transition-all ${
                        quizAnswers[q.id] === optIdx
                          ? showResults
                            ? optIdx === q.correct
                              ? 'border-emerald-500 bg-emerald-900/30 text-emerald-200'
                              : 'border-red-500 bg-red-900/30 text-red-200'
                            : 'border-indigo-500 bg-indigo-900/30 text-indigo-200'
                          : showResults && optIdx === q.correct
                            ? 'border-emerald-500 bg-emerald-900/20 text-emerald-300'
                            : 'border-slate-700 hover:border-slate-600 text-slate-300'
                      }`}
                    >
                      <span className="text-slate-500 mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                      {option}
                    </button>
                  ))}
                </div>
                
                {showResults && (
                  <div className={`mt-4 p-3 rounded-lg ${
                    quizAnswers[q.id] === q.correct 
                      ? 'bg-emerald-900/20 border border-emerald-700/30' 
                      : 'bg-amber-900/20 border border-amber-700/30'
                  }`}>
                    <p className={`text-sm ${quizAnswers[q.id] === q.correct ? 'text-emerald-300' : 'text-amber-300'}`}>
                      {q.explanation}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
          
          <div className="mt-6 flex justify-between items-center">
            <button
              onClick={() => setShowResults(true)}
              disabled={Object.keys(quizAnswers).length < quizQuestions.length}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                Object.keys(quizAnswers).length < quizQuestions.length
                  ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-500'
              }`}
            >
              Check Answers
            </button>
            
            {showResults && (
              <div className="text-right">
                <p className="text-2xl font-bold text-indigo-400">
                  {calculateScore()} / {quizQuestions.length}
                </p>
                <p className="text-slate-400 text-sm">
                  {calculateScore() === quizQuestions.length 
                    ? "Perfect! You've internalized the axioms." 
                    : calculateScore() >= 4 
                      ? "Strong understanding. Review the failures." 
                      : "Revisit the axioms and mechanisms."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* The Irreducible Core Summary */}
        <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h3 className="text-xl font-semibold text-slate-100 mb-6">The Irreducible Core</h3>
          
          <div className="space-y-4">
            {[
              { axiom: "Identity Requires Consistent History", implication: "Synthetic identities are born fully formed—detect the absence of childhood" },
              { axiom: "Behavior Encodes Intent", implication: "Different goals leave different tracks—build sequence models for behavioral signatures" },
              { axiom: "Coordination Leaves Graph Scars", implication: "Fraud rings share infrastructure—GNNs see what tabular models cannot" },
              { axiom: "Information Asymmetry Favors the Defender", implication: "The fraudster carries an incomplete map—deviation from baseline is detectable" },
              { axiom: "Delayed Ground Truth Demands Proxy Signals", implication: "The label arrives after the wound—monitor proxy metrics when labels are unavailable" },
              { axiom: "Statistical Separability Enables Classification", implication: "The other axioms guarantee separation exists—feature engineering surfaces it" }
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-4 p-4 bg-slate-900/50 rounded-lg">
                <span className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold flex-shrink-0">
                  {idx + 1}
                </span>
                <div>
                  <p className="text-slate-200 font-medium">{item.axiom}</p>
                  <p className="text-slate-400 text-sm mt-1">→ {item.implication}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-indigo-900/20 border border-indigo-700/30 rounded-lg text-center">
            <p className="text-indigo-300 italic">
              "Remove any axiom, and a category of attack slips through unseen."
            </p>
            <p className="text-slate-400 text-sm mt-2">
              The fraudster who evades all six is undetectable. The defense is layering—make it economically infeasible to violate none.
            </p>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // RENDER ACTIVE PHASE
  // ============================================================================
  const renderPhase = () => {
    switch (activePhase) {
      case 0: return <BaselinePhase />;
      case 1: return <AssumptionsPhase />;
      case 2: return <AxiomsPhase />;
      case 3: return <MechanismsPhase />;
      case 4: return <ApplicationPhase />;
      case 5: return <SynthesisPhase />;
      default: return <BaselinePhase />;
    }
  };

  // ============================================================================
  // MAIN RENDER
  // ============================================================================
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="mb-12">
          <div className="flex items-center justify-between mb-8">
            {onBack && (
              <button
                onClick={onBack}
                className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors"
              >
                <span>←</span>
                <span>Back</span>
              </button>
            )}
            <div className="text-right">
              <span className="text-xs text-slate-500">For AI Architects & Fraud Analysts</span>
            </div>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-serif text-slate-100 mb-4">
            Identity Fraud Detection
          </h1>
          <p className="text-xl text-slate-400 mb-2">
            A First Principles Deep Dive
          </p>
          <p className="text-slate-500 italic">
            "The thief wears a stolen face. The system must see the seam."
          </p>
        </header>

        {/* Phase Navigation */}
        <nav className="mb-12">
          <div className="flex flex-wrap gap-2 md:gap-4 justify-center">
            {phases.map((phase) => (
              <button
                key={phase.id}
                onClick={() => setActivePhase(phase.id)}
                className={`px-4 py-3 rounded-lg border transition-all duration-300 flex items-center gap-2 ${
                  activePhase === phase.id
                    ? `bg-${phase.color}-500/20 border-${phase.color}-500/50 text-${phase.color}-400`
                    : 'bg-slate-800/50 border-slate-700/50 text-slate-400 hover:border-slate-600'
                }`}
                style={activePhase === phase.id ? {
                  backgroundColor: `rgba(var(--${phase.color}-500), 0.2)`,
                  borderColor: `rgba(var(--${phase.color}-500), 0.5)`
                } : {}}
              >
                <span className="text-lg">{phase.icon}</span>
                <div className="text-left">
                  <div className="text-xs text-slate-500">{phase.name}</div>
                  <div className="text-sm font-medium">{phase.label}</div>
                </div>
              </button>
            ))}
          </div>
        </nav>

        {/* Active Phase Content */}
        <main className="mb-16">
          {renderPhase()}
        </main>

        {/* Footer with Resources */}
        <footer className="border-t border-slate-800 pt-12">
          <div className="bg-slate-800/30 rounded-xl p-8 border border-slate-700/30">
            <h3 className="text-xl font-semibold text-slate-100 mb-6 text-center">
              📚 Reference Documentation
            </h3>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Core Topics */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-amber-400 border-b border-amber-500/30 pb-2">🎯 Core Concepts</h4>
                <div className="space-y-2">
                  <ReferenceLink section="Fraud Vectors" anchor="seven-attack-vectors" tooltip="Synthetic, ATO, rings, cross-sector" className="block w-full text-sm">
                    Attack Vector Taxonomy
                  </ReferenceLink>
                  <ReferenceLink section="Axioms" anchor="six-axioms" tooltip="The irreducible truths of identity fraud detection" className="block w-full text-sm">
                    Detection Axioms
                  </ReferenceLink>
                  <ReferenceLink section="Architecture" anchor="two-stage-detection" tooltip="Real-time + complex analysis pipeline" className="block w-full text-sm">
                    Production Architecture
                  </ReferenceLink>
                </div>
              </div>

              {/* Advanced Topics */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-violet-400 border-b border-violet-500/30 pb-2">🧠 Advanced</h4>
                <div className="space-y-2">
                  <ReferenceLink section="GNN" anchor="graph-neural-networks" tooltip="GraphSAGE, GAT, fraud ring detection" className="block w-full text-sm">
                    Graph Neural Networks
                  </ReferenceLink>
                  <ReferenceLink section="Federated" anchor="federated-learning" tooltip="Cross-institutional detection without data sharing" className="block w-full text-sm">
                    Federated Learning
                  </ReferenceLink>
                  <ReferenceLink section="Explainability" anchor="shap-explainability" tooltip="ECOA, FCRA, GDPR compliance" className="block w-full text-sm">
                    Explainability & Compliance
                  </ReferenceLink>
                </div>
              </div>

              {/* Technology Stack */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-emerald-400 border-b border-emerald-500/30 pb-2">🛠️ Implementation</h4>
                <div className="space-y-2">
                  <ReferenceLink section="Stack" anchor="technology-stack" tooltip="Kafka, Flink, Neo4j, Triton recommendations" className="block w-full text-sm">
                    Technology Stack
                  </ReferenceLink>
                  <ReferenceLink section="Consortium" anchor="consortium-integration" tooltip="Cifas, Plaid Beacon, Early Warning" className="block w-full text-sm">
                    Consortium Integration
                  </ReferenceLink>
                  <ReferenceLink section="HITL" anchor="human-in-the-loop" tooltip="Active learning, analyst workflows" className="block w-full text-sm">
                    Human-in-the-Loop Design
                  </ReferenceLink>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-700/30 text-center">
              <p className="text-slate-400 text-sm italic">
                "The synthetic identity is more patient than your model's training window."
              </p>
              <p className="text-slate-500 text-xs mt-2">
                Layer multiple axiom-based detections. Make evasion economically infeasible.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default IdentityFraudFirstPrinciplesGuide;
