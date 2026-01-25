import React, { useState, useEffect } from 'react';

// ============================================================================
// FIRST PRINCIPLES DEEP DIVE: ACCOUNT TAKEOVER FRAUD DETECTION
// A recursive exploration from credential theft to irreducible axioms
// For AI Architects, Fraud Analysts, and System Designers
// ============================================================================
//
// "The thief enters with the key. The lock clicks open. The door swings wide.
//  And yet—the body that moves through the threshold is not the owner.
//  This is the riddle: authentication succeeds, and everything is wrong."
//
// $16.6 billion in cybercrime losses (FBI 2024). 77 million Americans compromised.
// The fraudster holds valid credentials. The system cannot see the theft.
// The defender must read the absence—the shape of the missing owner.
//
// ============================================================================

// GitHub URL for companion markdown document
const COMPANION_MD_BASE_URL = 'https://github.com/rajnishkhatri/ml-fraud-react/blob/main/docs/ATO_Technical_Companion.md';

// Supplementary deep dive URLs - mapped to companion sections
const SUPPLEMENTARY_URLS = {
  systemArchitecture: `${COMPANION_MD_BASE_URL}#1-system-architecture`,
  endToEndArchitecture: `${COMPANION_MD_BASE_URL}#11-end-to-end-system-architecture`,
  realTimeScoring: `${COMPANION_MD_BASE_URL}#12-real-time-scoring-sequence-100ms`,
  sessionStateMachine: `${COMPANION_MD_BASE_URL}#13-session-risk-state-machine`,
  architectureDecisions: `${COMPANION_MD_BASE_URL}#14-architecture-decision-records`,
  mlPipelines: `${COMPANION_MD_BASE_URL}#2-ml-pipelines`,
  trainingPipeline: `${COMPANION_MD_BASE_URL}#21-training--inference-pipeline-architecture`,
  pipelineConfig: `${COMPANION_MD_BASE_URL}#22-training-pipeline-configuration`,
  inferenceService: `${COMPANION_MD_BASE_URL}#23-inference-service-implementation`,
  championChallenger: `${COMPANION_MD_BASE_URL}#24-champion-challenger-deployment`,
  featureEngineering: `${COMPANION_MD_BASE_URL}#3-feature-engineering`,
  featureCategories: `${COMPANION_MD_BASE_URL}#31-feature-categories--computation`,
  velocityFeatures: `${COMPANION_MD_BASE_URL}#32-velocity-feature-implementation`,
  biometricFeatures: `${COMPANION_MD_BASE_URL}#33-behavioral-biometrics-feature-extraction`,
  graphFeatures: `${COMPANION_MD_BASE_URL}#34-graph-feature-computation`,
  modelZoo: `${COMPANION_MD_BASE_URL}#4-model-zoo`,
  modelComparison: `${COMPANION_MD_BASE_URL}#41-model-architecture-comparison`,
  xgboostConfig: `${COMPANION_MD_BASE_URL}#42-xgboost-configuration-for-fraud`,
  biometricsCNN: `${COMPANION_MD_BASE_URL}#43-behavioral-biometrics-cnn`,
  ensembleFusion: `${COMPANION_MD_BASE_URL}#44-ensemble-score-fusion`,
  enterprisePatterns: `${COMPANION_MD_BASE_URL}#5-enterprise-patterns`,
  observability: `${COMPANION_MD_BASE_URL}#6-observability`,
  monitoringDashboard: `${COMPANION_MD_BASE_URL}#61-monitoring-dashboard`,
  driftDetection: `${COMPANION_MD_BASE_URL}#62-drift-detection`,
  alertRunbook: `${COMPANION_MD_BASE_URL}#63-alert-runbook`,
  productionBenchmarks: `${COMPANION_MD_BASE_URL}#production-benchmarks`,
  keyTakeaways: `${COMPANION_MD_BASE_URL}#key-takeaways`,
};

