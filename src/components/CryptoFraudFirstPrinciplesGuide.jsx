import React, { useState, useEffect } from 'react';

// ============================================================================
// FIRST PRINCIPLES DEEP DIVE: CRYPTOCURRENCY FRAUD DETECTION ARCHITECTURE
// A recursive exploration from surface knowledge to irreducible axioms
// For AI Architects and Fraud Analysts
// ============================================================================
//
// "The blockchain promised transparency. But every light casts shadow—
//  and in that shadow, the fraudster moves."
//
// Here we trace the hidden ledgers, the clustering heuristics, the graph neural
// pathways that map the unmappable. Not the transaction alone, but the *pattern*—
// that quiet signal where intent meets infrastructure, where the adversary must
// finally surface from pseudonymity into detection.
//
// ============================================================================

// GitHub URL for companion markdown document
const COMPANION_MD_BASE_URL = 'https://github.com/rajnishkhatri/ml-fraud-react/blob/main/docs/crypto-fraud-first-principles-companion.md';

// Reference Link Component for consistent styling and documentation links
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

// Mermaid-style diagram component for ASCII visualizations
const DiagramBlock = ({ title, children, caption }) => (
  <div className="bg-slate-900 rounded-lg p-6 my-6">
    {title && <h4 className="text-emerald-400 font-medium mb-4">{title}</h4>}
    <pre className="text-slate-300 text-xs md:text-sm overflow-x-auto font-mono leading-relaxed">
      {children}
    </pre>
    {caption && (
      <p className="text-slate-500 text-sm mt-4 italic border-t border-slate-700/50 pt-4">
        {caption}
      </p>
    )}
  </div>
);

// Statistic card component
const StatCard = ({ value, label, color = "amber" }) => (
  <div className="bg-slate-800 rounded-lg p-4 text-center">
    <div className={`text-2xl font-bold text-${color}-400`}>{value}</div>
    <div className="text-xs text-slate-400 mt-1">{label}</div>
  </div>
);

