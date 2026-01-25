import React, { useState, useEffect } from 'react';

// ============================================================================
// FIRST PRINCIPLES DEEP DIVE: ENTERPRISE BANKING FRAUD DETECTION
// A recursive exploration from surface knowledge to irreducible axioms
// For AI Architects, Fraud Analysts, and System Designers
// ============================================================================
//
// "The drop that enters the sea does not vanish—it becomes the sea."
//
// Here we trace the architecture of deception at scale:
// $17 billion in account takeover losses, $3.3 billion in synthetic identities,
// deepfakes that clone voices from three seconds of audio.
// The fraudster shapes water. The defender must learn the grammar of flow.
//
// ============================================================================

// GitHub URL for companion markdown document
const COMPANION_MD_BASE_URL = 'https://github.com/rajnishkhatri/ml-fraud-react/blob/main/docs/banking-fraud-first-principles-companion.md';

// Supplementary deep dive URLs
const SUPPLEMENTARY_URLS = {
  graphsage: 'https://github.com/rajnishkhatri/ml-fraud-react/blob/main/docs/supplementaryExplanations/01_graphsage_fraud_detection.md',
  transformers: 'https://github.com/rajnishkhatri/ml-fraud-react/blob/main/docs/supplementaryExplanations/02_shap_explainability.md',
  syntheticIdentity: 'https://github.com/rajnishkhatri/ml-fraud-react/blob/main/docs/banking-fraud-first-principles-companion.md#3-the-synthetic-identity-paradox-building-a-person-from-pieces',
  evaluationMetrics: 'https://github.com/rajnishkhatri/ml-fraud-react/blob/main/docs/evaluation-metrics-bopis-boris-deep-dive.md',
  regulatoryCompliance: 'https://github.com/rajnishkhatri/ml-fraud-react/blob/main/docs/banking-fraud-first-principles-companion.md#sr-11-7-model-risk-management',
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
const SupplementaryLink = ({ docKey, anchor, children, tooltip, className = "" }) => {
  const baseUrl = SUPPLEMENTARY_URLS[docKey] || '';
  const url = `${baseUrl}${anchor ? `#${anchor}` : ''}`;

  return (
    <div className="group relative inline-block">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border border-amber-600/50 bg-amber-900/20 text-amber-300 hover:text-amber-100 hover:border-amber-500 transition-all duration-200 hover:bg-amber-800/30 ${className}`}
        title={tooltip || `Deep Dive: ${docKey}`}
      >
        <span className="text-xs">🔬</span>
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

// Expandable Deep Dive Panel Component
const DeepDivePanel = ({ title, icon, color = "amber", defaultExpanded = false, children }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const colorClasses = {
    amber: {
      border: 'border-amber-500/50',
      bg: 'bg-amber-900/20',
      text: 'text-amber-400',
      hoverBg: 'hover:bg-amber-900/30',
      headerBg: 'bg-amber-900/30',
    },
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
    rose: {
      border: 'border-rose-500/50',
      bg: 'bg-rose-900/20',
      text: 'text-rose-400',
      hoverBg: 'hover:bg-rose-900/30',
      headerBg: 'bg-rose-900/30',
    },
  };

  const styles = colorClasses[color] || colorClasses.amber;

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

// Mermaid Diagram Component
const MermaidDiagram = ({ title, diagram, description }) => (
  <div className="bg-slate-900/50 rounded-xl p-6 border border-slate-700/50">
    <h4 className="text-lg font-medium text-amber-400 mb-2">{title}</h4>
    {description && <p className="text-slate-400 text-sm mb-4">{description}</p>}
    <div className="bg-slate-950 rounded-lg p-4 font-mono text-xs text-slate-300 overflow-x-auto">
      <pre>{diagram}</pre>
    </div>
  </div>
);

// Axiom Card Component
const AxiomCard = ({ number, title, statement, stopCriterion, confidence, evidence, implications, onToggle, isExpanded }) => (
  <div className="bg-slate-800/50 rounded-xl border border-violet-500/30 overflow-hidden">
    <button
      onClick={onToggle}
      className="w-full px-6 py-4 flex items-center justify-between bg-violet-900/20 hover:bg-violet-900/30 transition-colors"
    >
      <div className="flex items-center gap-4">
        <span className="w-10 h-10 rounded-full bg-violet-500/30 flex items-center justify-center text-violet-300 font-bold">
          {number}
        </span>
        <div className="text-left">
          <h4 className="text-violet-300 font-semibold">{title}</h4>
          <p className="text-slate-400 text-sm italic">"{statement}"</p>
        </div>
      </div>
      <span className={`text-violet-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
        ▼
      </span>
    </button>
    
    {isExpanded && (
      <div className="px-6 py-4 space-y-4 border-t border-violet-500/20">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-3">
            <p className="text-xs text-slate-500 uppercase tracking-wide">Stopping Criterion</p>
            <p className="text-slate-300 text-sm mt-1">{stopCriterion}</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3">
            <p className="text-xs text-slate-500 uppercase tracking-wide">Confidence</p>
            <p className={`text-sm mt-1 font-medium ${confidence === 'High' ? 'text-emerald-400' : confidence === 'Medium' ? 'text-amber-400' : 'text-rose-400'}`}>
              {confidence}
            </p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3">
            <p className="text-xs text-slate-500 uppercase tracking-wide">Evidence</p>
            <p className="text-slate-300 text-sm mt-1">{evidence}</p>
          </div>
        </div>
        <div className="bg-slate-900/50 rounded-lg p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">System Implications</p>
          <ul className="text-slate-300 text-sm space-y-2">
            {implications.map((impl, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-violet-400">→</span>
                {impl}
              </li>
            ))}
          </ul>
        </div>
      </div>
    )}
  </div>
);

// WhyChain Component for recursive questioning
const WhyChain = ({ claim, chain, onToggle, isExpanded }) => (
  <div className="bg-slate-800/40 rounded-lg border border-cyan-500/30 overflow-hidden">
    <button
      onClick={onToggle}
      className="w-full px-4 py-3 flex items-center justify-between hover:bg-cyan-900/20 transition-colors"
    >
      <span className="text-cyan-300 text-sm font-medium">{claim}</span>
      <span className={`text-cyan-400 text-xs transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
        ▼
      </span>
    </button>
    
    {isExpanded && (
      <div className="px-4 py-3 border-t border-cyan-500/20 font-mono text-xs">
        {chain.map((item, i) => (
          <div key={i} className="flex items-start gap-2 py-1" style={{ paddingLeft: `${i * 16}px` }}>
            <span className="text-cyan-500">└─</span>
            <span className="text-slate-300">Why? → </span>
            <span className={item.isAxiom ? 'text-violet-400 font-semibold' : 'text-slate-400'}>
              {item.answer}
              {item.isAxiom && <span className="ml-2 text-violet-300">[AXIOM]</span>}
            </span>
          </div>
        ))}
      </div>
    )}
  </div>
);

const BankingFraudFirstPrinciplesGuide = ({ onBack }) => {
  const [activePhase, setActivePhase] = useState(0);
  const [expandedAxioms, setExpandedAxioms] = useState({});
  const [expandedWhyChains, setExpandedWhyChains] = useState({});
  const [quizAnswers, setQuizAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [animatedItems, setAnimatedItems] = useState([]);
  
  // Staggered animation effect
  useEffect(() => {
    setAnimatedItems([]);
    for (let i = 0; i < 20; i++) {
      setTimeout(() => {
        setAnimatedItems(prev => [...prev, i]);
      }, i * 80);
    }
  }, [activePhase]);

  const phases = [
    { id: 0, name: 'BASELINE', label: 'What Is It?', icon: '◯', color: 'amber' },
    { id: 1, name: 'ASSUMPTIONS', label: 'Challenge Beliefs', icon: '◇', color: 'cyan' },
    { id: 2, name: 'AXIOMS', label: 'Drill to Truth', icon: '△', color: 'violet' },
    { id: 3, name: 'MECHANISMS', label: 'How It Works', icon: '□', color: 'emerald' },
    { id: 4, name: 'APPLICATION', label: 'Where It Applies', icon: '⬡', color: 'rose' },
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
        <h2 className="text-3xl font-serif text-slate-100 mt-2">What is Banking Fraud Detection at its most literal level?</h2>
        <p className="text-slate-400 mt-2 italic">
          "The thief pours water through the sieve. The defender must learn to read the absence."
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
              <h4 className="text-amber-400 font-medium mb-3">What Is Enterprise Banking Fraud?</h4>
              <p className="text-slate-300 leading-relaxed">
                Enterprise banking fraud is the systematic exploitation of financial systems through 
                <span className="text-amber-300"> identity manipulation</span>, 
                <span className="text-amber-300"> credential compromise</span>, and 
                <span className="text-amber-300"> transaction deception</span>—
                where the fraudster must appear legitimate enough to pass automated gates while 
                remaining invisible enough to avoid pattern detection.
              </p>
              <div className="mt-4 p-4 bg-slate-800/50 rounded-lg font-mono text-sm">
                <p className="text-slate-400">// The fundamental tension:</p>
                <p className="text-rose-300">FRAUDSTER GOAL: Appear normal, extract value</p>
                <p className="text-emerald-300">DEFENDER CONSTRAINT: Millisecond decisions at scale</p>
                <p className="text-violet-300">RESOLUTION: Behavioral deviation becomes the signal</p>
              </div>
            </div>
            
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-3 flex items-center justify-between">
                The Seven Fraud Rivers (What We Observe)
                <ReferenceLink
                  section="Part I: The Seven Rivers"
                  anchor="part-i-the-seven-rivers-of-banking-fraud"
                  tooltip="Detailed analysis of each fraud vector"
                >
                  Complete Analysis
                </ReferenceLink>
              </h4>
              <ul className="text-slate-300 space-y-3">
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Deepfake & Voice Clone:</strong> 3-second audio creates convincing executive
                    <p className="text-xs text-slate-400 mt-1">3,000% surge in 2023, $25M Arup incident</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Account Takeover (ATO):</strong> Credential theft + session hijacking
                    <p className="text-xs text-slate-400 mt-1">$17B projected losses by 2025, SIM swap up 1,055%</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Synthetic Identity:</strong> Real SSN + fabricated persona
                    <p className="text-xs text-slate-400 mt-1">95% evade onboarding, $3.3B US exposure</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Mobile Banking Trojans:</strong> On-device fraud bypassing location detection
                    <p className="text-xs text-slate-400 mt-1">196% explosion in 2024, ToxicPanda family</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Business Email Compromise:</strong> AI-generated deception at scale
                    <p className="text-xs text-slate-400 mt-1">$55B decade losses, 1,760% surge since 2022</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Money Mule Networks:</strong> Industrial-scale laundering infrastructure
                    <p className="text-xs text-slate-400 mt-1">High betweenness centrality, graph-detectable</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Dormant Account Activation:</strong> 300+ day sleeper accounts
                    <p className="text-xs text-slate-400 mt-1">17x higher reactivation transactions</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="space-y-4">
            {/* Visual: The Detection Landscape */}
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-4">The Detection Landscape</h4>
              <div className="relative">
                <svg viewBox="0 0 320 220" className="w-full h-56">
                  {/* Transaction Stream */}
                  <rect x="10" y="20" width="90" height="50" rx="8" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5,5" />
                  <text x="55" y="40" textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="bold">TRANSACTION</text>
                  <text x="55" y="52" textAnchor="middle" fill="#94a3b8" fontSize="7">500M/day</text>
                  <text x="55" y="62" textAnchor="middle" fill="#94a3b8" fontSize="7">&lt;100ms SLA</text>
                  
                  {/* Identity Layer */}
                  <rect x="115" y="20" width="90" height="50" rx="8" fill="none" stroke="#8b5cf6" strokeWidth="2" />
                  <text x="160" y="40" textAnchor="middle" fill="#a78bfa" fontSize="9" fontWeight="bold">IDENTITY</text>
                  <text x="160" y="52" textAnchor="middle" fill="#94a3b8" fontSize="7">Documents</text>
                  <text x="160" y="62" textAnchor="middle" fill="#94a3b8" fontSize="7">Biometrics</text>
                  
                  {/* Behavior Layer */}
                  <rect x="220" y="20" width="90" height="50" rx="8" fill="none" stroke="#10b981" strokeWidth="2" />
                  <text x="265" y="40" textAnchor="middle" fill="#34d399" fontSize="9" fontWeight="bold">BEHAVIOR</text>
                  <text x="265" y="52" textAnchor="middle" fill="#94a3b8" fontSize="7">Sequences</text>
                  <text x="265" y="62" textAnchor="middle" fill="#94a3b8" fontSize="7">Patterns</text>
                  
                  {/* ML Models */}
                  <rect x="65" y="95" width="80" height="45" rx="8" fill="#1e293b" stroke="#f43f5e" strokeWidth="2" />
                  <text x="105" y="112" textAnchor="middle" fill="#fb7185" fontSize="8" fontWeight="bold">ENSEMBLE</text>
                  <text x="105" y="124" textAnchor="middle" fill="#94a3b8" fontSize="7">XGBoost+GNN</text>
                  <text x="105" y="134" textAnchor="middle" fill="#94a3b8" fontSize="7">+Transformer</text>
                  
                  {/* Graph Analysis */}
                  <rect x="175" y="95" width="80" height="45" rx="8" fill="#1e293b" stroke="#06b6d4" strokeWidth="2" />
                  <text x="215" y="112" textAnchor="middle" fill="#22d3ee" fontSize="8" fontWeight="bold">GRAPH</text>
                  <text x="215" y="124" textAnchor="middle" fill="#94a3b8" fontSize="7">Network Links</text>
                  <text x="215" y="134" textAnchor="middle" fill="#94a3b8" fontSize="7">Ring Detection</text>
                  
                  {/* Decision Point */}
                  <polygon points="160,165 130,195 190,195" fill="none" stroke="#eab308" strokeWidth="2" />
                  <text x="160" y="185" textAnchor="middle" fill="#facc15" fontSize="8" fontWeight="bold">DECISION</text>
                  
                  {/* Connecting lines */}
                  <line x1="55" y1="70" x2="85" y2="95" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="160" y1="70" x2="125" y2="95" stroke="#8b5cf6" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="160" y1="70" x2="195" y2="95" stroke="#8b5cf6" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="265" y1="70" x2="235" y2="95" stroke="#10b981" strokeWidth="1" strokeDasharray="3,3" />
                  
                  <line x1="105" y1="140" x2="145" y2="165" stroke="#f43f5e" strokeWidth="1" />
                  <line x1="215" y1="140" x2="175" y2="165" stroke="#06b6d4" strokeWidth="1" />
                  
                  {/* Outcomes */}
                  <text x="90" y="212" textAnchor="middle" fill="#ef4444" fontSize="7">DECLINE</text>
                  <text x="160" y="212" textAnchor="middle" fill="#f59e0b" fontSize="7">REVIEW</text>
                  <text x="230" y="212" textAnchor="middle" fill="#22c55e" fontSize="7">APPROVE</text>
                </svg>
              </div>
              <p className="text-slate-400 text-sm mt-2 text-center italic">
                "The reed that is hollow carries the breath. The model that is layered carries the signal."
              </p>
            </div>
            
            {/* The Latency Constraint */}
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-3">The Latency Constraint</h4>
              <p className="text-slate-300 text-sm mb-3">
                Card authorization demands sub-100ms end-to-end decisions. The budget is merciless:
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-3 rounded-full bg-slate-700 overflow-hidden">
                    <div className="w-1/4 h-full bg-cyan-500"></div>
                  </div>
                  <span className="text-slate-400 text-xs">~25ms Network transit</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-3 rounded-full bg-slate-700 overflow-hidden">
                    <div className="w-1/3 h-full bg-violet-500"></div>
                  </div>
                  <span className="text-slate-400 text-xs">~30ms Feature lookup</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-3 rounded-full bg-slate-700 overflow-hidden">
                    <div className="w-2/5 h-full bg-amber-500"></div>
                  </div>
                  <span className="text-slate-400 text-xs">~40ms KYC/AML verification</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-3 rounded-full bg-slate-700 overflow-hidden">
                    <div className="w-1/5 h-full bg-emerald-500"></div>
                  </div>
                  <span className="text-slate-400 text-xs">~15-30ms ML inference</span>
                </div>
              </div>
              <div className="mt-4 p-3 bg-amber-900/20 border border-amber-700/30 rounded-lg">
                <p className="text-amber-300 text-sm font-mono">
                  Visa/Mastercard mandate: 100ms or the transaction times out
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
            <div className="text-3xl font-bold text-rose-400">$17B</div>
            <div className="text-sm text-slate-400 mt-1">ATO Losses by 2025</div>
            <div className="text-xs text-slate-500">Account takeover projected</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-amber-400">3,000%</div>
            <div className="text-sm text-slate-400 mt-1">Deepfake Surge</div>
            <div className="text-xs text-slate-500">2023 year-over-year</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-violet-400">95%</div>
            <div className="text-sm text-slate-400 mt-1">Synthetic ID Evasion</div>
            <div className="text-xs text-slate-500">At onboarding detection</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-emerald-400">0.12%</div>
            <div className="text-sm text-slate-400 mt-1">PayPal Fraud Rate</div>
            <div className="text-xs text-slate-500">vs 1.86% industry avg</div>
          </div>
        </div>
        
        <div className="mt-6 grid md:grid-cols-2 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-emerald-400 font-medium mb-2">Industry Leaders Performance</h4>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-500 text-xs">
                  <th className="text-left py-1">Organization</th>
                  <th className="text-right py-1">Detection Lift</th>
                  <th className="text-right py-1">FP Reduction</th>
                </tr>
              </thead>
              <tbody className="text-slate-300">
                <tr><td>JPMorgan Chase</td><td className="text-right text-emerald-400">25%</td><td className="text-right">95%</td></tr>
                <tr><td>Mastercard DI Pro</td><td className="text-right text-emerald-400">20-300%</td><td className="text-right">200%</td></tr>
                <tr><td>Visa VAAI</td><td className="text-right text-emerald-400">—</td><td className="text-right">85%</td></tr>
                <tr><td>DataVisor</td><td className="text-right text-emerald-400">52%→97%</td><td className="text-right">70%</td></tr>
              </tbody>
            </table>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-cyan-400 font-medium mb-2">Technology Investment</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-sm">Mastercard AI/Cyber (5yr)</span>
                <span className="text-cyan-400 font-bold">$7B</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-sm">Visa AI (decade)</span>
                <span className="text-cyan-400 font-bold">$3.3B</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-sm">JPMorgan $1.5B prevented</span>
                <span className="text-emerald-400 font-bold">annually</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* UML: Component Architecture Overview */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-sm">3</span>
          System Architecture (Component Diagram)
        </h3>
        
        <div className="bg-slate-900/50 rounded-xl p-6 border border-slate-700/50">
          <h4 className="text-lg font-medium text-amber-400 mb-2">Enterprise Fraud Detection Component Architecture</h4>
          <p className="text-slate-400 text-sm mb-4">High-level components showing the topology of agents, models, and integration layers</p>
          <div className="bg-slate-950 rounded-lg p-4 overflow-x-auto">
            <svg viewBox="0 0 820 480" className="w-full min-w-[700px]">
              {/* Row 1: Ingestion → Features → Models → Decision */}
              
              {/* Ingestion Layer */}
              <rect x="20" y="20" width="160" height="90" rx="8" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
              <text x="100" y="42" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="bold">INGESTION</text>
              <text x="40" y="62" fill="#94a3b8" fontSize="9">Transaction Events</text>
              <text x="40" y="76" fill="#94a3b8" fontSize="9">Account Events</text>
              <text x="40" y="90" fill="#94a3b8" fontSize="9">Device Signals</text>
              <rect x="115" y="55" width="55" height="45" rx="4" fill="#0f172a" stroke="#f59e0b" strokeWidth="1" />
              <text x="142" y="82" textAnchor="middle" fill="#fbbf24" fontSize="9">Kafka</text>
              
              {/* Arrow: Ingestion → Features */}
              <line x1="180" y1="65" x2="210" y2="65" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowGray)" />
              <text x="195" y="58" textAnchor="middle" fill="#64748b" fontSize="8">stream</text>
              
              {/* Feature Layer */}
              <rect x="220" y="20" width="150" height="90" rx="8" fill="#1e293b" stroke="#8b5cf6" strokeWidth="2" />
              <text x="295" y="42" textAnchor="middle" fill="#a78bfa" fontSize="12" fontWeight="bold">FEATURES</text>
              <rect x="235" y="52" width="55" height="24" rx="4" fill="#0f172a" stroke="#8b5cf6" strokeWidth="1" />
              <text x="262" y="68" textAnchor="middle" fill="#a78bfa" fontSize="9">Flink</text>
              <rect x="235" y="80" width="55" height="22" rx="4" fill="#0f172a" stroke="#22d3ee" strokeWidth="1" />
              <text x="262" y="94" textAnchor="middle" fill="#22d3ee" fontSize="8">Redis</text>
              <rect x="305" y="80" width="55" height="22" rx="4" fill="#0f172a" stroke="#22d3ee" strokeWidth="1" />
              <text x="332" y="94" textAnchor="middle" fill="#22d3ee" fontSize="8">Feast</text>
              
              {/* Arrow: Features → Models */}
              <line x1="370" y1="65" x2="400" y2="65" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowGray)" />
              <text x="385" y="58" textAnchor="middle" fill="#64748b" fontSize="8">features</text>
              
              {/* Model Layer */}
              <rect x="410" y="10" width="150" height="110" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
              <text x="485" y="32" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="bold">MODELS</text>
              <rect x="425" y="42" width="120" height="22" rx="4" fill="#0f172a" stroke="#10b981" strokeWidth="1" />
              <text x="485" y="57" textAnchor="middle" fill="#34d399" fontSize="9">Ensemble (XGBoost)</text>
              <rect x="425" y="68" width="120" height="22" rx="4" fill="#0f172a" stroke="#10b981" strokeWidth="1" />
              <text x="485" y="83" textAnchor="middle" fill="#34d399" fontSize="9">GNN (GraphSAGE)</text>
              <rect x="425" y="94" width="120" height="22" rx="4" fill="#0f172a" stroke="#10b981" strokeWidth="1" />
              <text x="485" y="109" textAnchor="middle" fill="#34d399" fontSize="9">Transformer</text>
              
              {/* Arrow: Models → Decision */}
              <line x1="560" y1="65" x2="590" y2="65" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowGray)" />
              <text x="575" y="58" textAnchor="middle" fill="#64748b" fontSize="8">scores</text>
              
              {/* Decision Layer */}
              <rect x="600" y="20" width="110" height="90" rx="8" fill="#1e293b" stroke="#eab308" strokeWidth="2" />
              <text x="655" y="42" textAnchor="middle" fill="#facc15" fontSize="12" fontWeight="bold">DECISION</text>
              <rect x="615" y="52" width="80" height="24" rx="4" fill="#0f172a" stroke="#eab308" strokeWidth="1" />
              <text x="655" y="68" textAnchor="middle" fill="#facc15" fontSize="9">Score Fusion</text>
              <rect x="615" y="80" width="80" height="22" rx="4" fill="#0f172a" stroke="#eab308" strokeWidth="1" />
              <text x="655" y="94" textAnchor="middle" fill="#facc15" fontSize="9">Rule Engine</text>
              
              {/* Arrow: Decision → Actions */}
              <line x1="655" y1="110" x2="655" y2="150" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowGray)" />
              
              {/* Row 2: Actions Layer */}
              <rect x="220" y="160" width="490" height="80" rx="8" fill="#1e293b" stroke="#f43f5e" strokeWidth="2" />
              <text x="465" y="182" textAnchor="middle" fill="#fb7185" fontSize="12" fontWeight="bold">ACTIONS</text>
              <text x="290" y="200" fill="#64748b" fontSize="8">high risk</text>
              <text x="620" y="200" fill="#64748b" fontSize="8">low risk</text>
              <rect x="250" y="208" width="90" height="28" rx="4" fill="#450a0a" stroke="#ef4444" strokeWidth="1" />
              <text x="295" y="226" textAnchor="middle" fill="#ef4444" fontSize="10">DECLINE</text>
              <rect x="380" y="208" width="110" height="28" rx="4" fill="#422006" stroke="#f59e0b" strokeWidth="1" />
              <text x="435" y="226" textAnchor="middle" fill="#f59e0b" fontSize="10">REVIEW QUEUE</text>
              <rect x="530" y="208" width="90" height="28" rx="4" fill="#052e16" stroke="#22c55e" strokeWidth="1" />
              <text x="575" y="226" textAnchor="middle" fill="#22c55e" fontSize="10">APPROVE</text>
              
              {/* Arrow: Actions (Queue) → Feedback */}
              <line x1="435" y1="240" x2="435" y2="280" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowGray)" />
              
              {/* Row 3: Feedback Loop */}
              <rect x="220" y="290" width="490" height="80" rx="8" fill="#1e293b" stroke="#06b6d4" strokeWidth="2" />
              <text x="465" y="312" textAnchor="middle" fill="#22d3ee" fontSize="12" fontWeight="bold">FEEDBACK LOOP</text>
              <rect x="250" y="325" width="100" height="28" rx="4" fill="#0f172a" stroke="#06b6d4" strokeWidth="1" />
              <text x="300" y="343" textAnchor="middle" fill="#22d3ee" fontSize="9">Human Review</text>
              <rect x="380" y="325" width="80" height="28" rx="4" fill="#0f172a" stroke="#06b6d4" strokeWidth="1" />
              <text x="420" y="343" textAnchor="middle" fill="#22d3ee" fontSize="9">Labels</text>
              <rect x="490" y="325" width="80" height="28" rx="4" fill="#0f172a" stroke="#06b6d4" strokeWidth="1" />
              <text x="530" y="343" textAnchor="middle" fill="#22d3ee" fontSize="9">Retrain</text>
              
              {/* Feedback arrow back to Models */}
              <path d="M530 370 L530 420 L485 420 L485 120" stroke="#06b6d4" strokeWidth="2" strokeDasharray="6,4" markerEnd="url(#arrowCyan)" />
              <text x="555" y="400" fill="#06b6d4" fontSize="8">continuous</text>
              <text x="555" y="412" fill="#06b6d4" fontSize="8">learning</text>
              
              {/* Arrow definitions */}
              <defs>
                <marker id="arrowGray" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L9,3 z" fill="#64748b" />
                </marker>
                <marker id="arrowCyan" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L9,3 z" fill="#06b6d4" />
                </marker>
              </defs>
            </svg>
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
          "A borrowed eye sees borrowed shapes. Question the lens before trusting the view."
        </p>
      </div>

      {/* Assumption Audit */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-sm">1</span>
          The Assumption Audit
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          {/* Explicit Assumptions */}
          <div className="space-y-4">
            <h4 className="text-cyan-400 font-medium">Explicit Assumptions (What we know we believe)</h4>
            
            <div className="bg-slate-900/50 rounded-lg p-4 border-l-2 border-cyan-500">
              <p className="text-slate-300 font-medium">A1: "More data improves fraud detection"</p>
              <p className="text-slate-400 text-sm mt-2">
                <span className="text-rose-400">Challenge:</span> Label lag (30-90 days for chargebacks) means 
                most "ground truth" arrives too late. PayPal discovered that active learning with 1,000 
                strategic samples outperforms 5,000+ random samples.
              </p>
            </div>
            
            <div className="bg-slate-900/50 rounded-lg p-4 border-l-2 border-cyan-500">
              <p className="text-slate-300 font-medium">A2: "Deep learning outperforms traditional ML"</p>
              <p className="text-slate-400 text-sm mt-2">
                <span className="text-rose-400">Challenge:</span> The IEEE-CIS Kaggle winner achieved AUC 0.9459 
                with XGBoost ensemble. Gradient boosting remains the production workhorse for 
                interpretability and latency constraints.
              </p>
            </div>
            
            <div className="bg-slate-900/50 rounded-lg p-4 border-l-2 border-cyan-500">
              <p className="text-slate-300 font-medium">A3: "Real-time scoring catches fraud"</p>
              <p className="text-slate-400 text-sm mt-2">
                <span className="text-rose-400">Challenge:</span> Dormant accounts activate after 300+ days. 
                Synthetic identities build credit for years before bust-out. Real-time is necessary 
                but insufficient—longitudinal pattern detection is equally critical.
              </p>
            </div>
          </div>
          
          {/* Hidden Assumptions */}
          <div className="space-y-4">
            <h4 className="text-rose-400 font-medium">Hidden Assumptions (What we don't know we believe)</h4>
            
            <div className="bg-slate-900/50 rounded-lg p-4 border-l-2 border-rose-500">
              <p className="text-slate-300 font-medium">H1: "Fraud is an individual actor problem"</p>
              <p className="text-slate-400 text-sm mt-2">
                <span className="text-emerald-400">Reality:</span> Organized rings dominate. JPMorgan's GNN 
                approach reduced AML false positives by 95% specifically because it models 
                <em> network relationships</em>, not isolated transactions.
              </p>
            </div>
            
            <div className="bg-slate-900/50 rounded-lg p-4 border-l-2 border-rose-500">
              <p className="text-slate-300 font-medium">H2: "Identity verification equals fraud prevention"</p>
              <p className="text-slate-400 text-sm mt-2">
                <span className="text-emerald-400">Reality:</span> 95% of synthetic identities pass onboarding. 
                The documents are real (SSNs from children/deceased). The identity is fabricated. 
                Verification checks the document, not the coherence of the persona.
              </p>
            </div>
            
            <div className="bg-slate-900/50 rounded-lg p-4 border-l-2 border-rose-500">
              <p className="text-slate-300 font-medium">H3: "Explainability is a nice-to-have"</p>
              <p className="text-slate-400 text-sm mt-2">
                <span className="text-emerald-400">Reality:</span> CFPB Circular 2022-03 requires specific 
                adverse action reasons. "The technology is too complicated" is explicitly rejected 
                as a compliance defense. Black-box models are legally prohibited for regulated decisions.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* The Ladder of Inference */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-sm">2</span>
          The Ladder of Inference: How Beliefs Form
        </h3>
        
        <div className="bg-slate-900/50 rounded-lg p-6">
          <div className="relative">
            <svg viewBox="0 0 400 300" className="w-full h-72">
              {/* Ladder rungs */}
              <rect x="100" y="20" width="200" height="35" rx="4" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="2" />
              <text x="200" y="42" textAnchor="middle" fill="#c4b5fd" fontSize="10">CONCLUSIONS: "Transaction is fraud"</text>
              
              <rect x="100" y="65" width="200" height="35" rx="4" fill="#1e1b4b" stroke="#7c3aed" strokeWidth="2" />
              <text x="200" y="87" textAnchor="middle" fill="#a78bfa" fontSize="10">ASSUMPTIONS: Deviation = malicious</text>
              
              <rect x="100" y="110" width="200" height="35" rx="4" fill="#1e1b4b" stroke="#6366f1" strokeWidth="2" />
              <text x="200" y="132" textAnchor="middle" fill="#818cf8" fontSize="10">INTERPRETATION: This is unusual</text>
              
              <rect x="100" y="155" width="200" height="35" rx="4" fill="#1e1b4b" stroke="#4f46e5" strokeWidth="2" />
              <text x="200" y="177" textAnchor="middle" fill="#6366f1" fontSize="10">SELECTED DATA: High amount, new device</text>
              
              <rect x="100" y="200" width="200" height="35" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="2" />
              <text x="200" y="222" textAnchor="middle" fill="#94a3b8" fontSize="10">OBSERVABLE DATA: All transaction fields</text>
              
              {/* Arrows */}
              <path d="M200 55 L200 65" stroke="#8b5cf6" strokeWidth="2" markerEnd="url(#arrowUp)" />
              <path d="M200 100 L200 110" stroke="#7c3aed" strokeWidth="2" markerEnd="url(#arrowUp)" />
              <path d="M200 145 L200 155" stroke="#6366f1" strokeWidth="2" markerEnd="url(#arrowUp)" />
              <path d="M200 190 L200 200" stroke="#4f46e5" strokeWidth="2" markerEnd="url(#arrowUp)" />
              
              <defs>
                <marker id="arrowUp" markerWidth="10" markerHeight="10" refX="5" refY="10" orient="auto">
                  <path d="M0,10 L5,0 L10,10" fill="none" stroke="#8b5cf6" strokeWidth="1" />
                </marker>
              </defs>
              
              {/* Question marks */}
              <text x="320" y="42" fill="#f43f5e" fontSize="12">← Is this valid?</text>
              <text x="320" y="87" fill="#f43f5e" fontSize="12">← What about edge cases?</text>
              <text x="320" y="132" fill="#f43f5e" fontSize="12">← What's "normal"?</text>
              <text x="320" y="177" fill="#f43f5e" fontSize="12">← What was ignored?</text>
              
              {/* Reflexive loop */}
              <path d="M100 37 Q50 37 50 120 Q50 200 100 217" fill="none" stroke="#22d3ee" strokeWidth="2" strokeDasharray="5,5" />
              <text x="30" y="130" fill="#22d3ee" fontSize="9" transform="rotate(-90, 30, 130)">Reflexive loop</text>
            </svg>
          </div>
          <p className="text-slate-400 text-sm mt-4 text-center">
            "Each rung of the ladder hides an assumption. The model climbs; the analyst must descend to inspect each step."
          </p>
        </div>
      </div>

      {/* Analogy vs First Principles */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-sm">3</span>
          Reasoning by Analogy vs. First Principles
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-rose-900/20 rounded-lg p-5 border border-rose-500/30">
            <h4 className="text-rose-400 font-medium mb-3">❌ Reasoning by Analogy</h4>
            <p className="text-slate-300 text-sm mb-3">
              "PayPal uses GNNs, so we should use GNNs."
            </p>
            <ul className="text-slate-400 text-sm space-y-2">
              <li>• Copies solutions without understanding context</li>
              <li>• Ignores PayPal's 3-graph architecture (real-time, interactive, analytics)</li>
              <li>• Misses that their 0.12% rate required 15+ years of iteration</li>
              <li>• Doesn't question whether your graph density supports GNN learning</li>
            </ul>
          </div>
          
          <div className="bg-emerald-900/20 rounded-lg p-5 border border-emerald-500/30">
            <h4 className="text-emerald-400 font-medium mb-3">✓ Reasoning from First Principles</h4>
            <p className="text-slate-300 text-sm mb-3">
              "What makes fraud detectable in our specific context?"
            </p>
            <ul className="text-slate-400 text-sm space-y-2">
              <li>• What signals do we actually have access to?</li>
              <li>• What is our graph density? (If sparse, GNNs may underperform)</li>
              <li>• What are our latency constraints?</li>
              <li>• What regulatory requirements constrain model choice?</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-amber-900/20 border border-amber-500/30 rounded-lg">
          <p className="text-amber-300 text-sm">
            <strong>The SpaceX Analogy:</strong> Battery packs cost $600/kWh. "That's what they cost" (analogy). 
            Raw materials: $80/kWh (first principles). The 7.5x gap is where innovation happens. 
            In fraud detection, the gap is where you question what "industry standard" actually means for your institution.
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
        <h2 className="text-3xl font-serif text-slate-100 mt-2">What irreducible truths remain when all assumptions fall away?</h2>
        <p className="text-slate-400 mt-2 italic">
          "Crush the grape completely. What remains is wine, and wine does not lie."
        </p>
      </div>

      {/* Recursive Why Chains */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 text-sm">1</span>
          The Recursive Why Chains
        </h3>
        
        <div className="space-y-4">
          <WhyChain
            claim="Why do GNNs detect fraud rings that transaction-level models miss?"
            chain={[
              { answer: "Because they model relationships, not just transactions" },
              { answer: "Because fraud rings share resources (devices, IPs, addresses)" },
              { answer: "Because sharing resources is economically efficient for criminals" },
              { answer: "Because physical resources (bodies, locations) are scarce constraints", isAxiom: true },
            ]}
            onToggle={() => toggleWhyChain('gnn')}
            isExpanded={expandedWhyChains['gnn']}
          />
          
          <WhyChain
            claim="Why do 95% of synthetic identities evade onboarding detection?"
            chain={[
              { answer: "Because the documents pass verification checks" },
              { answer: "Because the SSNs are real (children, elderly, deceased)" },
              { answer: "Because verification systems check document validity, not persona coherence" },
              { answer: "Because identity is inherently unfalsifiable at a point in time", isAxiom: true },
            ]}
            onToggle={() => toggleWhyChain('synthetic')}
            isExpanded={expandedWhyChains['synthetic']}
          />
          
          <WhyChain
            claim="Why must fraud detection operate under 100ms latency?"
            chain={[
              { answer: "Because card networks mandate real-time authorization" },
              { answer: "Because merchants cannot hold customers waiting for decisions" },
              { answer: "Because customer experience directly impacts revenue" },
              { answer: "Because economic systems optimize for transaction velocity", isAxiom: true },
            ]}
            onToggle={() => toggleWhyChain('latency')}
            isExpanded={expandedWhyChains['latency']}
          />
          
          <WhyChain
            claim="Why does behavioral analysis outperform rule-based systems?"
            chain={[
              { answer: "Because fraudsters adapt to known rules" },
              { answer: "Because rule publication creates an adversarial information asymmetry" },
              { answer: "Because defenders cannot hide rules while fraudsters can hide tactics" },
              { answer: "Because information asymmetry favors the hidden party", isAxiom: true },
            ]}
            onToggle={() => toggleWhyChain('behavioral')}
            isExpanded={expandedWhyChains['behavioral']}
          />
        </div>
      </div>

      {/* The Five Axioms */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 text-sm">2</span>
          The Five Axioms of Banking Fraud Detection
        </h3>
        
        <div className="space-y-4">
          <AxiomCard
            number={1}
            title="The Constraint Axiom"
            statement="All fraud requires resource expenditure that creates observable traces."
            stopCriterion="Physical law—value transfer requires action"
            confidence="High"
            evidence="Mule networks, device sharing, IP clustering"
            implications={[
              "Graph analysis detects shared resources across accounts",
              "Velocity features capture resource reuse patterns",
              "Address/device clustering reveals fraud rings",
            ]}
            onToggle={() => toggleAxiom(1)}
            isExpanded={expandedAxioms[1]}
          />
          
          <AxiomCard
            number={2}
            title="The Asymmetry Axiom"
            statement="The defender sees both sides; the attacker sees only their half."
            stopCriterion="Information theory—access determines knowledge"
            confidence="High"
            evidence="Behavioral biometrics, historical patterns, network position"
            implications={[
              "Feature engineering leverages historical behavior profiles",
              "Deviation from personal baseline is primary signal",
              "Cross-merchant consortiums multiply information advantage",
            ]}
            onToggle={() => toggleAxiom(2)}
            isExpanded={expandedAxioms[2]}
          />
          
          <AxiomCard
            number={3}
            title="The Adaptation Axiom"
            statement="Fraudsters evolve faster than static rules; only learning systems maintain parity."
            stopCriterion="Evolutionary dynamics—selection pressure"
            confidence="High"
            evidence="Rule decay rates, concept drift, 3,000% deepfake surge"
            implications={[
              "Continuous retraining pipelines are mandatory",
              "Champion-challenger frameworks enable safe evolution",
              "Drift detection triggers automated response",
            ]}
            onToggle={() => toggleAxiom(3)}
            isExpanded={expandedAxioms[3]}
          />
          
          <AxiomCard
            number={4}
            title="The Explainability Axiom"
            statement="Regulatory environments require decisions to be justified; opacity is non-compliant."
            stopCriterion="Legal requirement—SR 11-7, CFPB 2022-03"
            confidence="High"
            evidence="Adverse action requirements, model risk management mandates"
            implications={[
              "SHAP/LIME integration is architecturally required",
              "Black-box models are prohibited for regulated decisions",
              "Audit trails must be comprehensive and immutable",
            ]}
            onToggle={() => toggleAxiom(4)}
            isExpanded={expandedAxioms[4]}
          />
          
          <AxiomCard
            number={5}
            title="The Human Loop Axiom"
            statement="Edge cases require human judgment; automation without oversight accumulates error."
            stopCriterion="Computational limits—novel patterns exceed training"
            confidence="High"
            evidence="Active learning gains, analyst override patterns, SAR requirements"
            implications={[
              "Tiered decision flows with human queues are essential",
              "Analyst feedback must flow to retraining pipelines",
              "Override tracking identifies model blind spots",
            ]}
            onToggle={() => toggleAxiom(5)}
            isExpanded={expandedAxioms[5]}
          />
        </div>
      </div>

      {/* Aristotle's Criteria */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 text-sm">3</span>
          Validation: Aristotle's Criteria for First Principles
        </h3>
        
        <div className="grid md:grid-cols-5 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-2xl mb-2">✓</div>
            <h4 className="text-violet-400 font-medium text-sm">TRUE</h4>
            <p className="text-slate-400 text-xs mt-1">Corresponds to observable reality</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-2xl mb-2">✓</div>
            <h4 className="text-violet-400 font-medium text-sm">PRIMARY</h4>
            <p className="text-slate-400 text-xs mt-1">Cannot derive from anything simpler</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-2xl mb-2">✓</div>
            <h4 className="text-violet-400 font-medium text-sm">INDEMONSTRABLE</h4>
            <p className="text-slate-400 text-xs mt-1">Proof requires circular logic</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-2xl mb-2">✓</div>
            <h4 className="text-violet-400 font-medium text-sm">BETTER KNOWN</h4>
            <p className="text-slate-400 text-xs mt-1">More certain than derivatives</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-2xl mb-2">✓</div>
            <h4 className="text-violet-400 font-medium text-sm">PRIOR</h4>
            <p className="text-slate-400 text-xs mt-1">Foundation for other claims</p>
          </div>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 3: UNDERSTAND MECHANISMS (HOW)
  // ============================================================================
  const MechanismsPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-emerald-500 pl-6 py-2">
        <p className="text-emerald-400 font-mono text-sm tracking-widest">PHASE 4: UNDERSTAND MECHANISMS</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">How do the axioms combine to create detection capability?</h2>
        <p className="text-slate-400 mt-2 italic">
          "The reed knows nothing of breath. Yet through it, music enters the world."
        </p>
      </div>

      {/* The Hybrid Architecture */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">1</span>
          The Hybrid Model Architecture
        </h3>
        
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-slate-900/50 rounded-lg p-5 border-t-4 border-rose-500">
            <h4 className="text-rose-400 font-medium mb-3">🎯 Ensemble Models (Speed)</h4>
            <p className="text-slate-300 text-sm mb-3">
              XGBoost + LightGBM + CatBoost provide &lt;30ms inference with production-grade accuracy.
            </p>
            <ul className="text-slate-400 text-xs space-y-1">
              <li>• AUC 0.9459 (IEEE-CIS benchmark)</li>
              <li>• Native explainability via SHAP</li>
              <li>• Handles categorical features natively</li>
            </ul>
            <div className="mt-4 p-2 bg-rose-900/20 rounded text-xs font-mono text-rose-300">
              Axiom served: Latency constraint
            </div>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5 border-t-4 border-cyan-500">
            <h4 className="text-cyan-400 font-medium mb-3">🕸️ Graph Neural Networks (Structure)</h4>
            <p className="text-slate-300 text-sm mb-3">
              GraphSAGE embeddings reveal network relationships invisible to transaction-level analysis.
            </p>
            <ul className="text-slate-400 text-xs space-y-1">
              <li>• 95% AML false positive reduction (JPMorgan)</li>
              <li>• Inductive learning for new nodes</li>
              <li>• Fraud ring detection at scale</li>
            </ul>
            <div className="mt-4 p-2 bg-cyan-900/20 rounded text-xs font-mono text-cyan-300">
              Axiom served: Resource constraint detection
            </div>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5 border-t-4 border-violet-500">
            <h4 className="text-violet-400 font-medium mb-3">🔄 Transformers (Sequence)</h4>
            <p className="text-slate-300 text-sm mb-3">
              Attention mechanisms capture behavioral sequences signaling account compromise.
            </p>
            <ul className="text-slate-400 text-xs space-y-1">
              <li>• 20-300% detection lift (Mastercard DI Pro)</li>
              <li>• Temporal pattern recognition</li>
              <li>• Account takeover specialization</li>
            </ul>
            <div className="mt-4 p-2 bg-violet-900/20 rounded text-xs font-mono text-violet-300">
              Axiom served: Information asymmetry
            </div>
          </div>
        </div>
      </div>

      {/* Real-Time Pipeline Architecture */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">2</span>
          Real-Time Scoring Pipeline (Sequence Diagram)
        </h3>
        
        <div className="bg-slate-900/50 rounded-xl p-6 border border-slate-700/50">
          <h4 className="text-lg font-medium text-amber-400 mb-2">Transaction Authorization Flow</h4>
          <p className="text-slate-400 text-sm mb-4">Message exchanges between components showing sub-100ms scoring pipeline</p>
          <div className="bg-slate-950 rounded-lg p-4 overflow-x-auto">
            <svg viewBox="0 0 750 400" className="w-full min-w-[650px]">
              {/* Participant headers */}
              <rect x="20" y="10" width="70" height="30" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="1" />
              <text x="55" y="29" textAnchor="middle" fill="#fbbf24" fontSize="8">POS</text>
              
              <rect x="130" y="10" width="70" height="30" rx="4" fill="#1e293b" stroke="#8b5cf6" strokeWidth="1" />
              <text x="165" y="29" textAnchor="middle" fill="#a78bfa" fontSize="8">Gateway</text>
              
              <rect x="240" y="10" width="70" height="30" rx="4" fill="#1e293b" stroke="#06b6d4" strokeWidth="1" />
              <text x="275" y="29" textAnchor="middle" fill="#22d3ee" fontSize="8">Features</text>
              
              <rect x="350" y="10" width="70" height="30" rx="4" fill="#1e293b" stroke="#10b981" strokeWidth="1" />
              <text x="385" y="29" textAnchor="middle" fill="#34d399" fontSize="8">Ensemble</text>
              
              <rect x="460" y="10" width="70" height="30" rx="4" fill="#1e293b" stroke="#ec4899" strokeWidth="1" />
              <text x="495" y="29" textAnchor="middle" fill="#f472b6" fontSize="8">GNN</text>
              
              <rect x="570" y="10" width="70" height="30" rx="4" fill="#1e293b" stroke="#eab308" strokeWidth="1" />
              <text x="605" y="29" textAnchor="middle" fill="#facc15" fontSize="8">Rules</text>
              
              <rect x="680" y="10" width="55" height="30" rx="4" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
              <text x="707" y="29" textAnchor="middle" fill="#94a3b8" fontSize="8">Queue</text>
              
              {/* Lifelines */}
              <line x1="55" y1="40" x2="55" y2="380" stroke="#475569" strokeWidth="1" strokeDasharray="4,4" />
              <line x1="165" y1="40" x2="165" y2="380" stroke="#475569" strokeWidth="1" strokeDasharray="4,4" />
              <line x1="275" y1="40" x2="275" y2="380" stroke="#475569" strokeWidth="1" strokeDasharray="4,4" />
              <line x1="385" y1="40" x2="385" y2="380" stroke="#475569" strokeWidth="1" strokeDasharray="4,4" />
              <line x1="495" y1="40" x2="495" y2="380" stroke="#475569" strokeWidth="1" strokeDasharray="4,4" />
              <line x1="605" y1="40" x2="605" y2="380" stroke="#475569" strokeWidth="1" strokeDasharray="4,4" />
              <line x1="707" y1="40" x2="707" y2="380" stroke="#475569" strokeWidth="1" strokeDasharray="4,4" />
              
              {/* Message 1: POS → Gateway */}
              <line x1="55" y1="60" x2="165" y2="60" stroke="#f59e0b" strokeWidth="2" markerEnd="url(#arrowAmber)" />
              <text x="110" y="55" textAnchor="middle" fill="#fbbf24" fontSize="7">Auth Request</text>
              
              {/* Activation box on Gateway */}
              <rect x="160" y="60" width="10" height="250" fill="#8b5cf6" fillOpacity="0.3" stroke="#8b5cf6" strokeWidth="1" />
              
              {/* Message 2: Gateway → Features */}
              <line x1="165" y1="85" x2="275" y2="85" stroke="#06b6d4" strokeWidth="1.5" markerEnd="url(#arrowCyan2)" />
              <text x="220" y="80" textAnchor="middle" fill="#22d3ee" fontSize="7">Get Features</text>
              
              {/* Message 2 return */}
              <line x1="275" y1="110" x2="165" y2="110" stroke="#06b6d4" strokeWidth="1.5" strokeDasharray="4,2" markerEnd="url(#arrowCyan2)" />
              <text x="220" y="125" textAnchor="middle" fill="#64748b" fontSize="6">velocity, device_risk</text>
              
              {/* Message 3: Gateway → Ensemble */}
              <line x1="165" y1="145" x2="385" y2="145" stroke="#10b981" strokeWidth="1.5" markerEnd="url(#arrowGreen)" />
              <text x="275" y="140" textAnchor="middle" fill="#34d399" fontSize="7">Score Transaction</text>
              
              {/* Message 3 return */}
              <line x1="385" y1="175" x2="165" y2="175" stroke="#10b981" strokeWidth="1.5" strokeDasharray="4,2" markerEnd="url(#arrowGreen)" />
              <text x="275" y="190" textAnchor="middle" fill="#64748b" fontSize="6">score: 0.73, shap_values</text>
              
              {/* Message 4: Gateway → GNN */}
              <line x1="165" y1="210" x2="495" y2="210" stroke="#ec4899" strokeWidth="1.5" markerEnd="url(#arrowPink)" />
              <text x="330" y="205" textAnchor="middle" fill="#f472b6" fontSize="7">Check Network</text>
              
              {/* Message 4 return */}
              <line x1="495" y1="235" x2="165" y2="235" stroke="#ec4899" strokeWidth="1.5" strokeDasharray="4,2" markerEnd="url(#arrowPink)" />
              <text x="330" y="250" textAnchor="middle" fill="#64748b" fontSize="6">ring_proximity: 0.12</text>
              
              {/* Message 5: Gateway → Rules */}
              <line x1="165" y1="270" x2="605" y2="270" stroke="#eab308" strokeWidth="1.5" markerEnd="url(#arrowYellow)" />
              <text x="385" y="265" textAnchor="middle" fill="#facc15" fontSize="7">Apply Rules</text>
              
              {/* Message 5 return */}
              <line x1="605" y1="295" x2="165" y2="295" stroke="#eab308" strokeWidth="1.5" strokeDasharray="4,2" markerEnd="url(#arrowYellow)" />
              <text x="385" y="310" textAnchor="middle" fill="#64748b" fontSize="6">decision: REVIEW</text>
              
              {/* Message 6: Gateway → Queue (medium risk) */}
              <line x1="165" y1="330" x2="707" y2="330" stroke="#64748b" strokeWidth="1.5" markerEnd="url(#arrowGray2)" />
              <text x="436" y="325" textAnchor="middle" fill="#94a3b8" fontSize="7">Queue for Review</text>
              
              {/* Message 7: Gateway → POS response */}
              <line x1="165" y1="355" x2="55" y2="355" stroke="#22c55e" strokeWidth="2" markerEnd="url(#arrowGreen)" />
              <text x="110" y="350" textAnchor="middle" fill="#22c55e" fontSize="7">APPROVE (monitored)</text>
              
              {/* Timing annotations */}
              <text x="720" y="75" fill="#475569" fontSize="6">~25ms</text>
              <text x="720" y="160" fill="#475569" fontSize="6">~30ms</text>
              <text x="720" y="222" fill="#475569" fontSize="6">~20ms</text>
              <text x="720" y="282" fill="#475569" fontSize="6">~10ms</text>
              
              {/* Total latency */}
              <rect x="680" y="365" width="55" height="20" rx="4" fill="#052e16" stroke="#22c55e" strokeWidth="1" />
              <text x="707" y="379" textAnchor="middle" fill="#22c55e" fontSize="7">&lt;100ms</text>
              
              {/* Arrow definitions */}
              <defs>
                <marker id="arrowAmber" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#f59e0b" />
                </marker>
                <marker id="arrowCyan2" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#06b6d4" />
                </marker>
                <marker id="arrowGreen" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#10b981" />
                </marker>
                <marker id="arrowPink" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#ec4899" />
                </marker>
                <marker id="arrowYellow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#eab308" />
                </marker>
                <marker id="arrowGray2" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#64748b" />
                </marker>
              </defs>
            </svg>
          </div>
        </div>
      </div>

      {/* Feature Engineering Deep Dive */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">3</span>
          Feature Engineering: The Signal Layer
        </h3>
        
        <DeepDivePanel title="Feature Categories & Implementation" icon="📊" color="emerald" defaultExpanded={false}>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <CodeBlock language="python" title="velocity_features.py">
{`# Transaction Velocity Features
def compute_velocity_features(account_id, window_hours=[1, 24, 168]):
    features = {}
    for hours in window_hours:
        txns = get_transactions(account_id, hours=hours)
        features[f'txn_count_{hours}h'] = len(txns)
        features[f'txn_amount_sum_{hours}h'] = sum(t.amount for t in txns)
        features[f'unique_merchants_{hours}h'] = len(set(t.merchant_id for t in txns))
        features[f'unique_devices_{hours}h'] = len(set(t.device_id for t in txns))
    return features

# Von Mises Time Encoding (13% improvement)
def encode_time_cyclic(timestamp):
    hour = timestamp.hour
    day = timestamp.weekday()
    return {
        'hour_sin': np.sin(2 * np.pi * hour / 24),
        'hour_cos': np.cos(2 * np.pi * hour / 24),
        'day_sin': np.sin(2 * np.pi * day / 7),
        'day_cos': np.cos(2 * np.pi * day / 7),
    }`}
              </CodeBlock>
              
              <div className="bg-slate-900/50 rounded-lg p-4">
                <h4 className="text-emerald-400 font-medium text-sm mb-2">Feature Store Architecture</h4>
                <ul className="text-slate-400 text-xs space-y-1">
                  <li>• <span className="text-emerald-300">Online store:</span> Redis Cluster (&lt;10ms P99)</li>
                  <li>• <span className="text-emerald-300">Offline store:</span> Feast + Parquet</li>
                  <li>• <span className="text-emerald-300">Computation:</span> Flink windowed aggregations</li>
                  <li>• <span className="text-emerald-300">Consistency:</span> Same definitions train/serve</li>
                </ul>
              </div>
            </div>
            
            <div className="space-y-4">
              <CodeBlock language="python" title="graph_features.py">
{`# Graph-Derived Features
def compute_graph_features(entity_id, graph):
    """Features from network position."""
    return {
        'pagerank': nx.pagerank(graph)[entity_id],
        'betweenness': nx.betweenness_centrality(graph)[entity_id],
        'closeness_to_fraud': shortest_path_to_known_fraud(graph, entity_id),
        'community_id': louvain_community(graph)[entity_id],
        'shared_device_count': count_shared_devices(graph, entity_id),
        'degree_centrality': nx.degree_centrality(graph)[entity_id],
    }

# Impossible Travel Detection
def impossible_travel(curr_lat, curr_lon, prev_lat, prev_lon, 
                      hours_elapsed, max_speed_mph=550):
    distance = haversine(prev_lat, prev_lon, curr_lat, curr_lon)
    required_speed = distance / max(hours_elapsed, 0.001)
    return required_speed > max_speed_mph`}
              </CodeBlock>
              
              <div className="bg-slate-900/50 rounded-lg p-4">
                <h4 className="text-cyan-400 font-medium text-sm mb-2">Key Feature Categories</h4>
                <table className="w-full text-xs">
                  <tbody className="text-slate-300">
                    <tr><td className="py-1">Identity</td><td>Document scores, biometric match</td></tr>
                    <tr><td className="py-1">Device</td><td>Fingerprint, emulator detection</td></tr>
                    <tr><td className="py-1">Behavioral</td><td>Keystroke dynamics, mouse patterns</td></tr>
                    <tr><td className="py-1">Velocity</td><td>Rolling window aggregations</td></tr>
                    <tr><td className="py-1">Network</td><td>Graph centrality, community</td></tr>
                    <tr><td className="py-1">Temporal</td><td>Von Mises cyclic encoding</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </DeepDivePanel>
      </div>

      {/* State Machine for Dispute Flow */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(3) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">4</span>
          Account Opening State Machine
        </h3>
        
        <div className="bg-slate-900/50 rounded-xl p-6 border border-slate-700/50">
          <h4 className="text-lg font-medium text-amber-400 mb-2">Account Opening Fraud Detection States</h4>
          <p className="text-slate-400 text-sm mb-4">Lifecycle of application processing with fraud detection gates</p>
          <div className="bg-slate-950 rounded-lg p-4 overflow-x-auto">
            <svg viewBox="0 0 700 420" className="w-full min-w-[600px]">
              {/* Start node */}
              <circle cx="50" cy="50" r="15" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
              <circle cx="50" cy="50" r="8" fill="#64748b" />
              
              {/* APPLICATION_RECEIVED */}
              <rect x="100" y="30" width="130" height="40" rx="6" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
              <text x="165" y="55" textAnchor="middle" fill="#fbbf24" fontSize="9">APPLICATION RECEIVED</text>
              
              {/* Arrow: Start → App Received */}
              <line x1="65" y1="50" x2="95" y2="50" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowState)" />
              
              {/* DOCUMENT_VERIFICATION (compound state) */}
              <rect x="280" y="10" width="160" height="100" rx="8" fill="#1e293b" stroke="#8b5cf6" strokeWidth="2" />
              <text x="360" y="30" textAnchor="middle" fill="#a78bfa" fontSize="9" fontWeight="bold">DOC VERIFICATION</text>
              <rect x="295" y="38" width="65" height="22" rx="4" fill="#0f172a" stroke="#8b5cf6" strokeWidth="1" />
              <text x="327" y="52" textAnchor="middle" fill="#a78bfa" fontSize="7">Doc Auth</text>
              <rect x="295" y="64" width="65" height="22" rx="4" fill="#0f172a" stroke="#8b5cf6" strokeWidth="1" />
              <text x="327" y="78" textAnchor="middle" fill="#a78bfa" fontSize="7">Face Match</text>
              <rect x="370" y="50" width="58" height="22" rx="4" fill="#0f172a" stroke="#8b5cf6" strokeWidth="1" />
              <text x="399" y="64" textAnchor="middle" fill="#a78bfa" fontSize="7">Liveness</text>
              
              {/* Arrow: App Received → Doc Verification */}
              <line x1="230" y1="50" x2="275" y2="50" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowState)" />
              <text x="252" y="42" textAnchor="middle" fill="#64748b" fontSize="6">Start KYC</text>
              
              {/* IDENTITY_SCORING (compound state) */}
              <rect x="280" y="140" width="160" height="90" rx="8" fill="#1e293b" stroke="#06b6d4" strokeWidth="2" />
              <text x="360" y="158" textAnchor="middle" fill="#22d3ee" fontSize="9" fontWeight="bold">IDENTITY SCORING</text>
              <rect x="295" y="165" width="65" height="22" rx="4" fill="#0f172a" stroke="#06b6d4" strokeWidth="1" />
              <text x="327" y="179" textAnchor="middle" fill="#22d3ee" fontSize="7">Synthetic</text>
              <rect x="295" y="192" width="65" height="22" rx="4" fill="#0f172a" stroke="#06b6d4" strokeWidth="1" />
              <text x="327" y="206" textAnchor="middle" fill="#22d3ee" fontSize="7">Device Risk</text>
              <rect x="370" y="178" width="58" height="22" rx="4" fill="#0f172a" stroke="#06b6d4" strokeWidth="1" />
              <text x="399" y="192" textAnchor="middle" fill="#22d3ee" fontSize="7">Behavioral</text>
              
              {/* Arrow: Doc → Identity Scoring */}
              <line x1="360" y1="110" x2="360" y2="135" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowGreen2)" />
              <text x="385" y="126" fill="#34d399" fontSize="6">Docs Pass</text>
              
              {/* MANUAL_REVIEW */}
              <rect x="520" y="125" width="100" height="40" rx="6" fill="#1e293b" stroke="#eab308" strokeWidth="2" />
              <text x="570" y="150" textAnchor="middle" fill="#facc15" fontSize="9">MANUAL REVIEW</text>
              
              {/* Arrow: Doc → Manual Review (suspicious) */}
              <path d="M440 60 Q480 60 480 100 Q480 145 515 145" fill="none" stroke="#f59e0b" strokeWidth="1.5" markerEnd="url(#arrowAmber2)" />
              <text x="490" y="90" fill="#f59e0b" fontSize="6">Suspicious</text>
              
              {/* Arrow: Identity → Manual Review (medium score) */}
              <line x1="440" y1="185" x2="515" y2="165" stroke="#eab308" strokeWidth="1.5" markerEnd="url(#arrowYellow2)" />
              <text x="475" y="170" fill="#eab308" fontSize="6">0.7-0.9</text>
              
              {/* NETWORK_ANALYSIS */}
              <rect x="280" y="265" width="120" height="40" rx="6" fill="#1e293b" stroke="#ec4899" strokeWidth="2" />
              <text x="340" y="290" textAnchor="middle" fill="#f472b6" fontSize="9">NETWORK ANALYSIS</text>
              
              {/* Arrow: Identity → Network (low score) */}
              <line x1="360" y1="230" x2="360" y2="260" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowGreen2)" />
              <text x="385" y="250" fill="#34d399" fontSize="6">Score &lt; 0.7</text>
              
              {/* AUTO_DECLINE */}
              <rect x="100" y="170" width="90" height="40" rx="6" fill="#450a0a" stroke="#ef4444" strokeWidth="2" />
              <text x="145" y="195" textAnchor="middle" fill="#ef4444" fontSize="9">AUTO DECLINE</text>
              
              {/* Arrow: Identity → Auto Decline (high score) */}
              <line x1="280" y1="200" x2="195" y2="200" stroke="#ef4444" strokeWidth="2" markerEnd="url(#arrowRed)" />
              <text x="235" y="193" fill="#ef4444" fontSize="6">Score &gt; 0.9</text>
              
              {/* Arrow: Network → Manual Review */}
              <path d="M400 285 Q480 285 480 200 Q480 165 515 165" fill="none" stroke="#f59e0b" strokeWidth="1.5" markerEnd="url(#arrowAmber2)" />
              <text x="420" y="240" fill="#f59e0b" fontSize="6">Ring High</text>
              
              {/* APPROVED */}
              <rect x="280" y="340" width="80" height="40" rx="6" fill="#052e16" stroke="#22c55e" strokeWidth="2" />
              <text x="320" y="365" textAnchor="middle" fill="#22c55e" fontSize="9">APPROVED</text>
              
              {/* DECLINED */}
              <rect x="520" y="270" width="80" height="40" rx="6" fill="#450a0a" stroke="#ef4444" strokeWidth="2" />
              <text x="560" y="295" textAnchor="middle" fill="#ef4444" fontSize="9">DECLINED</text>
              
              {/* Arrow: Network → Approved (no ring) */}
              <line x1="340" y1="305" x2="340" y2="335" stroke="#22c55e" strokeWidth="2" markerEnd="url(#arrowGreen2)" />
              <text x="290" y="322" fill="#22c55e" fontSize="6">No Ring</text>
              
              {/* Arrow: Manual → Approved */}
              <path d="M570 165 Q570 250 400 350 Q380 360 365 360" fill="none" stroke="#22c55e" strokeWidth="1.5" markerEnd="url(#arrowGreen2)" />
              <text x="480" y="260" fill="#22c55e" fontSize="6">Approved</text>
              
              {/* Arrow: Manual → Declined */}
              <line x1="570" y1="165" x2="570" y2="265" stroke="#ef4444" strokeWidth="1.5" markerEnd="url(#arrowRed)" />
              <text x="585" y="220" fill="#ef4444" fontSize="6">Declined</text>
              
              {/* End nodes */}
              <circle cx="320" cy="400" r="12" fill="none" stroke="#64748b" strokeWidth="2" />
              <circle cx="320" cy="400" r="7" fill="#64748b" />
              
              <circle cx="145" cy="240" r="12" fill="none" stroke="#64748b" strokeWidth="2" />
              <circle cx="145" cy="240" r="7" fill="#64748b" />
              
              <circle cx="560" cy="330" r="12" fill="none" stroke="#64748b" strokeWidth="2" />
              <circle cx="560" cy="330" r="7" fill="#64748b" />
              
              {/* Arrow: Approved → End */}
              <line x1="320" y1="380" x2="320" y2="385" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowState)" />
              
              {/* Arrow: Auto Decline → End */}
              <line x1="145" y1="210" x2="145" y2="225" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowState)" />
              
              {/* Arrow: Declined → End */}
              <line x1="560" y1="310" x2="560" y2="315" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrowState)" />
              
              {/* Arrow definitions */}
              <defs>
                <marker id="arrowState" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#64748b" />
                </marker>
                <marker id="arrowGreen2" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#10b981" />
                </marker>
                <marker id="arrowAmber2" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#f59e0b" />
                </marker>
                <marker id="arrowYellow2" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#eab308" />
                </marker>
                <marker id="arrowRed" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#ef4444" />
                </marker>
              </defs>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 4: APPLICATION (WHEN/WHERE)
  // ============================================================================
  const ApplicationPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-rose-500 pl-6 py-2">
        <p className="text-rose-400 font-mono text-sm tracking-widest">PHASE 5: CONTEXTUALIZE & APPLY</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">Where do these principles apply? Where do they break?</h2>
        <p className="text-slate-400 mt-2 italic">
          "The river knows its banks. The flood does not. Know which you are carrying."
        </p>
      </div>

      {/* Boundary Conditions */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 text-sm">1</span>
          Boundary Conditions: When Axioms Fail
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-rose-500">
              <h4 className="text-rose-400 font-medium mb-2">When Constraint Axiom Fails</h4>
              <p className="text-slate-300 text-sm mb-2">
                <strong>Condition:</strong> Single-use resources (burner phones, fresh identities)
              </p>
              <p className="text-slate-400 text-sm">
                Graph features weaken when fraudsters use each resource exactly once. 
                Mitigation: Cross-merchant consortiums aggregate signal across institutions.
              </p>
            </div>
            
            <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-rose-500">
              <h4 className="text-rose-400 font-medium mb-2">When Asymmetry Axiom Fails</h4>
              <p className="text-slate-300 text-sm mb-2">
                <strong>Condition:</strong> First-party fraud (legitimate account holder)
              </p>
              <p className="text-slate-400 text-sm">
                When the fraudster IS the account owner, historical patterns match perfectly.
                Mitigation: Lifestyle analysis, sudden behavior changes, economic stress signals.
              </p>
            </div>
            
            <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-rose-500">
              <h4 className="text-rose-400 font-medium mb-2">When Adaptation Axiom Fails</h4>
              <p className="text-slate-300 text-sm mb-2">
                <strong>Condition:</strong> Zero-day fraud patterns (novel attack vectors)
              </p>
              <p className="text-slate-400 text-sm">
                ML models cannot detect what they've never seen in training.
                Mitigation: Anomaly detection layers, human escalation queues.
              </p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-amber-500">
              <h4 className="text-amber-400 font-medium mb-2">When Explainability Axiom Fails</h4>
              <p className="text-slate-300 text-sm mb-2">
                <strong>Condition:</strong> SHAP approximations diverge from true importance
              </p>
              <p className="text-slate-400 text-sm">
                High-cardinality features and deep interactions can produce unreliable explanations.
                Mitigation: TreeSHAP for ensembles, local explanation validation.
              </p>
            </div>
            
            <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-amber-500">
              <h4 className="text-amber-400 font-medium mb-2">When Human Loop Axiom Fails</h4>
              <p className="text-slate-300 text-sm mb-2">
                <strong>Condition:</strong> Volume exceeds analyst capacity
              </p>
              <p className="text-slate-400 text-sm">
                Alert fatigue degrades human judgment. Top US banks cut low-priority time by 80%
                using ML-driven prioritization. Automation for triage, humans for decision.
              </p>
            </div>
            
            <div className="bg-emerald-900/20 rounded-lg p-5 border-l-4 border-emerald-500">
              <h4 className="text-emerald-400 font-medium mb-2">Falsification Tests</h4>
              <p className="text-slate-300 text-sm mb-2">
                What would disprove these axioms?
              </p>
              <ul className="text-slate-400 text-sm space-y-1">
                <li>• Fraud with zero resource sharing (currently impossible)</li>
                <li>• Perfect fraudster knowledge of defender patterns</li>
                <li>• Regulation accepting black-box decisions</li>
                <li>• Fully automated systems with zero error</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Technology Stack Recommendations */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 text-sm">2</span>
          Technology Stack: Axiomatic Alignment
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-400 border-b border-slate-700">
                <th className="text-left py-3 px-4">Component</th>
                <th className="text-left py-3 px-4">Recommended</th>
                <th className="text-left py-3 px-4">Axiom Served</th>
                <th className="text-left py-3 px-4">Latency</th>
              </tr>
            </thead>
            <tbody className="text-slate-300">
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4">Event Streaming</td>
                <td className="py-3 px-4 text-cyan-400">Apache Kafka</td>
                <td className="py-3 px-4">Adaptation (real-time)</td>
                <td className="py-3 px-4">&lt;10ms</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4">Stream Processing</td>
                <td className="py-3 px-4 text-cyan-400">Apache Flink</td>
                <td className="py-3 px-4">Adaptation (windowing)</td>
                <td className="py-3 px-4">&lt;50ms</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4">Feature Store (Online)</td>
                <td className="py-3 px-4 text-cyan-400">Redis Cluster</td>
                <td className="py-3 px-4">Constraint (speed)</td>
                <td className="py-3 px-4">&lt;10ms P99</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4">Graph Database</td>
                <td className="py-3 px-4 text-cyan-400">Neo4j / TigerGraph</td>
                <td className="py-3 px-4">Constraint (network)</td>
                <td className="py-3 px-4">ms-seconds</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4">ML Training</td>
                <td className="py-3 px-4 text-cyan-400">XGBoost / LightGBM</td>
                <td className="py-3 px-4">Explainability</td>
                <td className="py-3 px-4">&lt;30ms inference</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4">GNN Framework</td>
                <td className="py-3 px-4 text-cyan-400">PyTorch Geometric</td>
                <td className="py-3 px-4">Constraint (graph)</td>
                <td className="py-3 px-4">batch</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4">Model Serving</td>
                <td className="py-3 px-4 text-cyan-400">NVIDIA Triton</td>
                <td className="py-3 px-4">Constraint (speed)</td>
                <td className="py-3 px-4">&lt;15ms</td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-3 px-4">Explainability</td>
                <td className="py-3 px-4 text-cyan-400">SHAP / LIME</td>
                <td className="py-3 px-4">Explainability</td>
                <td className="py-3 px-4">varies</td>
              </tr>
              <tr>
                <td className="py-3 px-4">Drift Detection</td>
                <td className="py-3 px-4 text-cyan-400">Evidently AI</td>
                <td className="py-3 px-4">Adaptation</td>
                <td className="py-3 px-4">batch</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Regulatory Context */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 text-sm">3</span>
          Regulatory Context: The Compliance Constraint
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-amber-400 font-medium mb-3">SR 11-7 Model Risk Management</h4>
            <p className="text-slate-300 text-sm mb-3">
              Applies to all US banks over $1B assets. Mandates:
            </p>
            <ul className="text-slate-400 text-sm space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-amber-500">→</span>
                <span><strong>Development:</strong> Documented design choices, assumptions, limitations</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500">→</span>
                <span><strong>Validation:</strong> Independent review by qualified parties, annual minimum</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500">→</span>
                <span><strong>Governance:</strong> Board oversight, model inventories, audit trails</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-violet-400 font-medium mb-3">CFPB Circular 2022-03 (ECOA)</h4>
            <p className="text-slate-300 text-sm mb-3">
              Adverse action explanation requirements:
            </p>
            <ul className="text-slate-400 text-sm space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-violet-500">→</span>
                <span>Reasons must "relate to and accurately describe" actual factors</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500">→</span>
                <span>"Internal standards" and "qualifying score" are <strong>insufficient</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-500">→</span>
                <span>"Technology is too complicated" is <strong>not a valid defense</strong></span>
              </li>
            </ul>
            <div className="mt-4 p-3 bg-rose-900/20 border border-rose-700/30 rounded-lg">
              <p className="text-rose-300 text-xs font-mono">
                Implication: Pure black-box models are non-compliant for credit decisions
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 5: SYNTHESIS (QUIZ)
  // ============================================================================
  const SynthesisPhase = () => {
    const questions = [
      {
        id: 1,
        question: "Which axiom explains why GNNs outperform transaction-level models for fraud ring detection?",
        options: [
          "The Adaptation Axiom",
          "The Constraint Axiom",
          "The Explainability Axiom",
          "The Human Loop Axiom"
        ],
        correct: 1,
        explanation: "The Constraint Axiom states that all fraud requires resource expenditure (devices, IPs, addresses) creating observable traces. GNNs detect shared resources across accounts that transaction-level models miss."
      },
      {
        id: 2,
        question: "Why do 95% of synthetic identities evade onboarding detection?",
        options: [
          "Because ML models are poorly trained",
          "Because document verification checks validity, not persona coherence",
          "Because banks don't use biometric verification",
          "Because fraudsters use deepfake documents"
        ],
        correct: 1,
        explanation: "Synthetic identities use real SSNs (from children, elderly, deceased) combined with fabricated personas. The documents pass verification because they're technically valid—the identity itself is the fabrication."
      },
      {
        id: 3,
        question: "What is the primary reason ensemble methods (XGBoost/LightGBM) remain the production workhorse despite advances in deep learning?",
        options: [
          "They're cheaper to train",
          "They combine interpretability, accuracy, and sub-50ms inference latency",
          "Deep learning doesn't work for fraud detection",
          "They require less data"
        ],
        correct: 1,
        explanation: "Ensemble methods meet regulatory explainability requirements (SHAP), achieve competitive accuracy (AUC 0.9459 on benchmarks), and maintain production latency constraints that deep models struggle to meet."
      },
      {
        id: 4,
        question: "Which regulation explicitly prohibits using 'the technology is too complicated' as a defense for unexplainable AI decisions?",
        options: [
          "GDPR",
          "SR 11-7",
          "CFPB Circular 2022-03",
          "PCI DSS"
        ],
        correct: 2,
        explanation: "CFPB Circular 2022-03 on ECOA compliance states that creditors 'cannot justify noncompliance based on the mere fact that the technology is too complicated or opaque to understand.'"
      },
      {
        id: 5,
        question: "What is the primary reason for the Information Asymmetry Axiom favoring defenders?",
        options: [
          "Defenders have more computing power",
          "Defenders see both the transaction and the historical behavioral baseline",
          "Fraudsters are less intelligent",
          "Regulations give defenders more information"
        ],
        correct: 1,
        explanation: "The defender sees the current transaction AND the account holder's full history (patterns, devices, locations). The fraudster only knows what they've stolen—they must guess what 'normal' looks like."
      }
    ];

    const handleAnswer = (questionId, answerIndex) => {
      setQuizAnswers(prev => ({ ...prev, [questionId]: answerIndex }));
    };

    const calculateScore = () => {
      let correct = 0;
      questions.forEach(q => {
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
            "The wine remembers the grape, but it is not the grape. Show what remains."
          </p>
        </div>

        <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h3 className="text-xl font-semibold text-slate-100 mb-6">
            First Principles Assessment
          </h3>
          
          <div className="space-y-6">
            {questions.map((q, idx) => (
              <div key={q.id} className="bg-slate-900/50 rounded-lg p-5">
                <p className="text-slate-200 font-medium mb-4">
                  {idx + 1}. {q.question}
                </p>
                <div className="space-y-2">
                  {q.options.map((option, optIdx) => (
                    <button
                      key={optIdx}
                      onClick={() => !showResults && handleAnswer(q.id, optIdx)}
                      className={`w-full text-left p-3 rounded-lg transition-all duration-200 ${
                        showResults
                          ? optIdx === q.correct
                            ? 'bg-emerald-900/40 border border-emerald-500/50 text-emerald-300'
                            : quizAnswers[q.id] === optIdx
                              ? 'bg-rose-900/40 border border-rose-500/50 text-rose-300'
                              : 'bg-slate-800/50 text-slate-400'
                          : quizAnswers[q.id] === optIdx
                            ? 'bg-indigo-900/40 border border-indigo-500/50 text-indigo-300'
                            : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50'
                      }`}
                      disabled={showResults}
                    >
                      <span className="font-mono text-xs mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                      {option}
                    </button>
                  ))}
                </div>
                {showResults && (
                  <div className="mt-4 p-3 bg-slate-800/50 rounded-lg">
                    <p className="text-slate-300 text-sm">{q.explanation}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
          
          <div className="mt-8 flex justify-center gap-4">
            {!showResults ? (
              <button
                onClick={() => setShowResults(true)}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-colors"
                disabled={Object.keys(quizAnswers).length < questions.length}
              >
                Check Answers
              </button>
            ) : (
              <div className="text-center">
                <p className="text-2xl font-bold text-indigo-400 mb-2">
                  Score: {calculateScore()} / {questions.length}
                </p>
                <button
                  onClick={() => { setShowResults(false); setQuizAnswers({}); }}
                  className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm transition-colors"
                >
                  Retry
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Main render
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      {/* Subtle animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
      
      <div className="relative max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-12">
          <div className="flex items-center justify-between mb-6">
            {onBack && (
              <button
                onClick={onBack}
                className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors"
              >
                <span>←</span>
                <span>Back</span>
              </button>
            )}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">For AI Architects & Fraud Analysts</span>
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-amber-400 font-mono text-sm tracking-widest mb-2">FIRST PRINCIPLES DEEP DIVE</p>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-rose-400 to-violet-400 mb-4">
              Enterprise Banking Fraud Detection
            </h1>
            <p className="text-slate-400 max-w-2xl mx-auto">
              A recursive exploration from surface knowledge to irreducible axioms—
              tracing the architecture of deception from deepfakes to synthetic identities, 
              from graph networks to regulatory compliance.
            </p>
          </div>
        </header>

        {/* Phase Navigation */}
        <nav className="mb-12">
          <div className="flex flex-wrap justify-center gap-2">
            {phases.map((phase) => (
              <button
                key={phase.id}
                onClick={() => setActivePhase(phase.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                  activePhase === phase.id
                    ? `bg-${phase.color}-500/20 text-${phase.color}-300 border border-${phase.color}-500/50`
                    : 'bg-slate-800/50 text-slate-400 hover:text-slate-200 border border-slate-700/50'
                }`}
              >
                <span className="font-mono text-lg">{phase.icon}</span>
                <span className="hidden md:inline">{phase.label}</span>
                <span className="md:hidden text-xs">{phase.name}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* Phase Content */}
        <main className="mb-16">
          {renderPhase()}
        </main>

        {/* Footer / Resources */}
        <footer className="border-t border-slate-700/50 pt-12">
          <div className="bg-slate-800/30 rounded-2xl p-8 border border-slate-700/50">
            <h3 className="text-xl font-semibold text-slate-100 mb-6 text-center">
              📚 Complete Reference Guide
            </h3>
            
            <div className="grid md:grid-cols-3 gap-6">
              {/* Core Topics */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-amber-400 border-b border-amber-500/30 pb-2">⚡ Core Concepts</h4>
                <div className="space-y-2">
                  <ReferenceLink section="Axioms" anchor="part-ii-the-five-axioms-of-banking-fraud-detection" tooltip="The irreducible truths" className="block w-full text-sm">
                    Five Axioms
                  </ReferenceLink>
                  <ReferenceLink section="Architecture" anchor="the-hybrid-model-architecture" tooltip="Ensemble + GNN + Transformer" className="block w-full text-sm">
                    Hybrid Architecture
                  </ReferenceLink>
                  <ReferenceLink section="Features" anchor="velocity-features-query" tooltip="Velocity, graph, temporal features" className="block w-full text-sm">
                    Feature Engineering
                  </ReferenceLink>
                </div>
              </div>

              {/* Advanced Topics */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-violet-400 border-b border-violet-500/30 pb-2">🧠 Advanced</h4>
                <div className="space-y-2">
                  <ReferenceLink section="GNN" anchor="the-hybrid-model-architecture" tooltip="GraphSAGE fraud ring detection" className="block w-full text-sm">
                    Graph Neural Networks
                  </ReferenceLink>
                  <ReferenceLink section="Transformers" anchor="the-hybrid-model-architecture" tooltip="Sequence modeling for ATO" className="block w-full text-sm">
                    Behavioral Transformers
                  </ReferenceLink>
                  <ReferenceLink section="Synthetic" anchor="3-the-synthetic-identity-paradox-building-a-person-from-pieces" tooltip="95% evasion rate attack" className="block w-full text-sm">
                    Synthetic Identity
                  </ReferenceLink>
                </div>
              </div>

              {/* Compliance */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-rose-400 border-b border-rose-500/30 pb-2">⚖️ Compliance</h4>
                <div className="space-y-2">
                  <ReferenceLink section="SR 11-7" anchor="sr-11-7-model-risk-management" tooltip="Model risk management" className="block w-full text-sm">
                    SR 11-7 Requirements
                  </ReferenceLink>
                  <ReferenceLink section="CFPB" anchor="cfpb-circular-2022-03-adverse-action-requirements" tooltip="Adverse action explanations" className="block w-full text-sm">
                    CFPB Circular 2022-03
                  </ReferenceLink>
                  <ReferenceLink section="SHAP" anchor="axiom-4-the-explainability-axiom" tooltip="Production explainability" className="block w-full text-sm">
                    SHAP Implementation
                  </ReferenceLink>
                </div>
              </div>

              {/* Supplementary Deep Dives */}
              <div className="space-y-3 md:col-span-3">
                <h4 className="text-lg font-medium text-cyan-400 border-b border-cyan-500/30 pb-2 text-center">
                  🔬 Supplementary Deep Dives
                </h4>
                <div className="grid md:grid-cols-5 gap-4">
                  <div className="bg-slate-900/40 rounded-lg p-4 border border-amber-500/30">
                    <span className="text-amber-400 font-medium text-sm">GraphSAGE</span>
                    <p className="text-slate-400 text-xs mt-1">Fraud ring detection</p>
                    <SupplementaryLink docKey="graphsage" tooltip="Complete tutorial" className="mt-2 text-xs">
                      Guide
                    </SupplementaryLink>
                  </div>
                  <div className="bg-slate-900/40 rounded-lg p-4 border border-violet-500/30">
                    <span className="text-violet-400 font-medium text-sm">Transformers</span>
                    <p className="text-slate-400 text-xs mt-1">Behavioral sequences</p>
                    <SupplementaryLink docKey="transformers" tooltip="Complete tutorial" className="mt-2 text-xs">
                      Guide
                    </SupplementaryLink>
                  </div>
                  <div className="bg-slate-900/40 rounded-lg p-4 border border-rose-500/30">
                    <span className="text-rose-400 font-medium text-sm">Synthetic ID</span>
                    <p className="text-slate-400 text-xs mt-1">Detection strategies</p>
                    <SupplementaryLink docKey="syntheticIdentity" tooltip="Complete tutorial" className="mt-2 text-xs">
                      Guide
                    </SupplementaryLink>
                  </div>
                  <div className="bg-slate-900/40 rounded-lg p-4 border border-emerald-500/30">
                    <span className="text-emerald-400 font-medium text-sm">Metrics</span>
                    <p className="text-slate-400 text-xs mt-1">PR-AUC, cost analysis</p>
                    <SupplementaryLink docKey="evaluationMetrics" tooltip="Complete tutorial" className="mt-2 text-xs">
                      Guide
                    </SupplementaryLink>
                  </div>
                  <div className="bg-slate-900/40 rounded-lg p-4 border border-cyan-500/30">
                    <span className="text-cyan-400 font-medium text-sm">Regulatory</span>
                    <p className="text-slate-400 text-xs mt-1">SR 11-7 compliance</p>
                    <SupplementaryLink docKey="regulatoryCompliance" tooltip="Complete tutorial" className="mt-2 text-xs">
                      Guide
                    </SupplementaryLink>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-700/30 text-center">
              <p className="text-slate-400 text-sm italic">
                "The drop that enters the sea does not vanish—it becomes the sea.
                Lose the transaction. Find the network. Know the pattern."
              </p>
              <p className="text-slate-500 text-xs mt-2">
                Complete companion documentation: banking-fraud-first-principles-companion.md
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default BankingFraudFirstPrinciplesGuide;