// Reference Link Component for consistent styling and linking to companion doc
const ReferenceLink = ({ section, anchor, children, tooltip, className = "" }) => {
  const url = anchor ? SUPPLEMENTARY_URLS[anchor] || `${COMPANION_MD_BASE_URL}#${anchor}` : COMPANION_MD_BASE_URL;

  return (
    <div className="group relative inline-block">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border border-slate-600/50 bg-slate-800/30 text-slate-300 hover:text-slate-100 hover:border-slate-500 transition-all duration-200 hover:bg-slate-700/50 ${className}`}
        title={tooltip || `Deep dive: ${section || anchor}`}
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

// Supplementary Link Component for deep dive documents (amber styling)
const SupplementaryLink = ({ anchor, children, tooltip, className = "" }) => {
  const url = SUPPLEMENTARY_URLS[anchor] || `${COMPANION_MD_BASE_URL}#${anchor}`;

  return (
    <div className="group relative inline-block">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border border-amber-600/50 bg-amber-900/20 text-amber-300 hover:text-amber-100 hover:border-amber-500 transition-all duration-200 hover:bg-amber-800/30 ${className}`}
        title={tooltip || `Technical Deep Dive`}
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

// Code Block Component
const CodeBlock = ({ language = "python", title, children }) => (
  <div className="rounded-lg overflow-hidden bg-slate-900/70 border border-slate-700/50">
    {title && (
      <div className="px-4 py-2 bg-slate-800/50 border-b border-slate-700/50 flex items-center gap-2">
        <span className="text-xs text-slate-500">{language}</span>
        <span className="text-xs text-slate-400">{title}</span>
      </div>
    )}
    <pre className="p-4 text-xs text-slate-300 font-mono overflow-x-auto"><code>{children}</code></pre>
  </div>
);

// Expandable Panel Component
const DeepDivePanel = ({ title, icon, color = "amber", defaultExpanded = false, companionAnchor, children }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const colors = {
    amber: { border: 'border-amber-500/50', bg: 'bg-amber-900/20', text: 'text-amber-400', headerBg: 'bg-amber-900/30' },
    emerald: { border: 'border-emerald-500/50', bg: 'bg-emerald-900/20', text: 'text-emerald-400', headerBg: 'bg-emerald-900/30' },
    violet: { border: 'border-violet-500/50', bg: 'bg-violet-900/20', text: 'text-violet-400', headerBg: 'bg-violet-900/30' },
    cyan: { border: 'border-cyan-500/50', bg: 'bg-cyan-900/20', text: 'text-cyan-400', headerBg: 'bg-cyan-900/30' },
    rose: { border: 'border-rose-500/50', bg: 'bg-rose-900/20', text: 'text-rose-400', headerBg: 'bg-rose-900/30' },
  };
  const s = colors[color] || colors.amber;
  return (
    <div className={`rounded-xl border ${s.border} ${s.bg} overflow-hidden`}>
      <button onClick={() => setIsExpanded(!isExpanded)} className={`w-full px-5 py-4 flex items-center justify-between ${s.headerBg} hover:opacity-90 transition-colors`}>
        <div className="flex items-center gap-3">
          <span className="text-lg">{icon}</span>
          <span className={`font-semibold ${s.text}`}>{title}</span>
          <span className="text-xs text-slate-500 bg-slate-800/50 px-2 py-0.5 rounded">Deep Dive</span>
          {companionAnchor && (
            <a 
              href={SUPPLEMENTARY_URLS[companionAnchor] || `${COMPANION_MD_BASE_URL}#${companionAnchor}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-xs text-slate-500 hover:text-slate-300 bg-slate-800/50 px-2 py-0.5 rounded hover:bg-slate-700/50 transition-colors"
            >
              📖 Full Code
            </a>
          )}
        </div>
        <span className={`${s.text} transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
      </button>
      {isExpanded && <div className="px-5 py-4 border-t border-slate-700/30">{children}</div>}
    </div>
  );
};

// Axiom Card Component
const AxiomCard = ({ number, title, statement, stopCriterion, confidence, evidence, implications, onToggle, isExpanded }) => (
  <div className="bg-slate-800/50 rounded-xl border border-rose-500/30 overflow-hidden">
    <button onClick={onToggle} className="w-full px-6 py-4 flex items-center justify-between bg-rose-900/20 hover:bg-rose-900/30 transition-colors">
      <div className="flex items-center gap-4">
        <span className="w-10 h-10 rounded-full bg-rose-500/30 flex items-center justify-center text-rose-300 font-bold">{number}</span>
        <div className="text-left">
          <h4 className="text-rose-300 font-semibold">{title}</h4>
          <p className="text-slate-400 text-sm italic">"{statement}"</p>
        </div>
      </div>
      <span className={`text-rose-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
    </button>
    {isExpanded && (
      <div className="px-6 py-4 space-y-4 border-t border-rose-500/20">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-3">
            <p className="text-xs text-slate-500 uppercase tracking-wide">Stopping Criterion</p>
            <p className="text-slate-300 text-sm mt-1">{stopCriterion}</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3">
            <p className="text-xs text-slate-500 uppercase tracking-wide">Confidence</p>
            <p className={`text-sm mt-1 font-medium ${confidence === 'High' ? 'text-emerald-400' : 'text-amber-400'}`}>{confidence}</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3">
            <p className="text-xs text-slate-500 uppercase tracking-wide">Evidence</p>
            <p className="text-slate-300 text-sm mt-1">{evidence}</p>
          </div>
        </div>
        <div className="bg-slate-900/50 rounded-lg p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">System Implications</p>
          <ul className="text-slate-300 text-sm space-y-2">
            {implications.map((impl, i) => <li key={i} className="flex items-start gap-2"><span className="text-rose-400">→</span>{impl}</li>)}
          </ul>
        </div>
      </div>
    )}
  </div>
);

// WhyChain Component
const WhyChain = ({ claim, chain, onToggle, isExpanded }) => (
  <div className="bg-slate-800/40 rounded-lg border border-cyan-500/30 overflow-hidden">
    <button onClick={onToggle} className="w-full px-4 py-3 flex items-center justify-between hover:bg-cyan-900/20 transition-colors">
      <span className="text-cyan-300 text-sm font-medium">{claim}</span>
      <span className={`text-cyan-400 text-xs transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
    </button>
    {isExpanded && (
      <div className="px-4 py-3 border-t border-cyan-500/20 font-mono text-xs">
        {chain.map((item, i) => (
          <div key={i} className="flex items-start gap-2 py-1" style={{ paddingLeft: `${i * 16}px` }}>
            <span className="text-cyan-500">└─</span>
            <span className="text-slate-300">Why? → </span>
            <span className={item.isAxiom ? 'text-rose-400 font-semibold' : 'text-slate-400'}>
              {item.answer}{item.isAxiom && <span className="ml-2 text-rose-300">[AXIOM]</span>}
            </span>
          </div>
        ))}
      </div>
    )}
  </div>
);

// Main Component
const ATOFirstPrinciplesGuide = ({ onBack }) => {
  const [activePhase, setActivePhase] = useState(0);
  const [expandedAxioms, setExpandedAxioms] = useState({});
  const [expandedWhyChains, setExpandedWhyChains] = useState({});
  const [quizAnswers, setQuizAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [animatedItems, setAnimatedItems] = useState([]);

  useEffect(() => {
    setAnimatedItems([]);
    for (let i = 0; i < 20; i++) {
      setTimeout(() => setAnimatedItems(prev => [...prev, i]), i * 80);
    }
  }, [activePhase]);

  const phases = [
    { id: 0, name: 'BASELINE', label: 'What Is ATO?', icon: '◯', color: 'amber' },
    { id: 1, name: 'ASSUMPTIONS', label: 'Challenge Beliefs', icon: '◇', color: 'cyan' },
    { id: 2, name: 'AXIOMS', label: 'Drill to Truth', icon: '△', color: 'rose' },
    { id: 3, name: 'MECHANISMS', label: 'How It Works', icon: '□', color: 'emerald' },
    { id: 4, name: 'APPLICATION', label: 'Production', icon: '⬡', color: 'violet' },
    { id: 5, name: 'SYNTHESIS', label: 'Test', icon: '◎', color: 'indigo' },
  ];

  const toggleAxiom = (id) => setExpandedAxioms(prev => ({ ...prev, [id]: !prev[id] }));
  const toggleWhyChain = (id) => setExpandedWhyChains(prev => ({ ...prev, [id]: !prev[id] }));

  // ============================================================================
  // PHASE 0: BASELINE
  // ============================================================================
  const BaselinePhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-amber-500 pl-6 py-2">
        <p className="text-amber-400 font-mono text-sm tracking-widest">PHASE 1: ESTABLISH BASELINE</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">What is Account Takeover at its most literal level?</h2>
        <p className="text-slate-400 mt-2 italic">"The key fits. The door opens. But the hand that turns the lock—is it the owner's hand?"</p>
      </div>

      {/* Core Definition */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-sm">1</span>
          The Core Problem: Authentication Without Identity
        </h3>
        <div className="bg-rose-900/20 border border-rose-500/30 rounded-xl p-6 mb-6">
          <p className="text-rose-300 text-lg font-medium mb-2">The Fundamental Asymmetry</p>
          <p className="text-slate-300"><strong>Account Takeover (ATO)</strong> is unauthorized access using legitimate credentials. The fraudster authenticates with valid username/password, valid MFA codes, from a trusted device—and the system cannot distinguish them from the rightful owner.</p>
          <p className="text-slate-400 mt-3 text-sm italic">Traditional detection fails because the attack succeeds at authentication. The signal must come from behavior, not credentials.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-amber-400 font-medium mb-4">The Scale (FBI 2024)</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center border-b border-slate-700/50 pb-2"><span className="text-slate-400">Total Cybercrime Losses</span><span className="text-rose-400 font-bold text-xl">$16.6B</span></div>
              <div className="flex justify-between items-center border-b border-slate-700/50 pb-2"><span className="text-slate-400">Americans Affected</span><span className="text-amber-400 font-bold text-xl">77M</span></div>
              <div className="flex justify-between items-center border-b border-slate-700/50 pb-2"><span className="text-slate-400">Credentials Recovered (SpyCloud)</span><span className="text-violet-400 font-bold text-xl">45B PII</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-400">Evasion Rate (Patient Attacks)</span><span className="text-rose-400 font-bold text-xl">60-100%</span></div>
            </div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-amber-400 font-medium mb-4">Why Detection is Hard</h4>
            <ul className="text-slate-300 text-sm space-y-3">
              <li className="flex items-start gap-2"><span className="text-rose-500 mt-1">⚠</span><div><strong>Valid Credentials:</strong> From breaches, phishing, infostealers</div></li>
              <li className="flex items-start gap-2"><span className="text-rose-500 mt-1">⚠</span><div><strong>MFA Bypass:</strong> SIM swaps ($68M losses FBI 2021), SS7 interception</div></li>
              <li className="flex items-start gap-2"><span className="text-rose-500 mt-1">⚠</span><div><strong>Device Spoofing:</strong> Genesis Market: $5-$370/identity</div></li>
              <li className="flex items-start gap-2"><span className="text-rose-500 mt-1">⚠</span><div><strong>Behavioral Mimicry:</strong> 317 days average dormancy before fraud</div></li>
            </ul>
          </div>
        </div>
        
        {/* Companion Reference */}
        <div className="mt-6 flex flex-wrap gap-2">
          <ReferenceLink anchor="systemArchitecture" tooltip="Complete system architecture diagrams">
            System Architecture
          </ReferenceLink>
          <ReferenceLink anchor="productionBenchmarks" tooltip="PayPal, Stripe, Alibaba benchmarks">
            Production Benchmarks
          </ReferenceLink>
        </div>
      </div>

      {/* Kill Chain */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-sm">2</span>
          The ATO Kill Chain: Multi-Stage Attack Lifecycle
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-rose-500">
            <div className="flex items-center gap-3 mb-3"><span className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 text-sm font-bold">1</span><h4 className="text-rose-400 font-semibold">Credential Harvesting</h4></div>
            <p className="text-slate-500 text-xs mb-2">Actor: "Sniffers" | Duration: Days-Weeks</p>
            <ul className="text-slate-300 text-sm space-y-1">
              <li>• Data breach exploitation</li><li>• Phishing campaigns</li><li>• Infostealer malware (RedLine, Vidar)</li><li>• Overlay attacks on banking apps</li>
            </ul>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-amber-500">
            <div className="flex items-center gap-3 mb-3"><span className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-sm font-bold">2</span><h4 className="text-amber-400 font-semibold">Validation & Exploration</h4></div>
            <p className="text-slate-500 text-xs mb-2">Actor: "Wanderers" | Duration: Days-Months</p>
            <ul className="text-slate-300 text-sm space-y-1">
              <li>• Test credentials across platforms</li><li>• Reconnaissance logins</li><li>• Change contact info (email, phone)</li><li>• Deliberate pattern mimicry</li>
            </ul>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-emerald-500">
            <div className="flex items-center gap-3 mb-3"><span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm font-bold">3</span><h4 className="text-emerald-400 font-semibold">Financial Exploitation</h4></div>
            <p className="text-slate-500 text-xs mb-2">Actor: "Impactors" | Duration: Hours</p>
            <ul className="text-slate-300 text-sm space-y-1">
              <li>• Unauthorized transactions</li><li>• Payment method changes</li><li>• Wire/ACH transfers out</li><li>• Crypto purchases/withdrawals</li>
            </ul>
          </div>
        </div>
        <div className="mt-6 p-4 bg-amber-900/20 border border-amber-500/30 rounded-lg text-center">
          <p className="text-amber-300 text-sm">Average dormant fraud: <strong>317 days</strong> between compromise and exploitation | Reactivation: <strong>$12,531 avg</strong> (17x normal)</p>
        </div>
        
        {/* Companion Reference */}
        <div className="mt-4 flex flex-wrap gap-2">
          <ReferenceLink anchor="sessionStateMachine" tooltip="Session risk state machine diagram">
            Session State Machine
          </ReferenceLink>
        </div>
      </div>

      {/* Attack Vectors */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-sm">3</span>
          Primary Attack Vectors
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-5 border border-rose-500/30">
            <h4 className="text-rose-400 font-medium mb-3">🔑 Credential Stuffing</h4>
            <ul className="text-slate-300 text-sm space-y-2"><li>Tools: OpenBullet + residential proxies</li><li>Speed: Thousands/minute</li><li>Success: 0.1% profitable</li></ul>
            <div className="mt-3 p-2 bg-rose-900/20 rounded text-xs text-rose-300">Detection: IP reputation, fingerprint reuse, uniform timing</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-5 border border-amber-500/30">
            <h4 className="text-amber-400 font-medium mb-3">📱 SIM Swapping</h4>
            <ul className="text-slate-300 text-sm space-y-2"><li>FBI: $12M → $68M (2018-2021)</li><li>Method: Carrier social engineering</li><li>Impact: All SMS MFA bypassed</li></ul>
            <div className="mt-3 p-2 bg-amber-900/20 rounded text-xs text-amber-300">Detection: Phone change + high-value txn correlation</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-5 border border-violet-500/30">
            <h4 className="text-violet-400 font-medium mb-3">🎭 Device Fingerprint Spoofing</h4>
            <ul className="text-slate-300 text-sm space-y-2"><li>Genesis Market: $5-$370/identity</li><li>Includes cookies, tokens, fingerprints</li><li>Anti-detect browsers bypass device trust</li></ul>
            <div className="mt-3 p-2 bg-violet-900/20 rounded text-xs text-violet-300">Detection: Cross-modal consistency, canvas tampering</div>
          </div>
        </div>
        
        {/* Companion Reference */}
        <div className="mt-6 flex flex-wrap gap-2">
          <ReferenceLink anchor="featureEngineering" tooltip="Complete feature engineering guide">
            Feature Engineering
          </ReferenceLink>
          <ReferenceLink anchor="velocityFeatures" tooltip="Flink velocity feature implementation">
            Velocity Features
          </ReferenceLink>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 1: ASSUMPTIONS
  // ============================================================================
  const AssumptionsPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-cyan-500 pl-6 py-2">
        <p className="text-cyan-400 font-mono text-sm tracking-widest">PHASE 2: CHALLENGE ASSUMPTIONS</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">What beliefs might be preventing us from seeing clearly?</h2>
        <p className="text-slate-400 mt-2 italic">"The borrowed eye sees borrowed shapes. Question everything—especially what works."</p>
      </div>

      {/* Common Assumptions */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-sm">1</span>
          Assumptions to Challenge
        </h3>
        
        <div className="space-y-4">
          <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-rose-500">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-rose-400 font-medium">"MFA stops account takeover"</h4>
                <p className="text-slate-400 text-sm mt-1">SIM swapping, SS7 attacks, and MFA fatigue bypass most second factors.</p>
              </div>
              <span className="text-rose-400 text-2xl">✗</span>
            </div>
            <p className="text-slate-300 text-sm mt-3">Reality: $68M in SIM swap losses (FBI 2021). MFA is necessary but insufficient.</p>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-rose-500">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-rose-400 font-medium">"Device fingerprinting provides identity assurance"</h4>
                <p className="text-slate-400 text-sm mt-1">Genesis Market sells complete digital identities including fingerprints.</p>
              </div>
              <span className="text-rose-400 text-2xl">✗</span>
            </div>
            <p className="text-slate-300 text-sm mt-3">Reality: Anti-detect browsers perfectly spoof canvas, WebGL, and browser characteristics.</p>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-rose-500">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-rose-400 font-medium">"Rules can catch most fraud"</h4>
                <p className="text-slate-400 text-sm mt-1">Patient attackers deliberately evade rules by normalizing behavior patterns.</p>
              </div>
              <span className="text-rose-400 text-2xl">✗</span>
            </div>
            <p className="text-slate-300 text-sm mt-3">Reality: 60-100% evasion rates on static rule systems for patient attacks.</p>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-emerald-500">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-emerald-400 font-medium">"Behavioral biometrics can't be spoofed"</h4>
                <p className="text-slate-400 text-sm mt-1">Motor patterns develop over years and require the physical body to replicate.</p>
              </div>
              <span className="text-emerald-400 text-2xl">✓</span>
            </div>
            <p className="text-slate-300 text-sm mt-3">Truth: This survives scrutiny—keystroke dynamics and mouse movements are body-specific.</p>
          </div>
        </div>
      </div>

      {/* The SpaceX Analogy */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-sm">2</span>
          Reasoning by Analogy vs. First Principles
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 rounded-lg p-5 border border-rose-500/30">
            <h4 className="text-rose-400 font-medium mb-3">✗ Reasoning by Analogy</h4>
            <p className="text-slate-300 text-sm mb-3">"Other banks use this vendor, so we should too."</p>
            <ul className="text-slate-400 text-sm space-y-2">
              <li>• "Industry standard" may be industry-wide blindspot</li>
              <li>• Vendor solutions optimized for their use case, not yours</li>
              <li>• Copying architecture without understanding constraints</li>
            </ul>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5 border border-emerald-500/30">
            <h4 className="text-emerald-400 font-medium mb-3">✓ Reasoning from First Principles</h4>
            <p className="text-slate-300 text-sm mb-3">"What makes ATO detectable in our specific context?"</p>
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
          </p>
        </div>
        
        {/* Companion Reference */}
        <div className="mt-4 flex flex-wrap gap-2">
          <ReferenceLink anchor="architectureDecisions" tooltip="ADR-001 through ADR-004">
            Architecture Decision Records
          </ReferenceLink>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 2: AXIOMS
  // ============================================================================
  const AxiomsPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-rose-500 pl-6 py-2">
        <p className="text-rose-400 font-mono text-sm tracking-widest">PHASE 3: DRILL TO AXIOMS</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">What irreducible truths remain when all assumptions fall away?</h2>
        <p className="text-slate-400 mt-2 italic">"Crush the grape completely. What remains is wine, and wine does not lie."</p>
      </div>

      {/* Recursive Why Chains */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 text-sm">1</span>
          The Recursive Why Chains
        </h3>
        
        <div className="space-y-4">
          <WhyChain
            claim="Why do behavioral biometrics detect ATO when credentials are valid?"
            chain={[
              { answer: "Because they measure motor patterns, not knowledge" },
              { answer: "Because motor patterns are learned over years of repetition" },
              { answer: "Because the body that types is not the credentials typed" },
              { answer: "Because identity is embodied—the body cannot be stolen with the password", isAxiom: true },
            ]}
            onToggle={() => toggleWhyChain('biometrics')}
            isExpanded={expandedWhyChains['biometrics']}
          />
          
          <WhyChain
            claim="Why do GNNs detect fraud rings that session-level models miss?"
            chain={[
              { answer: "Because they model relationships, not just transactions" },
              { answer: "Because fraud rings share resources (devices, IPs, addresses)" },
              { answer: "Because physical resources are scarce and must be reused" },
              { answer: "Because constraint creates trace—resource sharing is observable", isAxiom: true },
            ]}
            onToggle={() => toggleWhyChain('gnn')}
            isExpanded={expandedWhyChains['gnn']}
          />
          
          <WhyChain
            claim="Why do patient attackers evade 60-100% of static rules?"
            chain={[
              { answer: "Because they deliberately mimic normal behavior patterns" },
              { answer: "Because rules are discoverable through probing" },
              { answer: "Because static defenses cannot adapt to evolving tactics" },
              { answer: "Because selection pressure favors evasion—only learning maintains parity", isAxiom: true },
            ]}
            onToggle={() => toggleWhyChain('rules')}
            isExpanded={expandedWhyChains['rules']}
          />
          
          <WhyChain
            claim="Why does the defender have an information advantage?"
            chain={[
              { answer: "Because they see both the attacker's current session AND the owner's history" },
              { answer: "Because historical behavior creates a baseline the attacker cannot access" },
              { answer: "Because access determines knowledge" },
              { answer: "Because asymmetry is structural—the defender sees both sides", isAxiom: true },
            ]}
            onToggle={() => toggleWhyChain('asymmetry')}
            isExpanded={expandedWhyChains['asymmetry']}
          />
        </div>
      </div>

      {/* The Five Axioms */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 text-sm">2</span>
          The Five Axioms of ATO Detection
        </h3>
        
        <div className="space-y-4">
          <AxiomCard number={1} title="The Embodiment Axiom"
            statement="Identity is carried by the body, not the credential. The body cannot be stolen."
            stopCriterion="Physical law—motor patterns are neuromuscular"
            confidence="High"
            evidence="Keystroke dynamics (0.1-4% FAR), mouse trajectories (99.34% TPR)"
            implications={[
              "Behavioral biometrics should be primary signal, not backup",
              "Session-level body signatures > login-level credential checks",
              "Continuous authentication > point-in-time verification",
            ]}
            onToggle={() => toggleAxiom(1)} isExpanded={expandedAxioms[1]} />
          
          <AxiomCard number={2} title="The Constraint Axiom"
            statement="Fraud requires physical resources. Resources are scarce. Scarcity creates sharing. Sharing creates networks."
            stopCriterion="Economics—cost minimization forces resource reuse"
            confidence="High"
            evidence="PayPal GNN: 2x detection at same FPR, fraud ring clustering"
            implications={[
              "Graph analysis is architecturally required for professional fraud",
              "Device/IP/address sharing patterns reveal organized operations",
              "Individual transaction analysis is structurally blind to coordination",
            ]}
            onToggle={() => toggleAxiom(2)} isExpanded={expandedAxioms[2]} />
          
          <AxiomCard number={3} title="The Asymmetry Axiom"
            statement="The defender sees both the session and the baseline. The attacker sees only the stolen half."
            stopCriterion="Information theory—access determines knowledge"
            confidence="High"
            evidence="Historical deviation detection, baseline comparison, cross-session analysis"
            implications={[
              "Feature engineering should maximize historical comparison signals",
              "Real-time scoring must incorporate long-term behavioral profiles",
              "The attacker's blindspot is the owner's history",
            ]}
            onToggle={() => toggleAxiom(3)} isExpanded={expandedAxioms[3]} />
          
          <AxiomCard number={4} title="The Adaptation Axiom"
            statement="Static defenses are discovered and evaded. Only learning systems maintain detection parity."
            stopCriterion="Evolutionary dynamics—selection pressure"
            confidence="High"
            evidence="60-100% rule evasion, 317-day dormancy patterns, tactic rotation"
            implications={[
              "Continuous retraining pipelines are mandatory",
              "Champion-challenger frameworks enable safe model evolution",
              "Drift detection must trigger automated response",
            ]}
            onToggle={() => toggleAxiom(4)} isExpanded={expandedAxioms[4]} />
          
          <AxiomCard number={5} title="The Human Loop Axiom"
            statement="Edge cases exceed model training. Human judgment refines machine learning. The loop must be closed."
            stopCriterion="Computational limits—novel patterns require reasoning"
            confidence="High"
            evidence="7.24% AUC gain with human-in-the-loop, active learning efficiency"
            implications={[
              "Analyst queues are feature, not fallback",
              "Feedback must flow from analyst decisions to retraining",
              "Uncertainty sampling optimizes human attention allocation",
            ]}
            onToggle={() => toggleAxiom(5)} isExpanded={expandedAxioms[5]} />
        </div>
      </div>

      {/* Axiom-Architecture Mapping */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 text-sm">3</span>
          Axiom → Architecture Mapping
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-slate-400 border-b border-slate-700"><th className="text-left py-3 px-4">Axiom</th><th className="text-left py-3 px-4">Model Family</th><th className="text-left py-3 px-4">Implementation</th><th className="text-left py-3 px-4">Latency</th></tr></thead>
            <tbody className="text-slate-300">
              <tr className="border-b border-slate-800"><td className="py-3 px-4 text-rose-400">Embodiment</td><td>Behavioral Biometrics</td><td>CNN/LSTM for keystroke/mouse</td><td>Continuous</td></tr>
              <tr className="border-b border-slate-800"><td className="py-3 px-4 text-rose-400">Constraint</td><td>Graph Neural Networks</td><td>GraphSAGE → XGBoost</td><td>50-200ms</td></tr>
              <tr className="border-b border-slate-800"><td className="py-3 px-4 text-rose-400">Asymmetry</td><td>Sequence Models</td><td>Transformer/LSTM baseline</td><td>30-50ms</td></tr>
              <tr className="border-b border-slate-800"><td className="py-3 px-4 text-rose-400">Adaptation</td><td>Online Learning</td><td>Kafka + Flink + Champion-Challenger</td><td>Background</td></tr>
              <tr><td className="py-3 px-4 text-rose-400">Human Loop</td><td>Active Learning</td><td>Uncertainty sampling → Queue</td><td>Async</td></tr>
            </tbody>
          </table>
        </div>
        
        {/* Companion Reference */}
        <div className="mt-6 flex flex-wrap gap-2">
          <SupplementaryLink anchor="modelZoo" tooltip="Complete model architecture comparison">
            Model Zoo
          </SupplementaryLink>
          <SupplementaryLink anchor="modelComparison" tooltip="XGBoost, LSTM, CNN, GraphSAGE comparison table">
            Model Comparison
          </SupplementaryLink>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 3: MECHANISMS
  // ============================================================================
  const MechanismsPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-emerald-500 pl-6 py-2">
        <p className="text-emerald-400 font-mono text-sm tracking-widest">PHASE 4: MECHANISMS</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">How do axioms become architecture?</h2>
        <p className="text-slate-400 mt-2 italic">"The architect reads the grain of the wood before cutting. Know the constraint before building."</p>
      </div>

      {/* Component Architecture */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">1</span>
          System Architecture Overview
        </h3>
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-900/50 rounded-lg p-4 border border-amber-500/30">
            <h4 className="text-amber-400 font-medium mb-2 text-sm">INGESTION</h4>
            <p className="text-slate-400 text-xs">Kafka Topics</p>
            <p className="text-slate-500 text-xs mt-1">Sessions • Auth • Device</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 border border-violet-500/30">
            <h4 className="text-violet-400 font-medium mb-2 text-sm">FEATURES</h4>
            <p className="text-slate-400 text-xs">Flink + Redis/Feast</p>
            <p className="text-slate-500 text-xs mt-1">Velocity • Behavioral • Device</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 border border-emerald-500/30">
            <h4 className="text-emerald-400 font-medium mb-2 text-sm">MODELS</h4>
            <p className="text-slate-400 text-xs">XGBoost + GNN + Transformer</p>
            <p className="text-slate-500 text-xs mt-1">Ensemble scoring</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 border border-rose-500/30">
            <h4 className="text-rose-400 font-medium mb-2 text-sm">DECISION</h4>
            <p className="text-slate-400 text-xs">Score Fusion + Rules</p>
            <p className="text-slate-500 text-xs mt-1">SHAP Explainability</p>
          </div>
        </div>
        <div className="p-4 bg-amber-900/20 border border-amber-500/30 rounded-lg">
          <p className="text-amber-300 text-sm text-center"><strong>Human-in-the-Loop:</strong> Analyst Queue → Active Learning → Label Propagation → Retraining → Champion-Challenger</p>
        </div>
        
        {/* Companion Reference */}
        <div className="mt-4 flex flex-wrap gap-2">
          <SupplementaryLink anchor="endToEndArchitecture" tooltip="Complete ASCII architecture diagram">
            Full Architecture Diagram
          </SupplementaryLink>
          <SupplementaryLink anchor="realTimeScoring" tooltip="Sequence diagram with latency budget">
            Real-Time Scoring Sequence
          </SupplementaryLink>
        </div>
      </div>

      {/* Behavioral Biometrics */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">2</span>
          Behavioral Biometrics: The Embodiment Axiom
        </h3>
        <DeepDivePanel title="Mouse Movement Analysis" icon="🖱️" color="cyan" defaultExpanded={false} companionAnchor="biometricFeatures">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-cyan-400 font-medium mb-3">Extracted Features</h4>
              <ul className="text-slate-300 text-sm space-y-2">
                <li className="flex items-start gap-2"><span className="text-cyan-500">→</span>Velocity patterns (0-250 px/sec fraud vs 0-100 legit)</li>
                <li className="flex items-start gap-2"><span className="text-cyan-500">→</span>Curvature and trajectory analysis</li>
                <li className="flex items-start gap-2"><span className="text-cyan-500">→</span>Click timing and acceleration</li>
                <li className="flex items-start gap-2"><span className="text-cyan-500">→</span>Jitter and micro-corrections</li>
              </ul>
              <div className="mt-4 p-3 bg-emerald-900/20 rounded">
                <p className="text-emerald-400 text-sm font-medium">CNN Approach: 99.34% TPR</p>
                <p className="text-slate-400 text-xs mt-1">Convert trajectories to images encoding spatial + kinematic data</p>
              </div>
            </div>
            <CodeBlock language="python" title="mouse_features.py">
{`def extract_mouse_features(trajectory):
    velocities = np.diff(trajectory, axis=0)
    return {
        'mean_velocity': np.mean(velocities),
        'path_directness': euclidean(start, end) / path_length,
        'jitter_score': compute_jitter(trajectory),
        'curvature': compute_curvature(trajectory),
    }`}
            </CodeBlock>
          </div>
        </DeepDivePanel>

        <div className="mt-4">
          <DeepDivePanel title="Keystroke Dynamics" icon="⌨️" color="violet" defaultExpanded={false} companionAnchor="biometricFeatures">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-violet-400 font-medium mb-3">Temporal Patterns</h4>
                <ul className="text-slate-300 text-sm space-y-2">
                  <li><strong>Dwell time:</strong> How long each key is pressed</li>
                  <li><strong>Flight time:</strong> Time between keystrokes</li>
                  <li><strong>Digraph latency:</strong> Specific key pair timing</li>
                  <li><strong>Rhythm patterns:</strong> Overall typing cadence</li>
                </ul>
                <div className="mt-4 p-3 bg-violet-900/20 rounded">
                  <p className="text-violet-400 text-sm font-medium">LSTM: ~82% identification accuracy</p>
                  <p className="text-slate-400 text-xs mt-1">SVM achieves 0.1-4% FAR for fixed text</p>
                </div>
              </div>
              <CodeBlock language="python" title="keystroke_lstm.py">
{`class KeystrokeLSTM(nn.Module):
    def __init__(self, input_dim=4, hidden_dim=128):
        super().__init__()
        self.lstm = nn.LSTM(input_dim, hidden_dim, 
                           batch_first=True, bidirectional=True)
        self.classifier = nn.Linear(hidden_dim * 2, 1)
    
    def forward(self, keystroke_seq):
        lstm_out, _ = self.lstm(keystroke_seq)
        out = self.classifier(lstm_out[:, -1, :])
        return torch.sigmoid(out)`}
              </CodeBlock>
            </div>
          </DeepDivePanel>
        </div>
        
        {/* Companion Reference */}
        <div className="mt-4 flex flex-wrap gap-2">
          <SupplementaryLink anchor="biometricsCNN" tooltip="Full MouseTrajectoryModel implementation">
            CNN Implementation
          </SupplementaryLink>
        </div>
      </div>

      {/* Graph Neural Networks */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">3</span>
          Graph Neural Networks: The Constraint Axiom
        </h3>
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-pink-400 font-medium mb-3">Why GNNs for ATO?</h4>
            <p className="text-slate-300 text-sm mb-3">Fraud rings share resources (devices, IPs, addresses). Individual session analysis cannot see these connections. GNNs embed entities based on network position.</p>
            <div className="p-3 bg-pink-900/20 rounded"><p className="text-pink-400 text-sm font-medium">PayPal Result: 2x detection at same FPR</p></div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-pink-400 font-medium mb-3">Model Selection</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li><strong className="text-emerald-400">GraphSAGE:</strong> Best for new nodes, robust to drift</li>
              <li><strong className="text-amber-400">R-GCN:</strong> Heterogeneous edge types, strong benchmarks</li>
              <li><strong className="text-rose-400">GAT:</strong> Risk of over-smoothing, can approve fraud</li>
            </ul>
          </div>
        </div>
        <CodeBlock language="python" title="graphsage_fraud.py">
{`# GraphSAGE for ATO Detection
class ATOGraphSAGE(nn.Module):
    def __init__(self, in_channels, hidden_channels, out_channels):
        super().__init__()
        self.conv1 = SAGEConv(in_channels, hidden_channels, aggr='mean')
        self.conv2 = SAGEConv(hidden_channels, out_channels, aggr='mean')
        
    def forward(self, x, edge_index):
        x = F.relu(self.conv1(x, edge_index))
        x = F.dropout(x, p=0.5, training=self.training)
        x = self.conv2(x, edge_index)
        return x  # Node embeddings capturing fraud ring proximity

# Key advantage: GraphSAGE generates embeddings for NEW accounts
# without retraining - essential for real-time ATO detection`}
        </CodeBlock>
        
        {/* Companion Reference */}
        <div className="mt-4 flex flex-wrap gap-2">
          <SupplementaryLink anchor="graphFeatures" tooltip="Complete GraphFeatureEngine class">
            Graph Feature Computation
          </SupplementaryLink>
        </div>
      </div>

      {/* ML Pipeline */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(3) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">4</span>
          ML Pipeline Architecture
        </h3>
        <DeepDivePanel title="Training & Inference Pipeline" icon="⚡" color="amber" defaultExpanded={false} companionAnchor="mlPipelines">
          <div className="space-y-4">
            <div className="bg-slate-900/50 rounded-lg p-4">
              <h4 className="text-amber-400 font-medium mb-3">Training Pipeline (Batch)</h4>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="bg-slate-800 px-3 py-1 rounded text-slate-300">Data Sources</span>
                <span className="text-slate-500">→</span>
                <span className="bg-slate-800 px-3 py-1 rounded text-slate-300">Spark/dbt Features</span>
                <span className="text-slate-500">→</span>
                <span className="bg-slate-800 px-3 py-1 rounded text-slate-300">XGBoost/GNN Training</span>
                <span className="text-slate-500">→</span>
                <span className="bg-slate-800 px-3 py-1 rounded text-slate-300">Validation (PR-AUC, VDR)</span>
                <span className="text-slate-500">→</span>
                <span className="bg-slate-800 px-3 py-1 rounded text-slate-300">MLflow Registry</span>
              </div>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-4">
              <h4 className="text-emerald-400 font-medium mb-3">Inference Pipeline (Real-Time)</h4>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="bg-slate-800 px-3 py-1 rounded text-slate-300">Auth Event</span>
                <span className="text-slate-500">→</span>
                <span className="bg-slate-800 px-3 py-1 rounded text-slate-300">Redis Features &lt;5ms</span>
                <span className="text-slate-500">→</span>
                <span className="bg-slate-800 px-3 py-1 rounded text-slate-300">Triton Inference</span>
                <span className="text-slate-500">→</span>
                <span className="bg-slate-800 px-3 py-1 rounded text-slate-300">Score Fusion</span>
                <span className="text-slate-500">→</span>
                <span className="bg-slate-800 px-3 py-1 rounded text-slate-300">Decision &lt;100ms</span>
              </div>
            </div>
          </div>
        </DeepDivePanel>
        
        {/* Companion Reference */}
        <div className="mt-4 flex flex-wrap gap-2">
          <SupplementaryLink anchor="pipelineConfig" tooltip="Kubeflow pipeline YAML">
            Pipeline Configuration
          </SupplementaryLink>
          <SupplementaryLink anchor="inferenceService" tooltip="ATOScoringService Python class">
            Inference Service Code
          </SupplementaryLink>
          <SupplementaryLink anchor="championChallenger" tooltip="Traffic splitting and promotion criteria">
            Champion-Challenger
          </SupplementaryLink>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 4: APPLICATION
  // ============================================================================
  const ApplicationPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-violet-500 pl-6 py-2">
        <p className="text-violet-400 font-mono text-sm tracking-widest">PHASE 5: APPLICATION</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">How do industry leaders apply these axioms?</h2>
        <p className="text-slate-400 mt-2 italic">"Study the master's brushstroke, but paint your own mountain."</p>
      </div>

      {/* Industry Benchmarks */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 text-sm">1</span>
          Production System Benchmarks
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-5 border border-blue-500/30">
            <h4 className="text-blue-400 font-medium mb-3">PayPal</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li><span className="text-slate-500">Data:</span> 9 petabytes</li>
              <li><span className="text-slate-500">Accounts:</span> 400M+ active</li>
              <li><span className="text-slate-500">Throughput:</span> 8M+ exec/sec</li>
              <li><span className="text-slate-500">Latency:</span> &lt;200ms @ 500 signals</li>
              <li><span className="text-slate-500">Fraud Rate:</span> 0.17% (vs 1.86% avg)</li>
            </ul>
            <div className="mt-3 p-2 bg-blue-900/20 rounded"><p className="text-blue-300 text-xs">GNN: 2x detection at same FPR</p></div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-5 border border-green-500/30">
            <h4 className="text-green-400 font-medium mb-3">Stripe Radar</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li><span className="text-slate-500">Volume:</span> $1.4T annually</li>
              <li><span className="text-slate-500">Coverage:</span> 92% card visibility</li>
              <li><span className="text-slate-500">Features:</span> 1000+ in &lt;100ms</li>
              <li><span className="text-slate-500">Approach:</span> Cross-merchant consortium</li>
            </ul>
            <div className="mt-3 p-2 bg-green-900/20 rounded"><p className="text-green-300 text-xs">Network effect: More merchants = better model</p></div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-5 border border-orange-500/30">
            <h4 className="text-orange-400 font-medium mb-3">Alibaba</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li><span className="text-slate-500">Users:</span> 47M+ daily active</li>
              <li><span className="text-slate-500">Precision:</span> 0.976</li>
              <li><span className="text-slate-500">Latency:</span> Sub-millisecond</li>
              <li><span className="text-slate-500">Scale:</span> Singles' Day volume</li>
            </ul>
            <div className="mt-3 p-2 bg-orange-900/20 rounded"><p className="text-orange-300 text-xs">Graph → Time-series → RAIN scoring</p></div>
          </div>
        </div>
        
        {/* Companion Reference */}
        <div className="mt-4 flex flex-wrap gap-2">
          <SupplementaryLink anchor="productionBenchmarks" tooltip="Complete benchmark comparison table">
            Production Benchmarks
          </SupplementaryLink>
        </div>
      </div>

      {/* Metrics */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 text-sm">2</span>
          Metrics Beyond Precision & Recall
        </h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-emerald-400 font-medium mb-3">Value Detection Rate (VDR)</h4>
            <p className="text-slate-300 text-sm mb-3">Measures total monetary value of fraud stopped, not transaction count. JP Morgan research: VDR provides <strong className="text-emerald-400">20%+ more fraud loss reduction</strong> vs TDR.</p>
            <CodeBlock language="python" title="vdr.py">
{`def value_detection_rate(preds, labels, amounts):
    fraud_mask = labels == 1
    caught = amounts[fraud_mask][preds[fraud_mask] == 1].sum()
    return caught / amounts[fraud_mask].sum()`}
            </CodeBlock>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-rose-400 font-medium mb-3">False Positive Cost</h4>
            <p className="text-slate-300 text-sm mb-3"><strong className="text-rose-400">33% of customers won't return</strong> after a false decline. CLV lost often exceeds fraud prevented.</p>
            <div className="space-y-2 mt-4">
              <div className="flex justify-between items-center border-b border-slate-700 pb-2"><span className="text-slate-400 text-sm">Average Sale</span><span className="text-slate-300">$26</span></div>
              <div className="flex justify-between items-center border-b border-slate-700 pb-2"><span className="text-slate-400 text-sm">Margin</span><span className="text-slate-300">8%</span></div>
              <div className="flex justify-between items-center border-b border-slate-700 pb-2"><span className="text-slate-400 text-sm">Break-even Precision</span><span className="text-amber-400">~5%</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-400 text-sm">CLV Impact</span><span className="text-rose-400">33% churn on FP</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Cold Start */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 text-sm">3</span>
          The Cold Start Problem
        </h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 rounded-lg p-5 border border-amber-500/30">
            <h4 className="text-amber-400 font-medium mb-3">The Challenge</h4>
            <p className="text-slate-300 text-sm mb-3">New accounts have no behavioral history. The Asymmetry Axiom fails—there's no baseline to compare against.</p>
            <ul className="text-slate-400 text-sm space-y-2">
              <li>• Average dormant fraud: 317 days inactive</li>
              <li>• Reactivation txns: $12,531 avg (17x normal)</li>
              <li>• Can't distinguish new user from new fraudster</li>
            </ul>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-5 border border-emerald-500/30">
            <h4 className="text-emerald-400 font-medium mb-3">Solutions</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li className="flex items-start gap-2"><span className="text-emerald-500">→</span><strong>Population-level models:</strong> Device types, OS, city patterns</li>
              <li className="flex items-start gap-2"><span className="text-emerald-500">→</span><strong>Amazon Fraud Detector:</strong> Train with 50 fraud + 100 total events</li>
              <li className="flex items-start gap-2"><span className="text-emerald-500">→</span><strong>Progressive profiling:</strong> Higher friction during enrollment</li>
              <li className="flex items-start gap-2"><span className="text-emerald-500">→</span><strong>GraphSAGE:</strong> Generates embeddings for unseen nodes</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Observability */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(3) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 text-sm">4</span>
          Observability & Operations
        </h3>
        <DeepDivePanel title="Monitoring & Drift Detection" icon="📊" color="rose" defaultExpanded={false} companionAnchor="observability">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-rose-400 font-medium mb-3">Key Metrics</h4>
              <ul className="text-slate-300 text-sm space-y-2">
                <li><strong>Latency:</strong> P50, P95, P99 per model</li>
                <li><strong>Model Performance:</strong> PR-AUC, VDR rolling windows</li>
                <li><strong>Drift:</strong> PSI for feature distributions</li>
                <li><strong>Alerts:</strong> Volume spikes, score distribution shifts</li>
              </ul>
            </div>
            <div>
              <h4 className="text-rose-400 font-medium mb-3">Alert Thresholds</h4>
              <ul className="text-slate-300 text-sm space-y-2">
                <li className="text-rose-400">🚨 CRITICAL: Latency P99 &gt; 100ms</li>
                <li className="text-amber-400">⚠️ WARNING: PR-AUC drop &gt; 5%</li>
                <li className="text-amber-400">⚠️ WARNING: Feature PSI &gt; 0.1</li>
                <li className="text-emerald-400">✓ HEALTHY: All metrics nominal</li>
              </ul>
            </div>
          </div>
        </DeepDivePanel>
        
        {/* Companion Reference */}
        <div className="mt-4 flex flex-wrap gap-2">
          <SupplementaryLink anchor="monitoringDashboard" tooltip="Grafana dashboard configuration">
            Monitoring Dashboard
          </SupplementaryLink>
          <SupplementaryLink anchor="driftDetection" tooltip="PSI, KS-test, concept drift DDM">
            Drift Detection Code
          </SupplementaryLink>
          <SupplementaryLink anchor="alertRunbook" tooltip="Incident response procedures">
            Alert Runbook
          </SupplementaryLink>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 5: SYNTHESIS (Quiz)
  // ============================================================================
  const SynthesisPhase = () => {
    const questions = [
      { id: 1, question: "Why does device fingerprinting alone fail to prevent ATO?", options: ["Devices change too frequently","Genesis Market sells complete digital identities for $5-$370","Fingerprints are too slow to compute","Users share devices with family"], correct: 1, explanation: "Genesis Market proved device fingerprinting is completely spoofable. Anti-detect browsers perfectly emulate fingerprints, cookies, and tokens." },
      { id: 2, question: "Which axiom explains why behavioral biometrics work when credentials are stolen?", options: ["The Constraint Axiom","The Adaptation Axiom","The Embodiment Axiom","The Human Loop Axiom"], correct: 2, explanation: "The Embodiment Axiom: The body that controls the session is not the credentials. Motor patterns are learned over years and cannot be quickly mimicked." },
      { id: 3, question: "Why do patient attackers evade 60-100% of fraud detection?", options: ["They use better encryption","They normalize their behavior patterns over months","They attack during low-traffic periods","They use more expensive tools"], correct: 1, explanation: "317-day average dormancy. Patient attackers deliberately mimic normal behavior, making their eventual fraud transactions appear consistent with established baselines." },
      { id: 4, question: "What makes GNNs valuable for ATO detection that session analysis misses?", options: ["Faster inference speed","Ability to see fraud rings through shared resource networks","Better handling of missing data","Lower false positive rates"], correct: 1, explanation: "The Constraint Axiom: Fraud rings share devices, IPs, and addresses. GNNs embed entities based on network position, revealing connections invisible to session-level analysis." },
      { id: 5, question: "Why must fraud detection systems continuously retrain?", options: ["Hardware degrades over time","Adversarial selection pressure favors evasion of static defenses","Regulations require weekly updates","Customer preferences change seasonally"], correct: 1, explanation: "The Adaptation Axiom: Every published detection rule becomes a constraint to evade. 60-100% evasion rates prove static rules cannot maintain parity with evolving tactics." },
    ];

    return (
      <div className="space-y-8">
        <div className="border-l-4 border-indigo-500 pl-6 py-2">
          <p className="text-indigo-400 font-mono text-sm tracking-widest">PHASE 6: SYNTHESIS</p>
          <h2 className="text-3xl font-serif text-slate-100 mt-2">Test Your Understanding</h2>
          <p className="text-slate-400 mt-2 italic">"Knowledge untested is belief. Test it, and it becomes understanding."</p>
        </div>

        <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h3 className="text-xl font-semibold text-slate-100 mb-6">Knowledge Assessment</h3>
          <div className="space-y-6">
            {questions.map((q, idx) => (
              <div key={q.id} className="bg-slate-900/50 rounded-lg p-5 border border-slate-700/50">
                <p className="text-slate-200 font-medium mb-4">{idx + 1}. {q.question}</p>
                <div className="grid md:grid-cols-2 gap-3">
                  {q.options.map((opt, i) => {
                    const isSelected = quizAnswers[q.id] === i;
                    const isCorrect = i === q.correct;
                    const showResult = showResults;
                    let btnClass = "p-3 rounded-lg text-left text-sm transition-all ";
                    if (showResult && isSelected && isCorrect) btnClass += "bg-emerald-900/50 border-2 border-emerald-500 text-emerald-300";
                    else if (showResult && isSelected && !isCorrect) btnClass += "bg-rose-900/50 border-2 border-rose-500 text-rose-300";
                    else if (showResult && isCorrect) btnClass += "bg-emerald-900/30 border border-emerald-500/50 text-emerald-400";
                    else if (isSelected) btnClass += "bg-indigo-900/50 border-2 border-indigo-500 text-indigo-300";
                    else btnClass += "bg-slate-800/50 border border-slate-600/50 text-slate-300 hover:border-slate-500";
                    return (
                      <button key={i} onClick={() => !showResults && setQuizAnswers(prev => ({ ...prev, [q.id]: i }))} className={btnClass} disabled={showResults}>
                        <span className="mr-2 text-slate-500">{String.fromCharCode(65 + i)}.</span>{opt}
                      </button>
                    );
                  })}
                </div>
                {showResults && (
                  <div className={`mt-4 p-3 rounded-lg ${quizAnswers[q.id] === q.correct ? 'bg-emerald-900/20 border border-emerald-500/30' : 'bg-amber-900/20 border border-amber-500/30'}`}>
                    <p className={`text-sm ${quizAnswers[q.id] === q.correct ? 'text-emerald-300' : 'text-amber-300'}`}>
                      {quizAnswers[q.id] === q.correct ? '✓ Correct!' : '✗ Incorrect.'} {q.explanation}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
          
          <div className="mt-8 flex justify-center gap-4">
            {!showResults ? (
              <button onClick={() => setShowResults(true)} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-colors">
                Check Answers
              </button>
            ) : (
              <>
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-100 mb-2">
                    {Object.keys(quizAnswers).filter(k => quizAnswers[k] === questions.find(q => q.id === parseInt(k))?.correct).length} / {questions.length}
                  </p>
                  <p className="text-slate-400 text-sm">Questions Correct</p>
                </div>
                <button onClick={() => { setQuizAnswers({}); setShowResults(false); }} className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg font-medium transition-colors">
                  Retry Quiz
                </button>
              </>
            )}
          </div>
        </div>

        {/* Key Takeaways */}
        <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h3 className="text-xl font-semibold text-slate-100 mb-6">Key Takeaways</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 text-sm shrink-0">1</span>
                <div><h4 className="text-rose-300 font-medium">Credentials Are Not Identity</h4><p className="text-slate-400 text-sm">Behavioral biometrics detect the body, not the password.</p></div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-sm shrink-0">2</span>
                <div><h4 className="text-amber-300 font-medium">Networks Reveal Rings</h4><p className="text-slate-400 text-sm">GNNs see fraud connections invisible to transaction analysis.</p></div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm shrink-0">3</span>
                <div><h4 className="text-emerald-300 font-medium">Defender Advantage Is Real</h4><p className="text-slate-400 text-sm">You see both sides; attackers see only their stolen half.</p></div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 text-sm shrink-0">4</span>
                <div><h4 className="text-violet-300 font-medium">Static Rules Fail</h4><p className="text-slate-400 text-sm">60-100% evasion proves only learning systems maintain parity.</p></div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-sm shrink-0">5</span>
                <div><h4 className="text-cyan-300 font-medium">Human Judgment Matters</h4><p className="text-slate-400 text-sm">7.24% AUC gain with human-in-the-loop on edge cases.</p></div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400 text-sm shrink-0">6</span>
                <div><h4 className="text-pink-300 font-medium">Latency Is Architecture</h4><p className="text-slate-400 text-sm">Sub-100ms constraint shapes every design decision.</p></div>
              </div>
            </div>
          </div>
          
          {/* Companion Reference */}
          <div className="mt-6 flex flex-wrap gap-2">
            <SupplementaryLink anchor="keyTakeaways" tooltip="Complete takeaways with context">
              Key Takeaways
            </SupplementaryLink>
          </div>
        </div>
      </div>
    );
  };

  // Render phase content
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
      {/* Header */}
      <header className="border-b border-slate-800/50 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {onBack && (
                <button onClick={onBack} className="text-slate-400 hover:text-slate-200 transition-colors">
                  <span className="text-xl">←</span>
                </button>
              )}
              <div>
                <h1 className="text-xl font-serif text-slate-100">Account Takeover Detection</h1>
                <p className="text-slate-500 text-sm">First Principles Deep Dive</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="px-2 py-1 bg-rose-900/30 text-rose-400 rounded">$16.6B losses</span>
              <span className="px-2 py-1 bg-amber-900/30 text-amber-400 rounded">77M affected</span>
            </div>
          </div>
        </div>
      </header>

      {/* Phase Navigation */}
      <nav className="bg-slate-900/50 border-b border-slate-800/50 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {phases.map((phase) => (
              <button
                key={phase.id}
                onClick={() => setActivePhase(phase.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  activePhase === phase.id
                    ? `bg-${phase.color}-900/50 text-${phase.color}-300 border border-${phase.color}-500/50`
                    : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:text-slate-200'
                }`}
              >
                <span className="mr-2">{phase.icon}</span>
                {phase.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {renderPhase()}
      </main>

      {/* Footer with Complete Reference Guide */}
      <footer className="border-t border-slate-800/50 bg-slate-900/50 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="bg-slate-800/30 rounded-2xl p-8 border border-slate-700/50">
            <h3 className="text-xl font-semibold text-slate-100 mb-6 text-center">
              📚 Complete Technical Companion
            </h3>
            
            <div className="grid md:grid-cols-3 gap-6">
              {/* Core Architecture */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-amber-400 border-b border-amber-500/30 pb-2">⚡ Architecture</h4>
                <div className="space-y-2">
                  <ReferenceLink anchor="systemArchitecture" tooltip="End-to-end system design" className="block w-full text-sm">
                    System Architecture
                  </ReferenceLink>
                  <ReferenceLink anchor="realTimeScoring" tooltip="Sequence diagram with latency" className="block w-full text-sm">
                    Real-Time Scoring
                  </ReferenceLink>
                  <ReferenceLink anchor="mlPipelines" tooltip="Training and inference pipelines" className="block w-full text-sm">
                    ML Pipelines
                  </ReferenceLink>
                </div>
              </div>

              {/* Advanced Topics */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-violet-400 border-b border-violet-500/30 pb-2">🧠 Advanced</h4>
                <div className="space-y-2">
                  <ReferenceLink anchor="featureEngineering" tooltip="Velocity, biometric, graph features" className="block w-full text-sm">
                    Feature Engineering
                  </ReferenceLink>
                  <ReferenceLink anchor="graphFeatures" tooltip="GraphSAGE implementation" className="block w-full text-sm">
                    Graph Neural Networks
                  </ReferenceLink>
                  <ReferenceLink anchor="modelZoo" tooltip="XGBoost, LSTM, CNN, GNN comparison" className="block w-full text-sm">
                    Model Zoo
                  </ReferenceLink>
                </div>
              </div>

              {/* Operations */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-rose-400 border-b border-rose-500/30 pb-2">⚙️ Operations</h4>
                <div className="space-y-2">
                  <ReferenceLink anchor="observability" tooltip="Monitoring and alerting" className="block w-full text-sm">
                    Observability
                  </ReferenceLink>
                  <ReferenceLink anchor="driftDetection" tooltip="PSI, KS-test, concept drift" className="block w-full text-sm">
                    Drift Detection
                  </ReferenceLink>
                  <ReferenceLink anchor="alertRunbook" tooltip="Incident response procedures" className="block w-full text-sm">
                    Alert Runbook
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
                    <span className="text-amber-400 font-medium text-sm">Velocity</span>
                    <p className="text-slate-400 text-xs mt-1">Flink streaming features</p>
                    <SupplementaryLink anchor="velocityFeatures" tooltip="Complete implementation" className="mt-2 text-xs">
                      Guide
                    </SupplementaryLink>
                  </div>
                  <div className="bg-slate-900/40 rounded-lg p-4 border border-violet-500/30">
                    <span className="text-violet-400 font-medium text-sm">Biometrics</span>
                    <p className="text-slate-400 text-xs mt-1">Mouse & keystroke CNN</p>
                    <SupplementaryLink anchor="biometricsCNN" tooltip="Complete implementation" className="mt-2 text-xs">
                      Guide
                    </SupplementaryLink>
                  </div>
                  <div className="bg-slate-900/40 rounded-lg p-4 border border-rose-500/30">
                    <span className="text-rose-400 font-medium text-sm">XGBoost</span>
                    <p className="text-slate-400 text-xs mt-1">Fraud-optimized config</p>
                    <SupplementaryLink anchor="xgboostConfig" tooltip="Complete implementation" className="mt-2 text-xs">
                      Guide
                    </SupplementaryLink>
                  </div>
                  <div className="bg-slate-900/40 rounded-lg p-4 border border-emerald-500/30">
                    <span className="text-emerald-400 font-medium text-sm">Ensemble</span>
                    <p className="text-slate-400 text-xs mt-1">Score fusion & calibration</p>
                    <SupplementaryLink anchor="ensembleFusion" tooltip="Complete implementation" className="mt-2 text-xs">
                      Guide
                    </SupplementaryLink>
                  </div>
                  <div className="bg-slate-900/40 rounded-lg p-4 border border-cyan-500/30">
                    <span className="text-cyan-400 font-medium text-sm">Champion</span>
                    <p className="text-slate-400 text-xs mt-1">A/B model deployment</p>
                    <SupplementaryLink anchor="championChallenger" tooltip="Complete implementation" className="mt-2 text-xs">
                      Guide
                    </SupplementaryLink>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-700/30 text-center">
              <p className="text-slate-400 text-sm italic">
                "The key fits. The door opens. But the hand that turns the lock—is it the owner's hand?
                Read the absence. Know the body. Find the pattern."
              </p>
              <p className="text-slate-500 text-xs mt-2">
                Complete companion documentation: ATO_Technical_Companion.md
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ATOFirstPrinciplesGuide;