const CryptoFraudFirstPrinciplesGuide = ({ onBack }) => {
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
        <h2 className="text-3xl font-serif text-slate-100 mt-2">What is Cryptocurrency Fraud Detection at its most literal level?</h2>
        <p className="text-slate-400 mt-2 italic">
          "The ledger sees all. But seeing is not understanding."
        </p>
      </div>

      {/* Core Definition */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-sm">1</span>
          Observable Phenomenon
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-3">What Is Cryptocurrency Fraud?</h4>
              <p className="text-slate-300 leading-relaxed">
                <span className="text-amber-300">Cryptocurrency fraud detection</span> encompasses ML/AI techniques 
                used to identify illicit activity on blockchain networks—money laundering, exchange scams, 
                phishing attacks, and mixer abuse—despite pseudonymous transaction structures.
              </p>
              <div className="mt-4 p-4 bg-slate-800/50 rounded-lg font-mono text-sm">
                <p className="text-slate-400">// The fundamental paradox:</p>
                <p className="text-amber-300">BLOCKCHAIN: Transparent by design</p>
                <p className="text-emerald-300">PSEUDONYMITY: Identity obscured behind addresses</p>
                <p className="text-violet-300">DETECTION GOAL: De-anonymize through behavioral patterns</p>
              </div>
            </div>
            
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-3 flex items-center justify-between">
                The Five Fraud Vectors (What We Observe)
                <ReferenceLink
                  section="Fraud Vectors"
                  anchor="the-five-fraud-vectors"
                  tooltip="Detailed analysis of each crypto fraud pattern with detection strategies"
                >
                  Complete Analysis
                </ReferenceLink>
              </h4>
              <ul className="text-slate-300 space-y-3">
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Wallet Clustering & AML:</strong> De-anonymizing blockchain through address linkage
                    <p className="text-xs text-slate-400 mt-1">68.59% address identification rate via common-input-ownership heuristic</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Money Laundering Patterns:</strong> Scatter-gather, peeling chains, mixer detection
                    <p className="text-xs text-slate-400 mt-1">GNN-based subgraph classification for pattern recognition</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Phishing & Scam Detection:</strong> Wallet behavior analysis and network graph features
                    <p className="text-xs text-slate-400 mt-1">98% detection rate using 24-hour transaction windows</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Mule Network Detection:</strong> Graph metrics identify money transmission intermediaries
                    <p className="text-xs text-slate-400 mt-1">High betweenness centrality reveals network bridges</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">→</span>
                  <div>
                    <strong>Privacy Coin Analysis:</strong> Timing attacks and off-chain correlation
                    <p className="text-xs text-slate-400 mt-1">Monero vulnerabilities in pre-2018 decoy selection</p>
                  </div>
                </li>
              </ul>

              {/* Key Insight Box */}
              <div className="mt-6 p-4 bg-amber-900/20 border border-amber-700/30 rounded-lg">
                <h5 className="text-amber-300 font-medium mb-2 flex items-center gap-2">
                  <span className="text-xs">💡</span>
                  Key Insight: The Transparency Paradox
                </h5>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Every blockchain transaction is <strong>publicly visible</strong>—yet actors remain pseudonymous. 
                  Detection exploits the gap: transparent behavior betrays hidden identity.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-3">Industry State (2025)</h4>
              <div className="grid grid-cols-2 gap-4 text-center">
                <StatCard value="&lt;500ms" label="Target latency for crypto screening" />
                <StatCard value="98%" label="GNN phishing detection rate" />
                <StatCard value="68.6%" label="Address identification rate" />
                <StatCard value="1B+" label="Addresses mapped (Chainalysis)" />
              </div>
            </div>
            
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-3">Evolution of Detection</h4>
              <div className="relative pl-4 border-l-2 border-slate-600 space-y-3">
                <div className="relative"><span className="absolute -left-[21px] w-3 h-3 rounded-full bg-slate-600"></span><span className="text-slate-400 text-sm">2013-16:</span> <span className="text-slate-300">Basic heuristics (common-input-ownership)</span></div>
                <div className="relative"><span className="absolute -left-[21px] w-3 h-3 rounded-full bg-slate-500"></span><span className="text-slate-400 text-sm">2017-19:</span> <span className="text-slate-300">Supervised ML on labeled datasets (Elliptic)</span></div>
                <div className="relative"><span className="absolute -left-[21px] w-3 h-3 rounded-full bg-amber-600"></span><span className="text-slate-400 text-sm">2020-22:</span> <span className="text-slate-300">GNNs for network-level fraud detection</span></div>
                <div className="relative"><span className="absolute -left-[21px] w-3 h-3 rounded-full bg-amber-500"></span><span className="text-slate-400 text-sm">2023-25:</span> <span className="text-slate-300">Temporal GNNs + ensemble methods + LLM analysis</span></div>
              </div>
            </div>

            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-3">Key Industry Players</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Chainalysis</span>
                  <span className="text-slate-500">1B+ addresses, 55K+ entities</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">TRM Labs</span>
                  <span className="text-slate-500">500+ queries/min, 30+ chains</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Elliptic</span>
                  <span className="text-slate-500">122K labeled subgraphs dataset</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Architecture Diagram */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 delay-100 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-sm">2</span>
          System Architecture Overview
        </h3>
        
        <DiagramBlock 
          title="Multi-Modal Crypto Fraud Detection Pipeline"
          caption="Each layer addresses different fraud modalities: rules catch known patterns, ML catches statistical anomalies, GNNs catch coordinated behavior."
        >
{`┌─────────────────────────────────────────────────────────────────────────────┐
│                     CRYPTO FRAUD DETECTION ARCHITECTURE                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────┐     ┌─────────────────────────────────────────┐   │
│  │  BLOCKCHAIN DATA    │     │         STREAMING LAYER                 │   │
│  │  ─────────────────  │     │  ┌─────────┐  ┌─────────┐  ┌─────────┐  │   │
│  │  • Transactions     │────▶│  │  Kafka  │─▶│  Flink  │─▶│  Redis  │  │   │
│  │  • Blocks           │     │  │ Ingest  │  │ Process │  │ Feature │  │   │
│  │  • Smart Contracts  │     │  └─────────┘  └─────────┘  │  Store  │  │   │
│  └─────────────────────┘     └──────────────────────────┬─┴─────────┘──┘   │
│                                                         │                   │
│  ┌─────────────────────┐                               ▼                   │
│  │  FEATURE ENGINEERING │     ┌─────────────────────────────────────────┐   │
│  │  ─────────────────────│     │           ML INFERENCE LAYER            │   │
│  │  • Local Features     │     │  ┌───────────┐  ┌───────────────────┐  │   │
│  │    (94 Elliptic)      │────▶│  │ Ensemble  │  │  Graph Neural     │  │   │
│  │  • Graph Features     │     │  │ XGBoost + │  │  Network Layer    │  │   │
│  │    (72 aggregated)    │     │  │ LightGBM  │  │  GraphSAGE/GAT    │  │   │
│  │  • Temporal Windows   │     │  └─────┬─────┘  └────────┬──────────┘  │   │
│  │  • Wallet Behavior    │     │        │                 │             │   │
│  └─────────────────────┘     │        └────────┬────────┘             │   │
│                               │                 ▼                       │   │
│                               │        ┌───────────────┐                │   │
│                               │        │ Score Fusion  │                │   │
│                               │        │ + Thresholds  │                │   │
│                               │        └───────┬───────┘                │   │
│                               └─────────────────┼────────────────────────┘   │
│                                                 │                           │
│           ┌────────────────────────────────────┼────────────────────────┐  │
│           │                                    ▼                        │  │
│           │  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │  │
│           │  │ Decision Engine │  │  Analyst Queue  │  │ SAR/Compliance│ │  │
│           │  │ Allow/Flag/Block│  │  HITL Dashboard │  │  Reporting    │ │  │
│           │  └─────────────────┘  └─────────────────┘  └──────────────┘ │  │
│           └─────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘

Feature Categories:
  ◆ Local Transaction: input/output counts, fees, volumes, timestamps
  ◆ Graph Aggregated: 1-hop neighbor stats, centrality measures
  ◆ Behavioral: frequency, balance evolution, gas patterns
  ◆ Network: community membership, path analysis, subgraph patterns`}
        </DiagramBlock>
      </div>

      {/* Known vs Assumed */}
      <div className={`bg-gradient-to-r from-amber-900/20 to-orange-900/20 rounded-xl p-8 border border-amber-500/30 transition-all duration-500 delay-300 ${animatedItems.includes(3) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-amber-400 mb-4">Known vs. Assumed</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-slate-100 font-medium mb-3">What We KNOW</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li>• All transactions are publicly recorded on-chain</li>
              <li>• Addresses are pseudonymous, not anonymous</li>
              <li>• Multi-input transactions link addresses to same entity</li>
              <li>• Money laundering creates distinctive graph patterns</li>
              <li>• Fraudulent wallets exhibit different velocity/behavior</li>
              <li>• Labels are scarce and arrive with significant delay</li>
            </ul>
          </div>
          <div>
            <h4 className="text-slate-100 font-medium mb-3">What We ASSUME</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li>• Clustering heuristics reliably group entity addresses</li>
              <li>• Behavioral patterns differ enough for ML separation</li>
              <li>• GNNs capture coordination invisible to local features</li>
              <li>• Historical patterns predict future attack vectors</li>
              <li>• Privacy coins can still be traced via side channels</li>
              <li>• ← These become our targets in Phase 2</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button 
          onClick={() => setActivePhase(1)}
          className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold px-8 py-3 rounded-lg transition-all hover:scale-105"
        >
          Challenge Assumptions →
        </button>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 1: CHALLENGE ASSUMPTIONS (WHY)
  // ============================================================================
  const AssumptionsPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-cyan-500 pl-6 py-2">
        <p className="text-cyan-400 font-mono text-sm tracking-widest">PHASE 2: CHALLENGE ASSUMPTIONS</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">Why do we believe these detection approaches work?</h2>
        <p className="text-slate-400 mt-2 italic">
          "To find what is solid, first name what is sand."
        </p>
      </div>

      {/* Conventional Wisdom */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-sm">1</span>
          The Conventional Wisdom
        </h3>
        
        <div className="space-y-4">
          {[
            {
              belief: "Common-input-ownership heuristic reliably clusters addresses",
              challenge: "CoinJoin, PayJoin, and collaborative transactions deliberately break this heuristic. We may be clustering only unsophisticated actors.",
              question: "What fraction of sophisticated criminals already defeat clustering?"
            },
            {
              belief: "GNNs detect money laundering because illicit flows create graph structure",
              challenge: "Legitimate DeFi protocols, exchanges, and institutional players also create complex graph patterns. High centrality isn't inherently suspicious.",
              question: "Can graph structure alone distinguish crime from commerce?"
            },
            {
              belief: "Mixer detection is possible because mixers create distinctive patterns",
              challenge: "Sophisticated mixers (Tornado Cash, Wasabi) use cryptographic techniques that break direct linkage. We detect the mixer, not the users.",
              question: "Are we detecting mixer usage or only exit points?"
            },
            {
              belief: "Temporal features reveal anomalies (transaction timing, frequency)",
              challenge: "Bots, algorithmic trading, and DeFi yield farming create legitimate high-frequency patterns. Fraudsters can mimic normal timing.",
              question: "How robust are temporal signals as adversaries adapt?"
            },
            {
              belief: "Labeled datasets (Elliptic) train generalizable models",
              challenge: "Elliptic contains 203K transactions from one timeframe. Fraud evolves; models trained on 2019 data may fail on 2025 patterns.",
              question: "How quickly do crypto fraud patterns drift?"
            }
          ].map((item, idx) => (
            <div key={idx} className="bg-slate-900/50 rounded-lg p-5">
              <div className="flex items-start gap-4">
                <span className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold text-lg flex-shrink-0">?</span>
                <div>
                  <p className="text-cyan-300 font-medium">{item.belief}</p>
                  <p className="text-slate-400 text-sm mt-2">{item.challenge}</p>
                  <p className="text-amber-400 text-sm mt-2 italic">→ {item.question}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ladder of Inference */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 delay-100 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-sm">2</span>
          Ladder of Inference: How Did We Get Here?
        </h3>
        
        <div className="bg-slate-900 rounded-lg p-6">
          <div className="flex flex-col items-center space-y-2">
            {[
              { level: "CONCLUSIONS", content: "GNNs + ensemble methods achieve 99%+ accuracy", color: "red" },
              { level: "BELIEFS", content: "Graph structure encodes illicit coordination", color: "orange" },
              { level: "ASSUMPTIONS", content: "Criminals share infrastructure due to cost/convenience", color: "yellow" },
              { level: "INTERPRETATIONS", content: "Connected wallets indicate related entities", color: "green" },
              { level: "SELECTED DATA", content: "Focus on transaction graphs, flow patterns, timing", color: "teal" },
              { level: "OBSERVABLE DATA", content: "Raw blockchain: transactions, addresses, timestamps", color: "cyan" },
            ].map((item, idx) => (
              <div key={idx} className="w-full max-w-lg">
                <div className={`bg-slate-800 border border-slate-600 rounded-lg p-3 text-center`}>
                  <p className={`text-${item.color}-400 text-xs font-mono`}>{item.level}</p>
                  <p className="text-slate-200 text-sm mt-1">{item.content}</p>
                </div>
                {idx < 5 && <div className="text-center text-slate-600 py-1">↑</div>}
              </div>
            ))}
          </div>
          <p className="text-slate-400 text-sm mt-4 text-center italic">
            "At each rung, we added interpretation. The question: which rungs are solid?"
          </p>
        </div>
      </div>

      {/* Hidden Assumptions Grid */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 delay-200 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-sm">3</span>
          Hidden Assumptions Surfaced
        </h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-cyan-900/20 border border-cyan-500/30 rounded-lg p-4">
            <h4 className="text-cyan-400 font-medium">Clustering Assumptions</h4>
            <ul className="text-slate-300 text-sm mt-2 space-y-1">
              <li>• Multi-input transactions = same owner</li>
              <li>• Change addresses can be identified</li>
              <li>• Entity behavior is consistent across addresses</li>
              <li className="text-amber-400">⚠ Weakened by: CoinJoin, PayJoin, mixing protocols</li>
            </ul>
          </div>
          
          <div className="bg-cyan-900/20 border border-cyan-500/30 rounded-lg p-4">
            <h4 className="text-cyan-400 font-medium">Behavioral Signal Assumptions</h4>
            <ul className="text-slate-300 text-sm mt-2 space-y-1">
              <li>• Fraudsters behave differently than legitimate users</li>
              <li>• Behavioral differences are statistically detectable</li>
              <li>• Patterns persist across time and market conditions</li>
              <li className="text-amber-400">⚠ Weakened by: adversarial adaptation, concept drift</li>
            </ul>
          </div>
          
          <div className="bg-cyan-900/20 border border-cyan-500/30 rounded-lg p-4">
            <h4 className="text-cyan-400 font-medium">Network Structure Assumptions</h4>
            <ul className="text-slate-300 text-sm mt-2 space-y-1">
              <li>• Money laundering creates distinctive subgraphs</li>
              <li>• GNNs can learn these structural patterns</li>
              <li>• Centrality metrics indicate node importance</li>
              <li className="text-amber-400">⚠ Weakened by: legitimate high-volume nodes, layer-2 migration</li>
            </ul>
          </div>
          
          <div className="bg-cyan-900/20 border border-cyan-500/30 rounded-lg p-4">
            <h4 className="text-cyan-400 font-medium">Label Quality Assumptions</h4>
            <ul className="text-slate-300 text-sm mt-2 space-y-1">
              <li>• Known illicit addresses are representative</li>
              <li>• Labeling captures true positive fraud</li>
              <li>• Unlabeled addresses are mostly legitimate</li>
              <li className="text-amber-400">⚠ Weakened by: survivorship bias, label scarcity (~2% labeled)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* First Principles vs Analogy */}
      <div className={`bg-gradient-to-r from-cyan-900/20 to-teal-900/20 rounded-xl p-8 border border-cyan-500/30 transition-all duration-500 delay-300 ${animatedItems.includes(3) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-cyan-400 mb-4">Are We Reasoning From First Principles or Analogy?</h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-red-400 font-medium mb-2">❌ Reasoning by Analogy</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li>"Chainalysis uses clustering, so we should too"</li>
              <li>"Elliptic achieved 0.97 F1, so GNNs work"</li>
              <li>"Traditional AML rules apply to crypto"</li>
              <li>"Industry uses GraphSAGE for fraud detection"</li>
            </ul>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-emerald-400 font-medium mb-2">✓ Reasoning From Fundamentals</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li>"Blockchains record all transactions publicly"</li>
              <li>"Money must flow through observable paths"</li>
              <li>"Information asymmetry creates detectable signals"</li>
              <li>"Coordination produces network structure"</li>
            </ul>
          </div>
        </div>
        
        <p className="text-slate-400 text-sm mt-4 italic">
          "The question is not 'What do others do?' but 'What must be true for detection to work?'"
        </p>
      </div>

      <div className="flex justify-between pt-4">
        <button 
          onClick={() => setActivePhase(0)}
          className="text-slate-400 hover:text-slate-200 font-medium px-6 py-3 transition-colors"
        >
          ← Back to Baseline
        </button>
        <button 
          onClick={() => setActivePhase(2)}
          className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-semibold px-8 py-3 rounded-lg transition-all hover:scale-105"
        >
          Drill to Axioms →
        </button>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 2: DRILL TO AXIOMS (RECURSIVE WHYS)
  // ============================================================================
  const AxiomsPhase = () => {
    const axioms = [
      {
        id: 1,
        title: "AXIOM 1: Transaction Immutability",
        statement: "Once confirmed, blockchain transactions cannot be altered or deleted—creating an indelible audit trail.",
        stoppingCriterion: "Cryptographic Law (hash functions, consensus mechanisms)",
        confidence: "High",
        evidence: "Fundamental to blockchain design—reversing confirmed transactions requires 51% attack, economically infeasible for major chains.",
        whyChain: [
          { q: "Why can we detect crypto fraud at all?", a: "Because transactions are permanently recorded" },
          { q: "Why are transactions permanently recorded?", a: "Because blockchain uses append-only distributed ledger" },
          { q: "Why is the ledger append-only?", a: "Because each block hash includes previous block hash" },
          { q: "Why can't you change historical blocks?", a: "Because that would invalidate all subsequent block hashes" },
          { q: "Why would that invalidate subsequent hashes?", a: "CRYPTOGRAPHIC HASH FUNCTIONS → STOP (First Principle)" }
        ],
        implications: [
          "All fraud leaves permanent evidence—the question is interpretation",
          "Detection is fundamentally a pattern recognition problem",
          "Historical data never degrades—models can retrain on complete history",
          "Adversaries cannot erase their tracks, only obscure them"
        ]
      },
      {
        id: 2,
        title: "AXIOM 2: Value Conservation",
        statement: "Cryptocurrency value cannot be created or destroyed within the blockchain—only transferred between addresses.",
        stoppingCriterion: "Protocol Design (UTXO model, account balance rules)",
        confidence: "High",
        evidence: "Consensus rules enforce input == output (minus fees). Attempting to create value without valid inputs fails validation.",
        whyChain: [
          { q: "Why can we trace money laundering flows?", a: "Because value must flow through traceable paths" },
          { q: "Why must value flow through paths?", a: "Because you can only spend what you received" },
          { q: "Why can you only spend what you received?", a: "Because nodes validate input existence and sufficiency" },
          { q: "Why do nodes validate inputs?", a: "Because consensus rules require valid transaction structure" },
          { q: "Why do consensus rules require this?", a: "PROTOCOL DESIGN AXIOM → STOP (First Principle)" }
        ],
        implications: [
          "Flow analysis is mathematically valid—value has provenance",
          "Scatter-gather patterns must conserve total value",
          "Mixers can obscure provenance, not eliminate it",
          "Graph traversal captures complete value flow"
        ]
      },
      {
        id: 3,
        title: "AXIOM 3: Address-Identity Gap",
        statement: "Blockchain addresses are pseudonymous—linked to identity only through external data or behavioral inference.",
        stoppingCriterion: "Design Choice (public key cryptography, no mandatory KYC)",
        confidence: "High",
        evidence: "Addresses are hash(public_key). No protocol requirement links address to real-world identity.",
        whyChain: [
          { q: "Why is de-anonymization possible?", a: "Because behavior creates linkable patterns" },
          { q: "Why does behavior create patterns?", a: "Because actors have consistent operational habits" },
          { q: "Why do actors have consistent habits?", a: "Because optimizing for different goals produces different behavior" },
          { q: "Why do different goals produce different behavior?", a: "Because behavior is goal-directed and resource-constrained" },
          { q: "Why is behavior goal-directed?", a: "ECONOMIC RATIONALITY → STOP (First Principle)" }
        ],
        implications: [
          "Detection exploits the gap between pseudonymity and anonymity",
          "Behavioral consistency enables entity clustering",
          "Perfect anonymity requires perfect behavioral mimicry",
          "Real-world constraints force detectable compromises"
        ]
      },
      {
        id: 4,
        title: "AXIOM 4: Network Effect of Fraud",
        statement: "Coordinated fraud requires coordination—and coordination creates network structure detectable by graph analysis.",
        stoppingCriterion: "Information Theory (coordination requires communication)",
        confidence: "Medium-High",
        evidence: "Organized crime requires trust networks. These manifest as transaction patterns, shared infrastructure, temporal correlation.",
        whyChain: [
          { q: "Why do GNNs detect fraud rings?", a: "Because fraud rings create distinctive graph structure" },
          { q: "Why do fraud rings create graph structure?", a: "Because coordinated actors must transact with each other" },
          { q: "Why must coordinated actors transact?", a: "Because value must flow to be useful" },
          { q: "Why must value flow between coordinators?", a: "Because trust is required and trust requires relationship" },
          { q: "Why does trust require relationship?", a: "GAME THEORY (repeated games) → STOP (First Principle)" }
        ],
        implications: [
          "GNNs are theoretically justified—structure encodes coordination",
          "Solo fraudsters leave weaker network signals",
          "Scale requires organization; organization creates structure",
          "Breaking coordination breaks detection—but also breaks crime"
        ]
      },
      {
        id: 5,
        title: "AXIOM 5: Temporal Irreversibility",
        statement: "Time flows forward on blockchain—transaction ordering is consensus-enforced and cannot be reordered post-facto.",
        stoppingCriterion: "Consensus Mechanism (block timestamps, ordering rules)",
        confidence: "High",
        evidence: "Transactions have block height and timestamp. Temporal ordering is cryptographically enforced by chain structure.",
        whyChain: [
          { q: "Why do temporal features reveal fraud?", a: "Because fraudulent behavior has different time signatures" },
          { q: "Why does fraud have different time signatures?", a: "Because fraudsters optimize for different objectives" },
          { q: "Why do different objectives produce different timing?", a: "Because objectives constrain optimal action sequences" },
          { q: "Why can timing be analyzed reliably?", a: "Because blockchain enforces temporal ordering" },
          { q: "Why is temporal ordering enforced?", a: "CONSENSUS MECHANISM DESIGN → STOP (First Principle)" }
        ],
        implications: [
          "Temporal analysis is valid—ordering is ground truth",
          "Sequence models (LSTM, Transformers) capture temporal dynamics",
          "Rush-to-exit patterns reveal imminent fraud",
          "Time-series anomaly detection has solid foundation"
        ]
      },
      {
        id: 6,
        title: "AXIOM 6: Statistical Separability",
        statement: "If fraudulent and legitimate behaviors produce different feature distributions, supervised ML can learn the decision boundary.",
        stoppingCriterion: "Statistical Learning Theory (PAC learning, VC dimension)",
        confidence: "Medium",
        evidence: "Empirical success: >99% accuracy on Elliptic dataset. Theoretical grounding in computational learning theory.",
        whyChain: [
          { q: "Why do ML models achieve high accuracy?", a: "Because fraud and legitimate behavior differ statistically" },
          { q: "Why do they differ statistically?", a: "Because different goals produce different distributions" },
          { q: "Why do different goals produce different distributions?", a: "Because behavior is optimized for objectives" },
          { q: "Why can ML learn these differences?", a: "Because statistical learning theory guarantees learnability" },
          { q: "Why does learning theory apply?", a: "MATHEMATICAL FOUNDATIONS → STOP (First Principle)" }
        ],
        implications: [
          "ML success isn't magic—it's statistical pattern recognition",
          "Performance ceiling is distribution overlap",
          "Adversarial adaptation moves distributions—requires retraining",
          "Feature engineering determines separability"
        ]
      }
    ];

    return (
      <div className="space-y-8">
        <div className="border-l-4 border-violet-500 pl-6 py-2">
          <p className="text-violet-400 font-mono text-sm tracking-widest">PHASE 3: DRILL TO AXIOMS</p>
          <h2 className="text-3xl font-serif text-slate-100 mt-2">What are the irreducible foundations of crypto fraud detection?</h2>
          <p className="text-slate-400 mt-2 italic">
            "Ask 'why' until you hit bedrock. Then build upward with certainty."
          </p>
          <div className="mt-4">
            <ReferenceLink
              section="Part II: The Six Axioms"
              anchor="part-ii-the-six-axioms"
              tooltip="Complete axiom analysis with proofs, evidence, and failure modes"
              className="text-sm"
            >
              Complete Axiom Documentation
            </ReferenceLink>
          </div>
        </div>

        {/* Axiom Cards */}
        {axioms.map((axiom, idx) => (
          <div 
            key={axiom.id}
            className={`bg-slate-800/50 rounded-xl border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(idx) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          >
            <button 
              onClick={() => toggleAxiom(axiom.id)}
              className="w-full p-6 text-left flex items-center justify-between hover:bg-slate-700/20 transition-colors rounded-xl"
            >
              <div className="flex items-center gap-4 flex-1">
                <span className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 font-bold">
                  {axiom.id}
                </span>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-slate-100">{axiom.title}</h3>
                  <p className="text-violet-400 text-sm mt-1">{axiom.stoppingCriterion} • Confidence: {axiom.confidence}</p>
                </div>
              </div>
              <span className={`text-2xl text-slate-400 transition-transform ${expandedAxioms[axiom.id] ? 'rotate-180' : ''}`}>
                ⌄
              </span>
            </button>
            
            {expandedAxioms[axiom.id] && (
              <div className="px-6 pb-6 space-y-4">
                {/* Statement */}
                <div className="bg-violet-900/20 border border-violet-500/30 rounded-lg p-4">
                  <p className="text-slate-200 font-medium">{axiom.statement}</p>
                </div>
                
                {/* Why Chain */}
                <div className="bg-slate-900/50 rounded-lg p-4">
                  <button 
                    onClick={() => toggleWhyChain(axiom.id)}
                    className="flex items-center gap-2 text-cyan-400 font-medium hover:text-cyan-300 transition-colors"
                  >
                    <span className={`transition-transform ${expandedWhyChains[axiom.id] ? 'rotate-90' : ''}`}>▶</span>
                    Show Recursive Why Chain (5 Whys)
                  </button>
                  
                  {expandedWhyChains[axiom.id] && (
                    <div className="mt-4 pl-4 border-l-2 border-violet-500/30 space-y-3">
                      {axiom.whyChain.map((step, i) => (
                        <div key={i} className="relative">
                          <span className="absolute -left-[9px] w-4 h-4 rounded-full bg-violet-500/50 text-xs flex items-center justify-center text-white">
                            {i + 1}
                          </span>
                          <div className="pl-4">
                            <p className="text-cyan-300 text-sm">{step.q}</p>
                            <p className="text-slate-300 text-sm mt-1">→ {step.a}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Evidence */}
                <div className="bg-slate-900/50 rounded-lg p-4">
                  <h4 className="text-emerald-400 font-medium text-sm">Supporting Evidence</h4>
                  <p className="text-slate-400 text-sm mt-2">{axiom.evidence}</p>
                </div>
                
                {/* Implications */}
                <div className="bg-slate-900/50 rounded-lg p-4">
                  <h4 className="text-amber-400 font-medium text-sm">Implications for System Design</h4>
                  <ul className="text-slate-300 text-sm mt-2 space-y-1">
                    {axiom.implications.map((imp, i) => (
                      <li key={i}>• {imp}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Axiom Relationship Diagram */}
        <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(6) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h3 className="text-xl font-semibold text-slate-100 mb-6">How Axioms Combine: Dependency Graph</h3>
          
          <DiagramBlock caption="Axioms build upon each other—statistical separability depends on behavioral differences, which depend on goal divergence.">
{`                    ┌─────────────────────────────────────┐
                    │  A6: STATISTICAL SEPARABILITY       │
                    │  (Mathematical foundation for ML)   │
                    └──────────────────┬──────────────────┘
                                       │
              ┌────────────────────────┼────────────────────────┐
              │                        │                        │
              ▼                        ▼                        ▼
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│ A3: ADDRESS-IDENTITY│  │ A4: NETWORK         │  │ A5: TEMPORAL        │
│ GAP                 │  │ EFFECT OF FRAUD     │  │ IRREVERSIBILITY     │
│ (Pseudonymity       │  │ (Coordination       │  │ (Time ordering      │
│  enables detection) │  │  creates structure) │  │  is ground truth)   │
└─────────┬───────────┘  └─────────┬───────────┘  └─────────┬───────────┘
          │                        │                        │
          └────────────────────────┼────────────────────────┘
                                   │
                    ┌──────────────┴──────────────┐
                    │                             │
                    ▼                             ▼
      ┌─────────────────────────┐  ┌─────────────────────────┐
      │ A1: TRANSACTION         │  │ A2: VALUE               │
      │ IMMUTABILITY            │  │ CONSERVATION            │
      │ (Permanent record)      │  │ (Flow is traceable)     │
      └─────────────────────────┘  └─────────────────────────┘
                    │                             │
                    └──────────────┬──────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────────┐
                    │   BLOCKCHAIN FUNDAMENTALS   │
                    │  (Cryptography, Consensus)  │
                    └─────────────────────────────┘`}
          </DiagramBlock>
        </div>

        <div className="flex justify-between pt-4">
          <button 
            onClick={() => setActivePhase(1)}
            className="text-slate-400 hover:text-slate-200 font-medium px-6 py-3 transition-colors"
          >
            ← Back to Assumptions
          </button>
          <button 
            onClick={() => setActivePhase(3)}
            className="bg-violet-500 hover:bg-violet-400 text-slate-900 font-semibold px-8 py-3 rounded-lg transition-all hover:scale-105"
          >
            Understand Mechanisms →
          </button>
        </div>
      </div>
    );
  };

  // ============================================================================
  // PHASE 3: MECHANISMS (HOW)
  // ============================================================================
  const MechanismsPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-emerald-500 pl-6 py-2">
        <p className="text-emerald-400 font-mono text-sm tracking-widest">PHASE 4: UNDERSTAND MECHANISMS</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">How do the axioms combine to enable detection?</h2>
        <p className="text-slate-400 mt-2 italic">
          "Now we rebuild from bedrock—understanding each gear, each lever."
        </p>
        <div className="mt-4">
          <ReferenceLink
            section="Part III: Mechanisms"
            anchor="part-iii-mechanismsfrom-axioms-to-algorithms"
            tooltip="Complete technical implementation details with code examples"
            className="text-sm"
          >
            Full Technical Documentation
          </ReferenceLink>
        </div>
      </div>

      {/* Mechanism 1: Wallet Clustering */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">1</span>
          Mechanism: Wallet Clustering De-anonymization
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-emerald-400 font-medium mb-3">From Axioms to Algorithm</h4>
            <div className="bg-slate-900/50 rounded-lg p-4 space-y-3">
              <div className="flex items-start gap-2">
                <span className="text-violet-400 font-mono text-xs">A1</span>
                <span className="text-slate-300 text-sm">Transactions are immutable → We have complete history</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-violet-400 font-mono text-xs">A2</span>
                <span className="text-slate-300 text-sm">Value conserved → Multi-input requires ownership of all inputs</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-violet-400 font-mono text-xs">A3</span>
                <span className="text-slate-300 text-sm">Address-identity gap → Behavior links addresses</span>
              </div>
              <div className="text-emerald-300 text-sm mt-4 p-3 bg-emerald-900/20 rounded-lg">
                <strong>⟹ Common-Input-Ownership Heuristic:</strong> Addresses co-spent in one transaction belong to same entity.
              </div>
            </div>
            
            <div className="mt-4 bg-slate-900/50 rounded-lg p-4">
              <h5 className="text-amber-400 text-sm font-medium mb-2">Key Metrics</h5>
              <ul className="text-slate-300 text-sm space-y-1">
                <li>• <strong>68.59%</strong> address identification rate</li>
                <li>• <strong>55,000+</strong> business entities mapped (Chainalysis)</li>
                <li>• <strong>1B+</strong> addresses in knowledge graphs</li>
              </ul>
            </div>
          </div>
          
          <div>
            <DiagramBlock title="Clustering Heuristics">
{`  Common-Input-Ownership Heuristic:
  
  Transaction TX1:
  ┌─────────────────────────────────┐
  │ INPUTS         │ OUTPUTS       │
  ├─────────────────┼───────────────┤
  │ Address A (0.5)│ Address X (0.8)│
  │ Address B (0.3)│ Address Y (0.2)│ ← Change
  │ Address C (0.2)│               │
  └─────────────────┴───────────────┘
       │
       ▼
  INFERENCE: A, B, C belong to same entity
  (because spending requires private keys)
  
  Change Address Detection:
  • Typically the smaller output
  • No prior transaction history
  • Same address type as inputs`}
            </DiagramBlock>
          </div>
        </div>
      </div>

      {/* Mechanism 2: GNN Detection */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 delay-100 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">2</span>
          Mechanism: Graph Neural Network Fraud Detection
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-emerald-400 font-medium mb-3">From Axioms to Architecture</h4>
            <div className="bg-slate-900/50 rounded-lg p-4 space-y-3">
              <div className="flex items-start gap-2">
                <span className="text-violet-400 font-mono text-xs">A4</span>
                <span className="text-slate-300 text-sm">Coordination creates structure → GNNs capture structure</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-violet-400 font-mono text-xs">A6</span>
                <span className="text-slate-300 text-sm">Statistical separability → Structure differs fraud vs. legitimate</span>
              </div>
              <div className="text-emerald-300 text-sm mt-4 p-3 bg-emerald-900/20 rounded-lg">
                <strong>⟹ GNN Pipeline:</strong> GraphSAGE embeddings → XGBoost classification → Interpretable scores
              </div>
            </div>
            
            <div className="mt-4 bg-slate-900/50 rounded-lg p-4">
              <h5 className="text-amber-400 text-sm font-medium mb-2">Production Architecture (NVIDIA Blueprint)</h5>
              <ul className="text-slate-300 text-sm space-y-1">
                <li>• GraphSAGE: hidden_channels=16, n_hops=1</li>
                <li>• Feature aggregation: mean/max neighbor pooling</li>
                <li>• Final classifier: XGBoost on embeddings</li>
                <li>• <strong>0.872 AUROC</strong> on IEEE-CIS dataset</li>
              </ul>
            </div>
          </div>
          
          <div>
            <DiagramBlock title="GNN Message Passing">
{`  GraphSAGE Aggregation (2-hop example):
  
       Target Node v
            │
    ┌───────┼───────┐
    │       │       │
    ▼       ▼       ▼
   u1      u2      u3    (1-hop neighbors)
    │       │       │
  ┌─┴─┐   ┌─┴─┐   ┌─┴─┐
  w1 w2   w3 w4   w5 w6  (2-hop neighbors)
  
  Algorithm:
  1. AGGREGATE: h_N(v) = MEAN({h_u : u ∈ N(v)})
  2. UPDATE: h_v = σ(W · CONCAT(h_v, h_N(v)))
  3. REPEAT for k layers
  
  Money Laundering Patterns Detected:
  ┌──────────────┬────────────────────────┐
  │ Scatter-     │ ●─→●─→●─→●            │
  │ Gather       │  └→●─↗                │
  ├──────────────┼────────────────────────┤
  │ Peeling      │ ●─→●─→●─→●─→●         │
  │ Chain        │  ↓  ↓  ↓  ↓           │
  ├──────────────┼────────────────────────┤
  │ Gather-      │ ●─↘                    │
  │ Scatter      │ ●─→●─→●               │
  │              │ ●─↗   ↘●              │
  └──────────────┴────────────────────────┘`}
            </DiagramBlock>
          </div>
        </div>
      </div>

      {/* Mechanism 3: Ensemble + Active Learning */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 delay-200 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">3</span>
          Mechanism: Ensemble Methods + Active Learning
        </h3>

        <DiagramBlock title="Production ML Pipeline with Human-in-the-Loop">
{`┌─────────────────────────────────────────────────────────────────────────────┐
│                    ENSEMBLE + ACTIVE LEARNING PIPELINE                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                       FEATURE ENGINEERING                             │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                │  │
│  │  │ Local (94)   │  │ Graph (72)   │  │ Temporal     │                │  │
│  │  │ tx_amount    │  │ neighbor_max │  │ velocity_24h │                │  │
│  │  │ input_count  │  │ betweenness  │  │ time_delta   │                │  │
│  │  │ fee_rate     │  │ degree_cent  │  │ hour_of_day  │                │  │
│  │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘                │  │
│  │         └─────────────────┼─────────────────┘                        │  │
│  └───────────────────────────┼───────────────────────────────────────────┘  │
│                              ▼                                              │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                       ENSEMBLE MODELS                                 │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐     ┌──────────────┐ │  │
│  │  │  XGBoost   │  │ LightGBM   │  │  CatBoost  │ ──▶ │   STACKING   │ │  │
│  │  │  (Recall)  │  │  (Speed)   │  │(Categorical)│     │ Meta-Learner │ │  │
│  │  └────────────┘  └────────────┘  └────────────┘     └──────┬───────┘ │  │
│  └───────────────────────────────────────────────────────────┼───────────┘  │
│                                                              ▼              │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                    DECISION ENGINE + ACTIVE LEARNING                  │  │
│  │                                                                       │  │
│  │    Score > 0.9 ──────────────▶ AUTO-BLOCK (SAR filing)               │  │
│  │                                                                       │  │
│  │    0.4 < Score < 0.9 ────────▶ ANALYST QUEUE                         │  │
│  │         │                          │                                  │  │
│  │         │   ┌──────────────────────┼──────────────────────┐          │  │
│  │         │   │  ACTIVE LEARNING     │                      │          │  │
│  │         │   │  Query Strategy:     ▼                      │          │  │
│  │         │   │  • Uncertainty    ┌─────────┐               │          │  │
│  │         │   │    Sampling       │ ANALYST │──▶ LABEL      │          │  │
│  │         │   │  • Margin-based   │ REVIEW  │               │          │  │
│  │         │   │  • Committee      └─────────┘               │          │  │
│  │         │   │                         │                   │          │  │
│  │         │   │  4x efficiency gain     ▼                   │          │  │
│  │         │   │  (1K vs 4K labels)  FEEDBACK LOOP           │          │  │
│  │         │   └─────────────────────────┼───────────────────┘          │  │
│  │         │                             │                               │  │
│  │    Score < 0.4 ──────────────▶ AUTO-ALLOW                            │  │
│  │                                       │                               │  │
│  └───────────────────────────────────────┼───────────────────────────────┘  │
│                                          │                                  │
│                                          ▼                                  │
│                                    DAILY RETRAIN                            │
│                                  (PayPal frequency)                         │
└─────────────────────────────────────────────────────────────────────────────┘

Performance Metrics (State-of-the-Art):
┌────────────────┬───────────┬──────────────────────────────────────┐
│ Metric         │ Value     │ Notes                                │
├────────────────┼───────────┼──────────────────────────────────────┤
│ Accuracy       │ 99%       │ Stacking ensemble with SHAP features │
│ Precision      │ 0.99      │ Using AUPRC, not accuracy            │
│ Recall         │ 0.99      │ XGBoost with SMOTE resampling        │
│ AUC-ROC        │ 0.99      │ Top-30 SHAP-selected features        │
│ False Positive │ 0.5%      │ Industry benchmark target            │
└────────────────┴───────────┴──────────────────────────────────────┘`}
        </DiagramBlock>
      </div>

      {/* Feynman Test */}
      <div className={`bg-gradient-to-r from-emerald-900/20 to-teal-900/20 rounded-xl p-8 border border-emerald-500/30 transition-all duration-500 delay-300 ${animatedItems.includes(3) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-emerald-400 mb-4">Feynman Test: Can You Explain It Simply?</h3>
        
        <div className="bg-slate-900/50 rounded-lg p-6">
          <p className="text-slate-300 leading-relaxed">
            <span className="text-emerald-300 font-medium">Imagine a city where every transaction is posted on a public bulletin board.</span>
            {" "}People use pseudonyms instead of real names, but everything they buy and sell is visible.
          </p>
          <p className="text-slate-300 leading-relaxed mt-4">
            <span className="text-emerald-300 font-medium">Criminals think they're anonymous, but they leave patterns:</span>
            {" "}They spend from the same wallet multiple times. They send money through chains of accounts that eventually converge. 
            They transact at unusual hours or in unusual amounts.
          </p>
          <p className="text-slate-300 leading-relaxed mt-4">
            <span className="text-emerald-300 font-medium">Our detection systems learn these patterns:</span>
            {" "}Graph neural networks see the network structure—who's connected to whom. 
            Ensemble models spot statistical anomalies. And human analysts verify the edge cases, 
            feeding their decisions back to make the models smarter.
          </p>
          <p className="text-amber-400 text-sm mt-6 italic">
            "If you can't explain it simply, you don't understand it well enough." — Feynman
          </p>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <button 
          onClick={() => setActivePhase(2)}
          className="text-slate-400 hover:text-slate-200 font-medium px-6 py-3 transition-colors"
        >
          ← Back to Axioms
        </button>
        <button 
          onClick={() => setActivePhase(4)}
          className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold px-8 py-3 rounded-lg transition-all hover:scale-105"
        >
          Apply Knowledge →
        </button>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 4: APPLICATION (WHEN/WHERE)
  // ============================================================================
  const ApplicationPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-pink-500 pl-6 py-2">
        <p className="text-pink-400 font-mono text-sm tracking-widest">PHASE 5: CONTEXTUALIZE & APPLY</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">Where does this understanding apply—and where does it break?</h2>
        <p className="text-slate-400 mt-2 italic">
          "Every map has edges. Know yours."
        </p>
        <div className="mt-4">
          <ReferenceLink
            section="Part IV: Boundaries"
            anchor="part-iv-boundaries-and-failure-modes"
            tooltip="When axioms fail: privacy coins, L2 solutions, advanced mixing"
            className="text-sm"
          >
            Failure Mode Analysis
          </ReferenceLink>
        </div>
      </div>

      {/* Boundary Conditions */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400 text-sm">1</span>
          Boundary Conditions: Where Detection Fails
        </h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
            <h4 className="text-red-400 font-medium mb-3">🚫 Privacy Coins (Monero, Zcash)</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li>• Ring signatures break common-input heuristic</li>
              <li>• Stealth addresses defeat clustering</li>
              <li>• RingCT hides transaction amounts</li>
              <li className="text-amber-400">⚠ Axiom A3 weakened: behavioral signals harder to extract</li>
            </ul>
            <p className="text-slate-400 text-xs mt-3">
              <strong>Mitigation:</strong> Timing analysis, off-chain correlation (proved in Kivimäki case 2024)
            </p>
          </div>
          
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
            <h4 className="text-red-400 font-medium mb-3">🚫 Layer 2 Solutions (Lightning, Rollups)</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li>• Off-chain transactions invisible to blockchain</li>
              <li>• Only settlement transactions recorded</li>
              <li>• Volume aggregation obscures individual flows</li>
              <li className="text-amber-400">⚠ Axiom A1 weakened: not all transactions visible</li>
            </ul>
            <p className="text-slate-400 text-xs mt-3">
              <strong>Mitigation:</strong> Channel capacity analysis, settlement pattern detection
            </p>
          </div>
          
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
            <h4 className="text-red-400 font-medium mb-3">🚫 Advanced Mixing (Tornado Cash)</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li>• Zero-knowledge proofs break flow linkage</li>
              <li>• Deposits and withdrawals cryptographically unlinkable</li>
              <li>• Fixed denomination prevents amount correlation</li>
              <li className="text-amber-400">⚠ Axiom A2 preserved but provenance obscured</li>
            </ul>
            <p className="text-slate-400 text-xs mt-3">
              <strong>Mitigation:</strong> Detect mixer usage (not individual users), timing/amount patterns
            </p>
          </div>
          
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
            <h4 className="text-red-400 font-medium mb-3">🚫 Cross-Chain Bridges</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li>• Value exits one chain, enters another</li>
              <li>• Different address spaces break linkage</li>
              <li>• Atomic swaps add another layer of abstraction</li>
              <li className="text-amber-400">⚠ Axiom A4 weakened: network structure fragmented</li>
            </ul>
            <p className="text-slate-400 text-xs mt-3">
              <strong>Mitigation:</strong> Cross-chain graph analysis (TRM Labs covers 30+ chains)
            </p>
          </div>
        </div>
      </div>

      {/* Transfer Opportunities */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 delay-100 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400 text-sm">2</span>
          Transfer Opportunities: Same Axioms, Different Domains
        </h3>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-lg p-4">
            <h4 className="text-emerald-400 font-medium mb-3">💳 Traditional AML</h4>
            <p className="text-slate-300 text-sm">
              Same axioms apply: value conservation, network effects, temporal patterns. 
              Techniques transfer directly to SWIFT/ACH monitoring.
            </p>
            <p className="text-emerald-300 text-xs mt-3">Axioms A2, A4, A5, A6 all transfer</p>
          </div>
          
          <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-lg p-4">
            <h4 className="text-emerald-400 font-medium mb-3">🛡️ Bot Detection</h4>
            <p className="text-slate-300 text-sm">
              Behavioral consistency axiom (A3) applies: bots have different distributions than humans. 
              GNN techniques detect bot networks.
            </p>
            <p className="text-emerald-300 text-xs mt-3">Axioms A3, A4, A6 transfer</p>
          </div>
          
          <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-lg p-4">
            <h4 className="text-emerald-400 font-medium mb-3">🔗 Supply Chain Fraud</h4>
            <p className="text-slate-300 text-sm">
              Network effect axiom (A4) applies: coordinated fraud creates structure. 
              GNN node classification identifies anomalous suppliers.
            </p>
            <p className="text-emerald-300 text-xs mt-3">Axioms A4, A5, A6 transfer</p>
          </div>
        </div>
      </div>

      {/* Decision Framework */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 delay-200 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400 text-sm">3</span>
          Architecture Decision Framework
        </h3>

        <DiagramBlock title="Decision Tree: Selecting Detection Approach">
{`                        START: New Crypto Fraud Detection System
                                        │
                                        ▼
                        ┌───────────────────────────────┐
                        │ What is the primary use case? │
                        └───────────────────────────────┘
                                        │
            ┌───────────────────────────┼───────────────────────────┐
            │                           │                           │
            ▼                           ▼                           ▼
    ┌───────────────┐         ┌───────────────┐         ┌───────────────┐
    │ Real-time     │         │ Batch AML     │         │ Investigation │
    │ Screening     │         │ Analysis      │         │ Support       │
    │ (<500ms)      │         │ (minutes-hrs) │         │ (human-led)   │
    └───────┬───────┘         └───────┬───────┘         └───────┬───────┘
            │                         │                         │
            ▼                         ▼                         ▼
    ┌───────────────┐         ┌───────────────┐         ┌───────────────┐
    │ • XGBoost     │         │ • Full GNN    │         │ • Knowledge   │
    │ • Pre-computed│         │   Pipeline    │         │   Graph       │
    │   GNN embeds  │         │ • Subgraph    │         │ • Clustering  │
    │ • Redis cache │         │   Patterns    │         │ • Attribution │
    │ • Flink stream│         │ • Active Learn│         │ • Explainability
    └───────────────┘         └───────────────┘         └───────────────┘
    
    
    Latency vs. Sophistication Tradeoff:
    ┌────────────────────────────────────────────────────────────────┐
    │                                                                │
    │  Latency    │ Rules │ XGBoost │ GNN Embeds │ Full GNN │ Human │
    │  ───────────┼───────┼─────────┼────────────┼──────────┼───────│
    │  <10ms      │  ✓    │   ✓     │     ✓      │    ✗     │   ✗   │
    │  <100ms     │  ✓    │   ✓     │     ✓      │    ~     │   ✗   │
    │  <1 second  │  ✓    │   ✓     │     ✓      │    ✓     │   ✗   │
    │  minutes    │  ✓    │   ✓     │     ✓      │    ✓     │   ~   │
    │                                                                │
    │  Sophistication: Low ──────────────────────────────────▶ High  │
    └────────────────────────────────────────────────────────────────┘`}
        </DiagramBlock>
      </div>

      {/* Regulatory Context */}
      <div className={`bg-gradient-to-r from-pink-900/20 to-rose-900/20 rounded-xl p-8 border border-pink-500/30 transition-all duration-500 delay-300 ${animatedItems.includes(3) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-pink-400 mb-4">Regulatory Context</h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-pink-300 font-medium mb-3">Compliance Requirements</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li><strong>BSA/AML:</strong> SAR filing for suspicious activity</li>
              <li><strong>FATF Travel Rule:</strong> Originator/beneficiary data sharing</li>
              <li><strong>EU AI Act:</strong> High-risk AI system documentation</li>
              <li><strong>GDPR Article 22:</strong> Right to explanation of automated decisions</li>
            </ul>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-pink-300 font-medium mb-3">Explainability Requirements</h4>
            <ul className="text-slate-300 text-sm space-y-2">
              <li><strong>SHAP Values:</strong> Feature contribution to individual predictions</li>
              <li><strong>Risk Insights:</strong> Human-readable reason codes</li>
              <li><strong>Audit Trail:</strong> Complete decision provenance</li>
              <li><strong>Model Cards:</strong> Documentation of capabilities and limitations</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <button 
          onClick={() => setActivePhase(3)}
          className="text-slate-400 hover:text-slate-200 font-medium px-6 py-3 transition-colors"
        >
          ← Back to Mechanisms
        </button>
        <button 
          onClick={() => setActivePhase(5)}
          className="bg-pink-500 hover:bg-pink-400 text-slate-900 font-semibold px-8 py-3 rounded-lg transition-all hover:scale-105"
        >
          Test Understanding →
        </button>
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
        question: "Why does the Common-Input-Ownership heuristic work?",
        options: [
          { id: 'a', text: "Because blockchain transactions are encrypted" },
          { id: 'b', text: "Because spending inputs requires possession of all private keys" },
          { id: 'c', text: "Because regulators require identity verification" },
          { id: 'd', text: "Because mixers combine transactions" }
        ],
        correct: 'b',
        axiom: "A2: Value Conservation",
        explanation: "To spend multiple inputs in one transaction, you must sign with all corresponding private keys—implying common ownership."
      },
      {
        id: 2,
        question: "Which axiom is most weakened by privacy coins like Monero?",
        options: [
          { id: 'a', text: "A1: Transaction Immutability" },
          { id: 'b', text: "A2: Value Conservation" },
          { id: 'c', text: "A3: Address-Identity Gap (behavioral signals)" },
          { id: 'd', text: "A6: Statistical Separability" }
        ],
        correct: 'c',
        axiom: "A3: Address-Identity Gap",
        explanation: "Ring signatures and stealth addresses make behavioral analysis much harder—though timing attacks still work in some cases."
      },
      {
        id: 3,
        question: "Why are GNNs theoretically justified for fraud detection?",
        options: [
          { id: 'a', text: "Because they process faster than traditional ML" },
          { id: 'b', text: "Because coordination creates network structure (A4)" },
          { id: 'c', text: "Because blockchains are encrypted" },
          { id: 'd', text: "Because they require less training data" }
        ],
        correct: 'b',
        axiom: "A4: Network Effect of Fraud",
        explanation: "Coordinated fraud requires trust networks, which manifest as graph structure. GNNs are designed to learn from structure."
      },
      {
        id: 4,
        question: "What is the fundamental limitation of clustering heuristics?",
        options: [
          { id: 'a', text: "They require too much computation" },
          { id: 'b', text: "CoinJoin and mixing deliberately break the heuristics" },
          { id: 'c', text: "Blockchain data is incomplete" },
          { id: 'd', text: "Regulators don't accept the results" }
        ],
        correct: 'b',
        axiom: "Assumption Challenge",
        explanation: "Privacy-enhancing techniques like CoinJoin deliberately break common-input-ownership, limiting clustering to unsophisticated actors."
      },
      {
        id: 5,
        question: "Why does active learning achieve 4x efficiency in analyst labeling?",
        options: [
          { id: 'a', text: "Analysts work faster with AI assistance" },
          { id: 'b', text: "Uncertainty sampling selects most informative cases, not random" },
          { id: 'c', text: "Models are pretrained on more data" },
          { id: 'd', text: "Fraud patterns are simpler than expected" }
        ],
        correct: 'b',
        axiom: "A6: Statistical Separability",
        explanation: "By selecting cases where the model is most uncertain, active learning maximizes information gain per label—1K labels match 4K random."
      }
    ];

    const handleAnswer = (questionId, optionId) => {
      setQuizAnswers(prev => ({ ...prev, [questionId]: optionId }));
    };

    const calculateScore = () => {
      return questions.reduce((score, q) => {
        return quizAnswers[q.id] === q.correct ? score + 1 : score;
      }, 0);
    };

    return (
      <div className="space-y-8">
        <div className="border-l-4 border-indigo-500 pl-6 py-2">
          <p className="text-indigo-400 font-mono text-sm tracking-widest">PHASE 6: SYNTHESIS</p>
          <h2 className="text-3xl font-serif text-slate-100 mt-2">Test Your First Principles Understanding</h2>
          <p className="text-slate-400 mt-2 italic">
            "Understanding is not memorization—it's the ability to derive from axioms."
          </p>
        </div>

        {/* Quiz Questions */}
        <div className="space-y-6">
          {questions.map((q, idx) => (
            <div 
              key={q.id}
              className={`bg-slate-800/50 rounded-xl p-6 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(idx) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            >
              <div className="flex items-start gap-4">
                <span className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold flex-shrink-0">
                  {q.id}
                </span>
                <div className="flex-1">
                  <h4 className="text-slate-100 font-medium mb-4">{q.question}</h4>
                  
                  <div className="space-y-2">
                    {q.options.map(option => {
                      const isSelected = quizAnswers[q.id] === option.id;
                      const isCorrect = showResults && option.id === q.correct;
                      const isWrong = showResults && isSelected && option.id !== q.correct;
                      
                      return (
                        <button
                          key={option.id}
                          onClick={() => !showResults && handleAnswer(q.id, option.id)}
                          className={`w-full text-left p-3 rounded-lg border transition-all ${
                            isCorrect 
                              ? 'bg-emerald-900/30 border-emerald-500 text-emerald-300' 
                              : isWrong 
                                ? 'bg-red-900/30 border-red-500 text-red-300'
                                : isSelected 
                                  ? 'bg-indigo-900/30 border-indigo-500 text-indigo-300'
                                  : 'bg-slate-900/50 border-slate-700 text-slate-300 hover:border-slate-500'
                          }`}
                          disabled={showResults}
                        >
                          <span className="font-mono text-sm mr-2">{option.id}.</span>
                          {option.text}
                        </button>
                      );
                    })}
                  </div>
                  
                  {showResults && (
                    <div className="mt-4 p-4 bg-slate-900/50 rounded-lg">
                      <p className="text-violet-400 text-sm font-medium">Grounded in: {q.axiom}</p>
                      <p className="text-slate-400 text-sm mt-2">{q.explanation}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Results */}
        {!showResults ? (
          <div className="flex justify-center">
            <button 
              onClick={() => setShowResults(true)}
              className="bg-indigo-500 hover:bg-indigo-400 text-slate-900 font-semibold px-8 py-3 rounded-lg transition-all hover:scale-105"
              disabled={Object.keys(quizAnswers).length < questions.length}
            >
              Check Answers
            </button>
          </div>
        ) : (
          <div className={`bg-gradient-to-r from-indigo-900/20 to-violet-900/20 rounded-xl p-8 border border-indigo-500/30 transition-all duration-500 ${animatedItems.includes(5) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="text-center">
              <div className="text-5xl font-bold text-indigo-400 mb-4">
                {calculateScore()} / {questions.length}
              </div>
              <p className="text-slate-300">
                {calculateScore() === questions.length 
                  ? "Perfect! You've internalized the axioms."
                  : calculateScore() >= 3 
                    ? "Strong understanding. Review the axiom connections for missed questions."
                    : "Consider revisiting the Axioms phase to strengthen foundations."
                }
              </p>
            </div>
          </div>
        )}

        {/* Summary Card */}
        <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(6) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h3 className="text-xl font-semibold text-slate-100 mb-6">The Irreducible Core: Six Axioms Summary</h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { num: 1, name: "Transaction Immutability", desc: "Permanent audit trail" },
              { num: 2, name: "Value Conservation", desc: "Flow is traceable" },
              { num: 3, name: "Address-Identity Gap", desc: "Behavior reveals identity" },
              { num: 4, name: "Network Effect", desc: "Coordination creates structure" },
              { num: 5, name: "Temporal Irreversibility", desc: "Time ordering is ground truth" },
              { num: 6, name: "Statistical Separability", desc: "ML learns decision boundaries" },
            ].map(axiom => (
              <div key={axiom.num} className="bg-slate-900/50 rounded-lg p-4 border border-slate-700/50">
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-6 h-6 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 text-xs font-bold">
                    {axiom.num}
                  </span>
                  <span className="text-slate-100 font-medium text-sm">{axiom.name}</span>
                </div>
                <p className="text-slate-400 text-xs">{axiom.desc}</p>
              </div>
            ))}
          </div>
          
          <p className="text-slate-500 text-sm mt-6 text-center italic">
            "The ledger sees all. Understanding makes it speak."
          </p>
        </div>

        <div className="flex justify-between pt-4">
          <button 
            onClick={() => setActivePhase(4)}
            className="text-slate-400 hover:text-slate-200 font-medium px-6 py-3 transition-colors"
          >
            ← Back to Application
          </button>
          <button 
            onClick={() => {
              setActivePhase(0);
              setQuizAnswers({});
              setShowResults(false);
              setExpandedAxioms({});
              setExpandedWhyChains({});
            }}
            className="bg-slate-700 hover:bg-slate-600 text-slate-100 font-semibold px-8 py-3 rounded-lg transition-all hover:scale-105"
          >
            Restart Journey ↺
          </button>
        </div>
      </div>
    );
  };

  // ============================================================================
  // MAIN RENDER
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {onBack && (
                <button 
                  onClick={onBack}
                  className="text-slate-400 hover:text-slate-200 transition-colors"
                >
                  ← Back
                </button>
              )}
              <div>
                <h1 className="text-xl font-serif text-slate-100">Cryptocurrency Fraud Detection</h1>
                <p className="text-xs text-slate-500 font-mono">FIRST PRINCIPLES ANALYSIS</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">For AI Architects & Fraud Analysts</p>
            </div>
          </div>
        </div>
      </header>

      {/* Phase Navigation */}
      <nav className="border-b border-slate-800 bg-slate-900/50">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {phases.map((phase) => {
              const isActive = activePhase === phase.id;
              
              // Color classes based on phase
              const colorClasses = {
                amber: isActive ? 'bg-amber-500/20 text-amber-400 border-amber-500/50' : '',
                cyan: isActive ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50' : '',
                violet: isActive ? 'bg-violet-500/20 text-violet-400 border-violet-500/50' : '',
                emerald: isActive ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' : '',
                pink: isActive ? 'bg-pink-500/20 text-pink-400 border-pink-500/50' : '',
                indigo: isActive ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/50' : '',
              };
              
              return (
                <button
                  key={phase.id}
                  onClick={() => setActivePhase(phase.id)}
                  className={`flex flex-col items-center justify-center min-w-[80px] px-4 py-3 rounded-xl font-medium text-sm whitespace-nowrap transition-all ${
                    isActive 
                      ? `${colorClasses[phase.color]} border` 
                      : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  <span className="text-2xl mb-1">{phase.icon}</span>
                  <span className="text-xs tracking-wide">{phase.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {renderPhase()}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-12">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700/30">
            <h3 className="text-lg font-semibold text-slate-100 mb-4">📚 Companion Documentation</h3>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Fundamentals */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-amber-400 border-b border-amber-500/30 pb-2">🎯 Fundamentals</h4>
                <div className="space-y-2">
                  <ReferenceLink
                    section="First Principles Approach"
                    anchor="prelude-why-first-principles"
                    tooltip="The philosophical foundation for axiom-level understanding"
                    className="block w-full text-sm"
                  >
                    First Principles Framework
                  </ReferenceLink>
                  <ReferenceLink
                    section="Crypto Fraud Vectors"
                    anchor="the-five-fraud-vectors"
                    tooltip="Complete analysis of cryptocurrency fraud types"
                    className="block w-full text-sm"
                  >
                    Fraud Vector Analysis
                  </ReferenceLink>
                  <ReferenceLink
                    section="Six Axioms"
                    anchor="part-ii-the-six-axioms"
                    tooltip="The irreducible foundations of crypto fraud detection"
                    className="block w-full text-sm"
                  >
                    Core Axioms
                  </ReferenceLink>
                </div>
              </div>

              {/* Technical Implementation */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-emerald-400 border-b border-emerald-500/30 pb-2">⚙️ Implementation</h4>
                <div className="space-y-2">
                  <ReferenceLink
                    section="GNN Pipeline"
                    anchor="graph-neural-network-pipeline"
                    tooltip="GraphSAGE, GAT, and temporal GNN architectures"
                    className="block w-full text-sm"
                  >
                    Graph Neural Networks
                  </ReferenceLink>
                  <ReferenceLink
                    section="Wallet Clustering"
                    anchor="wallet-clustering-and-de-anonymization"
                    tooltip="Common-input-ownership and change address detection"
                    className="block w-full text-sm"
                  >
                    Clustering Heuristics
                  </ReferenceLink>
                  <ReferenceLink
                    section="Streaming Architecture"
                    anchor="real-time-streaming-architecture"
                    tooltip="Kafka, Flink, Redis for sub-100ms detection"
                    className="block w-full text-sm"
                  >
                    Real-time Systems
                  </ReferenceLink>
                </div>
              </div>

              {/* Advanced Topics */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-violet-400 border-b border-violet-500/30 pb-2">🧠 Advanced</h4>
                <div className="space-y-2">
                  <ReferenceLink
                    section="Boundary Conditions"
                    anchor="part-iv-boundaries-and-failure-modes"
                    tooltip="When axioms fail: privacy coins, L2, mixing"
                    className="block w-full text-sm"
                  >
                    Failure Modes
                  </ReferenceLink>
                  <ReferenceLink
                    section="Active Learning"
                    anchor="active-learning-strategies"
                    tooltip="4x efficiency gains through intelligent sampling"
                    className="block w-full text-sm"
                  >
                    Analyst Integration
                  </ReferenceLink>
                  <ReferenceLink
                    section="Explainability"
                    anchor="part-vii-regulatory-context"
                    tooltip="SHAP, LIME, and regulatory compliance"
                    className="block w-full text-sm"
                  >
                    Explainability & Compliance
                  </ReferenceLink>
                </div>
              </div>
            </div>

            {/* Quick Reference Row */}
            <div className="mt-6 pt-4 border-t border-slate-700/30">
              <h4 className="text-lg font-medium text-cyan-400 mb-3 text-center">🔍 Quick Reference</h4>
              <div className="grid md:grid-cols-4 gap-3">
                <ReferenceLink
                  section="Architecture Diagrams"
                  anchor="appendix-a-architecture-diagrams"
                  tooltip="Complete system architecture visualizations"
                  className="block w-full text-sm text-center justify-center"
                >
                  📐 Diagrams
                </ReferenceLink>
                <ReferenceLink
                  section="Formulas & Queries"
                  anchor="appendix-b-key-formulas-and-queries"
                  tooltip="SQL queries, Python code, and implementation snippets"
                  className="block w-full text-sm text-center justify-center"
                >
                  🧮 Formulas
                </ReferenceLink>
                <ReferenceLink
                  section="Technology Stack"
                  anchor="appendix-c-technology-stack-recommendations"
                  tooltip="Recommended tools and technologies"
                  className="block w-full text-sm text-center justify-center"
                >
                  🛠️ Tech Stack
                </ReferenceLink>
                <ReferenceLink
                  section="Further Reading"
                  anchor="appendix-d-further-reading"
                  tooltip="Academic papers, books, and resources"
                  className="block w-full text-sm text-center justify-center"
                >
                  📚 Reading
                </ReferenceLink>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-700/30 text-center">
              <p className="text-slate-400 text-sm italic">
                "The ledger sees all. Understanding makes it speak."
              </p>
              <p className="text-slate-500 text-xs mt-2">
                <a 
                  href={COMPANION_MD_BASE_URL} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-slate-300 transition-colors"
                >
                  View Complete Companion Documentation →
                </a>
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CryptoFraudFirstPrinciplesGuide;
