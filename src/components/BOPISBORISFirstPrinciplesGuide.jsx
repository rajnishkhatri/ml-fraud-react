import React, { useState, useEffect } from 'react';

// ============================================================================
// FIRST PRINCIPLES DEEP DIVE: BOPIS & BORIS FRAUD DETECTION
// A recursive exploration from surface knowledge to irreducible axioms
// For AI Architects, Fraud Analysts, and System Designers
// ============================================================================
//
// "The bird that would escape the cage must first understand the cage is made of air."
//
// Here we trace the paradox at the heart of omnichannel fraud:
// the thief wants distance, yet the goods demand proximity.
// Buy Online, Pick Up In Store. Buy Online, Return In Store.
// The convergence point—where the ghost must become flesh.
//
// ============================================================================

// GitHub URL for companion markdown document
const COMPANION_MD_BASE_URL = 'https://github.com/rajnishkhatri/ml-fraud-react/blob/main/docs/bopis-boris-first-principles-companion.md';

// Supplementary deep dive URLs
const SUPPLEMENTARY_URLS = {
  graphsage: 'https://github.com/rajnishkhatri/ml-fraud-react/blob/main/docs/supplementaryExplanations/01_graphsage_fraud_detection.md',
  shap: 'https://github.com/rajnishkhatri/ml-fraud-react/blob/main/docs/supplementaryExplanations/02_shap_explainability.md',
  evaluationMetrics: 'https://github.com/rajnishkhatri/ml-fraud-react/blob/main/docs/supplementaryExplanations/evaluation-metrics-bopis-boris-deep-dive.md',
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
        className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border border-emerald-600/50 bg-emerald-900/20 text-emerald-300 hover:text-emerald-100 hover:border-emerald-500 transition-all duration-200 hover:bg-emerald-800/30 ${className}`}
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

const BOPISBORISFirstPrinciplesGuide = ({ onBack }) => {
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
        <h2 className="text-3xl font-serif text-slate-100 mt-2">What is BOPIS/BORIS Fraud at its most literal level?</h2>
        <p className="text-slate-400 mt-2 italic">
          "The convergence point—where the ghost must become flesh, where the digital meets the door."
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
              <h4 className="text-amber-400 font-medium mb-3">What Is BOPIS/BORIS Fraud?</h4>
              <p className="text-slate-300 leading-relaxed">
                <span className="text-amber-300">BOPIS</span> (Buy Online, Pick Up In Store) and{' '}
                <span className="text-amber-300">BORIS</span> (Buy Online, Return In Store) fraud 
                exploit the convergence of digital transactions and physical fulfillment—where 
                the abstractions of online commerce must crystallize into a body at a location.
              </p>
              <div className="mt-4 p-4 bg-slate-800/50 rounded-lg font-mono text-sm">
                <p className="text-slate-400">// The fundamental paradox:</p>
                <p className="text-amber-300">FRAUDSTER GOAL: Maximum distance from identity</p>
                <p className="text-emerald-300">BOPIS CONSTRAINT: Must physically appear</p>
                <p className="text-violet-300">RESOLUTION: The convergence point is the trap</p>
              </div>
            </div>
            
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-3 flex items-center justify-between">
                The Five Fraud Rivers (What We Observe)
                <ReferenceLink
                  section="Part I: The Five Rivers"
                  anchor="part-i-the-five-rivers-of-omnichannel-theft"
                  tooltip="Detailed analysis of each fraud vector with real-world examples"
                >
                  Complete Analysis
                </ReferenceLink>
              </h4>
              <ul className="text-slate-300 space-y-3">
                <li className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <span className="text-amber-500">→</span>
                    <div>
                      <strong>The Verification Void:</strong> BOPIS removes shipping address verification
                      <p className="text-xs text-slate-400 mt-1">7% BOPIS fraud rate vs 4.6% traditional delivery</p>
                    </div>
                  </div>
                  <ReferenceLink
                    section="Verification Void"
                    anchor="1-the-verification-void-bopis-without-a-shipping-address"
                    tooltip="How removing shipping address nullifies legacy fraud rules"
                    className="text-xs"
                  >
                    Details
                  </ReferenceLink>
                </li>
                <li className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <span className="text-amber-500">→</span>
                    <div>
                      <strong>The Cash Conversion:</strong> BORIS as monetization engine
                      <p className="text-xs text-slate-400 mt-1">12.7% BORIS return fraud rate, 80-90% value recovery</p>
                    </div>
                  </div>
                  <ReferenceLink
                    section="Cash Conversion"
                    anchor="2-the-cash-conversion-boris-as-monetization-engine"
                    tooltip="Return-to-gift-card as optimal cash-out mechanism"
                    className="text-xs"
                  >
                    Details
                  </ReferenceLink>
                </li>
                <li className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <span className="text-amber-500">→</span>
                    <div>
                      <strong>Mule Networks:</strong> Industrial-scale theft infrastructure
                      <p className="text-xs text-slate-400 mt-1">$30-45B annual ORC loss, 65% fake jobs are reshipping</p>
                    </div>
                  </div>
                  <ReferenceLink
                    section="Mule Networks"
                    anchor="3-the-mule-network-scaling-through-distributed-bodies"
                    tooltip="Graph analysis for detecting recruitment patterns"
                    className="text-xs"
                  >
                    Details
                  </ReferenceLink>
                </li>
                <li className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <span className="text-amber-500">→</span>
                    <div>
                      <strong>ATO + BOPIS:</strong> Compound attack with stored payments
                      <p className="text-xs text-slate-400 mt-1">24M US households hit by loyalty ATO in 2021</p>
                    </div>
                  </div>
                  <ReferenceLink
                    section="Compound Attack"
                    anchor="4-the-compound-attack-account-takeover-plus-bopis"
                    tooltip="How ATO amplifies BOPIS vulnerability"
                    className="text-xs"
                  >
                    Details
                  </ReferenceLink>
                </li>
                <li className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <span className="text-amber-500">→</span>
                    <div>
                      <strong>The Pandemic Lesson:</strong> Friction reduction = fraud expansion
                      <p className="text-xs text-slate-400 mt-1">55% YoY BOPIS fraud increase during curbside pivot</p>
                    </div>
                  </div>
                  <ReferenceLink
                    section="Pandemic Lesson"
                    anchor="5-the-pandemic-lesson-when-friction-disappears"
                    tooltip="How CX improvements become fraud improvements"
                    className="text-xs"
                  >
                    Details
                  </ReferenceLink>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="space-y-4">
            {/* Visual: The Convergence Point */}
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-4">The Convergence Point</h4>
              <div className="relative">
                <svg viewBox="0 0 300 200" className="w-full h-48">
                  {/* Online Transaction Cloud */}
                  <ellipse cx="75" cy="60" rx="55" ry="35" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5,5" />
                  <text x="75" y="55" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="bold">ONLINE</text>
                  <text x="75" y="68" textAnchor="middle" fill="#94a3b8" fontSize="8">Abstract</text>
                  <text x="75" y="78" textAnchor="middle" fill="#94a3b8" fontSize="8">Placeless</text>
                  
                  {/* Physical Store */}
                  <rect x="175" y="25" width="100" height="70" fill="none" stroke="#10b981" strokeWidth="2" />
                  <text x="225" y="55" textAnchor="middle" fill="#34d399" fontSize="10" fontWeight="bold">STORE</text>
                  <text x="225" y="68" textAnchor="middle" fill="#94a3b8" fontSize="8">Physical</text>
                  <text x="225" y="78" textAnchor="middle" fill="#94a3b8" fontSize="8">Located</text>
                  
                  {/* Convergence Arrow */}
                  <path d="M 130 60 L 165 60" stroke="#8b5cf6" strokeWidth="3" markerEnd="url(#arrow)" />
                  <defs>
                    <marker id="arrow" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                      <path d="M0,0 L0,6 L9,3 z" fill="#8b5cf6" />
                    </marker>
                  </defs>
                  
                  {/* Convergence Point */}
                  <circle cx="150" cy="140" r="35" fill="none" stroke="#8b5cf6" strokeWidth="3" />
                  <text x="150" y="135" textAnchor="middle" fill="#a78bfa" fontSize="9" fontWeight="bold">CONVERGENCE</text>
                  <text x="150" y="148" textAnchor="middle" fill="#c4b5fd" fontSize="8">Body + Location</text>
                  <text x="150" y="158" textAnchor="middle" fill="#c4b5fd" fontSize="8">= DETECTION</text>
                  
                  {/* Connecting lines */}
                  <line x1="75" y1="95" x2="125" y2="115" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="225" y1="95" x2="175" y2="115" stroke="#10b981" strokeWidth="1" strokeDasharray="3,3" />
                </svg>
              </div>
              <p className="text-slate-400 text-sm mt-2 text-center italic">
                "The fraudster who chooses BOPIS trades anonymity for speed. In that trade—light."
              </p>
            </div>
            
            {/* The Dual Loss Model */}
            <div className="bg-slate-900/50 rounded-lg p-5">
              <h4 className="text-amber-400 font-medium mb-3">The Dual Loss Model</h4>
              <p className="text-slate-300 text-sm mb-3">
                BORIS fraud creates compounding losses that traditional fraud models don't capture:
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-slate-300 text-sm">Original transaction chargeback</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span className="text-slate-300 text-sm">Merchandise already given to fraudster</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-slate-300 text-sm">Gift card/store credit issued on return</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                  <span className="text-slate-300 text-sm">Gift card liquidated = cash to fraudster</span>
                </div>
              </div>
              <div className="mt-4 p-3 bg-red-900/20 border border-red-700/30 rounded-lg">
                <p className="text-red-300 text-sm font-mono">
                  Total Loss = Chargeback + Merchandise + Gift Card Value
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
            <div className="text-3xl font-bold text-amber-400">7%</div>
            <div className="text-sm text-slate-400 mt-1">BOPIS Fraud Rate</div>
            <div className="text-xs text-slate-500">(vs 4.6% traditional)</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-emerald-400">12.7%</div>
            <div className="text-sm text-slate-400 mt-1">BORIS Return Fraud</div>
            <div className="text-xs text-slate-500">(48% higher than non-store)</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-violet-400">$45B</div>
            <div className="text-sm text-slate-400 mt-1">Annual ORC Loss (US)</div>
            <div className="text-xs text-slate-500">FBI estimate</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-cyan-400">24M</div>
            <div className="text-sm text-slate-400 mt-1">Households w/ Loyalty ATO</div>
            <div className="text-xs text-slate-500">2021 data</div>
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
          "A tool without understanding is a borrowed hand. Question the hand."
        </p>
      </div>

      {/* Common Beliefs to Challenge */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6">The Seven Beliefs We Must Question</h3>
        
        <div className="space-y-4">
          {[
            {
              belief: "AVS (Address Verification) catches address-based fraud",
              reality: "BOPIS has no shipping address to verify. AVS only checks billing address numbers—not street names. The fundamental input is missing.",
              implication: "You must build new signals: IP-to-store distance, device location history, pickup behavior patterns"
            },
            {
              belief: "More data always improves fraud detection",
              reality: "Fraudsters with 'fullz' (complete identity packages) have as much data as you do. Information asymmetry collapses.",
              implication: "Focus on behavioral signals that cannot be purchased: typing cadence, navigation patterns, device interactions"
            },
            {
              belief: "XGBoost is always the best model for fraud",
              reality: "XGBoost excels at tabular per-transaction classification. It cannot see graph structure—the relationships between accounts, devices, and addresses.",
              implication: "Layer models: XGBoost for transaction scoring + GNN for network analysis + rules for known patterns"
            },
            {
              belief: "Real-time scoring is sufficient",
              reality: "You don't know pickup behavior, return patterns, or gift card liquidation until after authorization. Some fraud is only visible post-fulfillment.",
              implication: "Build two temporal layers: pre-auth (real-time) and post-fulfillment (near-time) detection"
            },
            {
              belief: "Fraud is an adversarial but static problem",
              reality: "Fraudsters read the same research you do. They A/B test against your defenses. Model drift includes intentional evasion.",
              implication: "Continuous monitoring, rapid retraining, human-in-the-loop feedback loops"
            },
            {
              belief: "More friction reduces fraud",
              reality: "Friction reduces fraud AND legitimate transactions. The business cost of false positives often exceeds fraud losses.",
              implication: "Design for invisible verification: behavioral biometrics, device trust, risk-based step-up"
            },
            {
              belief: "AI can fully automate fraud detection",
              reality: "Novel fraud patterns emerge through analyst investigation. Ground truth requires human labeling. Regulations require explainability.",
              implication: "Analysts are not vestigial. They are label generators, pattern discoverers, and calibrators."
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
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-cyan-400 text-lg">◇</span>
                    <p className="text-slate-100 font-medium">Belief: "{item.belief}"</p>
                  </div>
                </div>
                <span className={`text-cyan-400 transition-transform ${expandedWhyChains[`assumption-${idx}`] ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </button>
              
              {expandedWhyChains[`assumption-${idx}`] && (
                <div className="px-5 pb-5 border-t border-slate-700/50 pt-4">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="text-red-400 text-sm font-bold mt-0.5">REALITY:</span>
                      <p className="text-slate-300 text-sm">{item.reality}</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-emerald-400 text-sm font-bold mt-0.5">THEREFORE:</span>
                      <p className="text-slate-300 text-sm">{item.implication}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* The Why Chain */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(8) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-sm">↓</span>
          The Why Chain: Drilling to Bedrock
          <ReferenceLink
            section="First Principles"
            anchor="prelude-why-first-principles-for-bopisboris"
            tooltip="The philosophical foundation of first principles thinking"
          >
            Full Method
          </ReferenceLink>
        </h3>
        
        <div className="bg-slate-900/50 rounded-lg p-6">
          <p className="text-slate-400 mb-4 italic">Why can we detect BOPIS fraud at all? Follow the chain:</p>
          
          <div className="space-y-3 pl-4 border-l-2 border-cyan-500/30">
            <div className="flex items-center gap-3">
              <span className="text-cyan-400 font-bold">Q:</span>
              <span className="text-slate-300">Why can we detect BOPIS fraud?</span>
            </div>
            <div className="flex items-center gap-3 pl-4">
              <span className="text-emerald-400 font-bold">A:</span>
              <span className="text-slate-300">Because fraudsters behave differently than legitimate customers.</span>
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-cyan-400 font-bold">Q:</span>
              <span className="text-slate-300">Why do they behave differently?</span>
            </div>
            <div className="flex items-center gap-3 pl-4">
              <span className="text-emerald-400 font-bold">A:</span>
              <span className="text-slate-300">Because they have different goals (convert value, minimize risk) than customers (receive goods they want).</span>
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-cyan-400 font-bold">Q:</span>
              <span className="text-slate-300">Why do different goals create detectable signals?</span>
            </div>
            <div className="flex items-center gap-3 pl-4">
              <span className="text-emerald-400 font-bold">A:</span>
              <span className="text-slate-300">Because the physical world constrains behavior—goods must be collected, returns must be processed, value must be extracted.</span>
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-cyan-400 font-bold">Q:</span>
              <span className="text-slate-300">Why do physical constraints matter for BOPIS specifically?</span>
            </div>
            <div className="flex items-center gap-3 pl-4">
              <span className="text-emerald-400 font-bold">A:</span>
              <span className="text-slate-300">Because BOPIS requires a body at a location at a time—the fraudster cannot remain purely digital.</span>
            </div>
            
            <div className="mt-4 p-4 bg-violet-900/20 border border-violet-700/30 rounded-lg">
              <p className="text-violet-300 font-medium">⬡ BEDROCK REACHED</p>
              <p className="text-slate-300 mt-2">
                BOPIS fraud is detectable because <span className="text-violet-300 font-semibold">physical goods demand physical presence</span>.
                This is an irreducible constraint—it cannot be engineered away by the fraudster.
              </p>
            </div>
          </div>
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
        <h2 className="text-3xl font-serif text-slate-100 mt-2">What are the irreducible truths?</h2>
        <p className="text-slate-400 mt-2 italic">
          "Remove any axiom, and a category of attack slips through unseen."
        </p>
      </div>

      {/* The Five Axioms */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-2 flex items-center gap-3">
          The Five Axioms of Omnichannel Fraud Detection
          <ReferenceLink
            section="Part II: The Five Axioms"
            anchor="part-ii-the-five-axioms-of-omnichannel-fraud-detection"
            tooltip="Complete axiom derivations with mathematical foundations"
          >
            Deep Dive
          </ReferenceLink>
        </h3>
        <p className="text-slate-400 mb-6">Click each axiom to reveal its implications and when it fails.</p>
        
        <div className="space-y-4">
          {[
            {
              id: 'axiom-1',
              number: '1',
              title: 'Physical Goods Demand Physical Presence',
              quote: '"The stolen thing must land somewhere."',
              core: 'BOPIS requires a body at a location. The fraudster cannot remain purely digital.',
              signals: ['Geolocation: IP vs pickup store distance', 'Timing: Order-to-pickup velocity', 'Frequency: Pickups per identity', 'Verification: Credential presentation'],
              failure: 'Digital goods. Gift card codes emailed. Proxies sent in place of fraudster.',
              color: 'amber'
            },
            {
              id: 'axiom-2',
              number: '2',
              title: 'Information Asymmetry Favors the Defender',
              quote: '"The thief carries an incomplete map."',
              core: 'The fraudster knows stolen data. The defender sees both sides—the transaction AND the history.',
              signals: ['Velocity deviation from baseline', 'Time-of-day anomalies', 'Category/merchant novelty', 'Location deviation'],
              failure: 'Fullz (complete identity packages). Insider attacks. New accounts with no history.',
              color: 'emerald'
            },
            {
              id: 'axiom-3',
              number: '3',
              title: 'Goal Divergence Creates Behavioral Signatures',
              quote: '"Different hungers leave different tracks."',
              core: 'Legitimate customers want goods. Fraudsters want value conversion. Different goals = different behaviors.',
              signals: ['Checkout timing (browsing vs scripted)', 'Product selection (use vs resale)', 'Pickup urgency', 'Return patterns'],
              failure: 'Patient fraudsters who mimic normal behavior. Triangulation fraud where end-customer is legitimate.',
              color: 'cyan'
            },
            {
              id: 'axiom-4',
              number: '4',
              title: 'Coordination Leaves Graph Scars',
              quote: '"When wolves hunt in packs, the snow remembers their paths."',
              core: 'Fraud rings share infrastructure: devices, IPs, addresses. Sharing creates graph structure.',
              signals: ['Betweenness centrality (bridge nodes)', 'Community detection (clusters)', 'Shared identifier analysis', 'Temporal motifs'],
              failure: 'Operational security. Using each identifier once. Rotating infrastructure rapidly.',
              color: 'violet'
            },
            {
              id: 'axiom-5',
              number: '5',
              title: 'Statistical Separability Enables Classification',
              quote: '"The grape and the stone may be ground together, but the wine tells them apart."',
              core: 'For ML to work, fraud and legitimate transactions must be distinguishable in feature space.',
              signals: ['The other axioms guarantee this separation exists', 'Feature engineering surfaces it', 'Models encode it', 'Evaluation measures it'],
              failure: 'When all axioms fail simultaneously. When adversarial adaptation erases all signals.',
              color: 'pink'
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
                  <span className={`w-10 h-10 rounded-full bg-${axiom.color}-500/20 flex items-center justify-center text-${axiom.color}-400 font-bold flex-shrink-0`}>
                    {axiom.number}
                  </span>
                  <div>
                    <h4 className={`text-${axiom.color}-400 font-semibold`}>{axiom.title}</h4>
                    <p className="text-slate-400 text-sm mt-1 italic">{axiom.quote}</p>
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
                        <span key={i} className={`px-3 py-1 rounded-full bg-${axiom.color}-500/10 text-${axiom.color}-300 text-xs border border-${axiom.color}-500/20`}>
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

      {/* Axiom Interaction Diagram */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(6) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6">How the Axioms Interact</h3>
        
        <div className="bg-slate-900/50 rounded-lg p-6">
          <svg viewBox="0 0 400 280" className="w-full h-64">
            {/* Axiom 5 at top - the result */}
            <rect x="125" y="10" width="150" height="50" rx="8" fill="none" stroke="#ec4899" strokeWidth="2" />
            <text x="200" y="30" textAnchor="middle" fill="#f472b6" fontSize="10" fontWeight="bold">AXIOM 5</text>
            <text x="200" y="45" textAnchor="middle" fill="#94a3b8" fontSize="8">Statistical Separability</text>
            
            {/* Connecting lines to Axiom 5 */}
            <line x1="75" y1="100" x2="150" y2="55" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3,3" />
            <line x1="325" y1="100" x2="250" y2="55" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3,3" />
            <line x1="200" y1="130" x2="200" y2="60" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3,3" />
            
            {/* Foundation axioms */}
            <rect x="10" y="90" width="130" height="50" rx="8" fill="none" stroke="#f59e0b" strokeWidth="2" />
            <text x="75" y="110" textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="bold">AXIOM 1</text>
            <text x="75" y="125" textAnchor="middle" fill="#94a3b8" fontSize="8">Physical Presence</text>
            
            <rect x="260" y="90" width="130" height="50" rx="8" fill="none" stroke="#10b981" strokeWidth="2" />
            <text x="325" y="110" textAnchor="middle" fill="#34d399" fontSize="9" fontWeight="bold">AXIOM 2</text>
            <text x="325" y="125" textAnchor="middle" fill="#94a3b8" fontSize="8">Info Asymmetry</text>
            
            <rect x="85" y="160" width="110" height="50" rx="8" fill="none" stroke="#06b6d4" strokeWidth="2" />
            <text x="140" y="180" textAnchor="middle" fill="#22d3ee" fontSize="9" fontWeight="bold">AXIOM 3</text>
            <text x="140" y="195" textAnchor="middle" fill="#94a3b8" fontSize="8">Goal Divergence</text>
            
            <rect x="205" y="160" width="110" height="50" rx="8" fill="none" stroke="#8b5cf6" strokeWidth="2" />
            <text x="260" y="180" textAnchor="middle" fill="#a78bfa" fontSize="9" fontWeight="bold">AXIOM 4</text>
            <text x="260" y="195" textAnchor="middle" fill="#94a3b8" fontSize="8">Graph Scars</text>
            
            {/* Cross-connections */}
            <line x1="140" y1="140" x2="75" y2="145" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
            <line x1="260" y1="160" x2="325" y2="140" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
            <line x1="195" y1="180" x2="205" y2="180" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
            
            {/* Legend */}
            <text x="200" y="240" textAnchor="middle" fill="#64748b" fontSize="9">
              Each axiom contributes unique signals →
            </text>
            <text x="200" y="255" textAnchor="middle" fill="#64748b" fontSize="9">
              → Combined signals enable statistical separation
            </text>
            <text x="200" y="270" textAnchor="middle" fill="#ec4899" fontSize="9" fontStyle="italic">
              "Remove any axiom, and a category of attack slips through."
            </text>
          </svg>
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
        <p className="text-emerald-400 font-mono text-sm tracking-widest">PHASE 4: UNDERSTAND MECHANISMS</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">How does the detection machinery actually work?</h2>
        <p className="text-slate-400 mt-2 italic">
          "Axioms tell you what to look for. Architecture tells you how to look in time."
        </p>
      </div>

      {/* Dual-Layer Architecture */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">1</span>
          The Dual-Layer Architecture
          <ReferenceLink
            section="Architecture"
            anchor="the-dual-layer-model"
            tooltip="Complete architecture with code examples"
          >
            Full Details
          </ReferenceLink>
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-amber-500">
            <h4 className="text-amber-400 font-medium mb-3">Layer 1: Pre-Authorization (Real-Time)</h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Decision window:</span>
                <span className="text-slate-200 font-mono">&lt;100ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Question:</span>
                <span className="text-slate-200">Should we approve this order?</span>
              </div>
              <div>
                <span className="text-slate-400">Features:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {['Account velocity', 'Device signals', 'Geolocation', 'Time patterns'].map(f => (
                    <span key={f} className="px-2 py-0.5 bg-amber-500/10 text-amber-300 text-xs rounded">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Model:</span>
                <span className="text-slate-200">XGBoost / LightGBM</span>
              </div>
            </div>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5 border-l-4 border-violet-500">
            <h4 className="text-violet-400 font-medium mb-3">Layer 2: Post-Fulfillment (Near-Time)</h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Decision window:</span>
                <span className="text-slate-200 font-mono">Hours to days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Question:</span>
                <span className="text-slate-200">Should we flag this account?</span>
              </div>
              <div>
                <span className="text-slate-400">Features:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {['Pickup behavior', 'Return patterns', 'Graph analysis', 'Cross-channel'].map(f => (
                    <span key={f} className="px-2 py-0.5 bg-violet-500/10 text-violet-300 text-xs rounded">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Model:</span>
                <span className="text-slate-200">GNN + LSTM</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-slate-900/50 rounded-lg">
          <p className="text-slate-400 text-sm">
            <span className="text-emerald-400 font-medium">Why two layers?</span> Because information available at authorization is incomplete. 
            You don't know yet how they'll behave at pickup. You don't know if they'll return for gift cards. 
            The second layer catches what the first cannot see.
          </p>
        </div>
      </div>

      {/* Feature Engineering */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">2</span>
          Feature Engineering: Surfacing the Axioms
          <ReferenceLink
            section="Features"
            anchor="feature-engineering-the-rfm-foundation"
            tooltip="Complete feature code with examples"
          >
            Code Examples
          </ReferenceLink>
        </h3>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-cyan-400 font-medium mb-3 text-sm">RFM Features (Baseline)</h4>
            <ul className="text-slate-300 text-xs space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-cyan-500">•</span>
                <span><code className="text-cyan-300">tx_count_Nd</code> — Transaction count in N days</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-500">•</span>
                <span><code className="text-cyan-300">avg_amount_Nd</code> — Average amount in window</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-500">•</span>
                <span><code className="text-cyan-300">bopis_ratio_Nd</code> — BOPIS share of orders</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-500">•</span>
                <span><code className="text-cyan-300">return_ratio_Nd</code> — Return frequency</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-amber-400 font-medium mb-3 text-sm">BOPIS-Specific Features</h4>
            <ul className="text-slate-300 text-xs space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-amber-500">•</span>
                <span><code className="text-amber-300">pickup_distance</code> — IP to store (haversine)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500">•</span>
                <span><code className="text-amber-300">impossible_travel</code> — Speed &gt; 550mph</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500">•</span>
                <span><code className="text-amber-300">order_pickup_lag</code> — Hours until collection</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-500">•</span>
                <span><code className="text-amber-300">store_novelty</code> — First time at location</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-violet-400 font-medium mb-3 text-sm">Temporal Features (von Mises)</h4>
            <ul className="text-slate-300 text-xs space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-violet-500">•</span>
                <span><code className="text-violet-300">circular_mean</code> — Typical shopping hour</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500">•</span>
                <span><code className="text-violet-300">kappa</code> — Concentration of timing</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500">•</span>
                <span><code className="text-violet-300">time_anomaly</code> — Deviation from pattern</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500">•</span>
                <span><code className="text-violet-300">weekend_ratio</code> — Weekend activity</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-4 p-4 bg-emerald-900/20 border border-emerald-700/30 rounded-lg">
          <p className="text-emerald-300 text-sm font-mono">
            # Von Mises captures circular time—midnight and 11:59 PM are adjacent<br/>
            # A 3 AM transaction for a 9-5 shopper is highly anomalous<br/>
            # Research shows 13% increase in fraud savings from these features
          </p>
        </div>
      </div>

      {/* Real-Time Pipeline */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">3</span>
          The Real-Time Scoring Pipeline
          <ReferenceLink
            section="Pipeline"
            anchor="the-real-time-scoring-pipeline"
            tooltip="Architecture diagram and latency budgets"
          >
            Architecture
          </ReferenceLink>
        </h3>
        
        <div className="bg-slate-900/50 rounded-lg p-6">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            {[
              { name: 'Order Event', color: 'amber', latency: '<10ms' },
              { name: 'Feature Store', color: 'cyan', latency: '<5ms' },
              { name: 'Model Serving', color: 'emerald', latency: '<10ms' },
              { name: 'Decision', color: 'violet', latency: '<5ms' }
            ].map((step, idx) => (
              <React.Fragment key={step.name}>
                <div className={`bg-${step.color}-500/10 border border-${step.color}-500/30 rounded-lg px-4 py-3 text-center`}>
                  <p className={`text-${step.color}-400 font-medium text-sm`}>{step.name}</p>
                  <p className="text-slate-400 text-xs font-mono">{step.latency}</p>
                </div>
                {idx < 3 && <span className="text-slate-500">→</span>}
              </React.Fragment>
            ))}
          </div>
          
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-slate-800/50 rounded-lg p-4">
              <h5 className="text-cyan-400 font-medium text-sm mb-2">Feature Store (Redis)</h5>
              <p className="text-slate-400 text-xs">
                Pre-computed RFM features enable sub-5ms retrieval. 
                Without pre-computation, you'd query the transaction database on every request.
              </p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <h5 className="text-emerald-400 font-medium text-sm mb-2">Model Serving (Triton)</h5>
              <p className="text-slate-400 text-xs">
                GPU-accelerated inference with dynamic batching.
                &gt;400K inferences/second, P99 &lt;2ms.
              </p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <h5 className="text-violet-400 font-medium text-sm mb-2">Total Latency Budget</h5>
              <p className="text-slate-400 text-xs">
                Target: &lt;100ms end-to-end.
                Typical: &lt;30ms achieved.
                Headroom for feature expansion.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Graph Neural Networks */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(3) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm">4</span>
          Graph Neural Networks for Ring Detection
          <ReferenceLink
            section="GNN"
            anchor="graph-neural-networks-for-ring-detection"
            tooltip="GraphSAGE implementation with Neo4j integration"
          >
            Implementation
          </ReferenceLink>
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-violet-400 font-medium mb-4">Why Graphs?</h4>
            <p className="text-slate-300 text-sm mb-4">
              Per-transaction models cannot see relationships. But fraud rings share infrastructure:
            </p>
            <div className="space-y-2">
              {[
                { entity: 'Devices', signal: 'Same device → multiple accounts' },
                { entity: 'IP Addresses', signal: 'Same network → correlated activity' },
                { entity: 'Pickup Addresses', signal: 'Same location → mule hub' },
                { entity: 'Payment Methods', signal: 'Same dark market batch' }
              ].map(item => (
                <div key={item.entity} className="flex items-center gap-2 text-xs">
                  <span className="text-violet-400 w-24">{item.entity}:</span>
                  <span className="text-slate-400">{item.signal}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-violet-400 font-medium mb-4">GraphSAGE Architecture</h4>
            <pre className="text-xs text-slate-300 font-mono overflow-x-auto">
{`class FraudGNN(torch.nn.Module):
    def __init__(self, in_ch, hidden, out):
        self.conv1 = SAGEConv(in_ch, hidden)
        self.conv2 = SAGEConv(hidden, hidden)
        self.conv3 = SAGEConv(hidden, out)
        
    def forward(self, x, edge_index):
        x = self.conv1(x, edge_index).relu()
        x = F.dropout(x, p=0.5)
        x = self.conv2(x, edge_index).relu()
        x = self.conv3(x, edge_index)
        return x`}
            </pre>
            <p className="text-slate-400 text-xs mt-3">
              <span className="text-emerald-400">+6.38% AUC</span> improvement vs non-graph methods (Capital One ATLAS)
            </p>
          </div>
        </div>

        {/* GraphSAGE Deep Dive Panel */}
        <div className="mt-6">
          <DeepDivePanel title="GraphSAGE Implementation Details" icon="🕸️" color="violet">
            <div className="space-y-6">
              {/* Real-World Example */}
              <div>
                <h5 className="text-violet-400 font-medium mb-3">Real-World Example: Mule Network Detection</h5>
                <div className="bg-slate-900/60 rounded-lg p-4">
                  <p className="text-slate-300 text-sm mb-3">
                    A fraud ring operates 15 synthetic accounts placing BOPIS orders at 3 pickup hubs.
                    Per-transaction models see each transaction independently, but GraphSAGE sees:
                  </p>
                  <div className="grid md:grid-cols-3 gap-3 mb-4">
                    <div className="bg-slate-800/50 p-3 rounded border border-violet-500/30">
                      <span className="text-violet-400 text-xs block mb-1">Device Connections</span>
                      <span className="text-slate-200 text-sm">5 accounts → 1 device</span>
                    </div>
                    <div className="bg-slate-800/50 p-3 rounded border border-violet-500/30">
                      <span className="text-violet-400 text-xs block mb-1">Pickup Hub Overlap</span>
                      <span className="text-slate-200 text-sm">15 accounts → 3 locations</span>
                    </div>
                    <div className="bg-slate-800/50 p-3 rounded border border-violet-500/30">
                      <span className="text-violet-400 text-xs block mb-1">IP Address Cluster</span>
                      <span className="text-slate-200 text-sm">15 accounts → 2 IP ranges</span>
                    </div>
                  </div>
                  <p className="text-emerald-400 text-sm">
                    Result: All 15 accounts flagged as connected, enabling ring-level blocking.
                  </p>
                </div>
              </div>

              {/* Production Code Snippet */}
              <div>
                <h5 className="text-violet-400 font-medium mb-3">Production Architecture</h5>
                <CodeBlock language="python" title="bopis_fraud_gnn.py">
{`class BOPISFraudGNN(torch.nn.Module):
    """GraphSAGE for BOPIS/BORIS fraud ring detection."""

    def __init__(self, in_channels=32, hidden=64, out_channels=2):
        super().__init__()
        self.conv1 = SAGEConv(in_channels, hidden, aggr='mean')
        self.conv2 = SAGEConv(hidden, hidden, aggr='mean')
        self.conv3 = SAGEConv(hidden, out_channels)

    def forward(self, x, edge_index, edge_attr=None):
        # 2-hop neighborhood aggregation
        x = self.conv1(x, edge_index).relu()
        x = F.dropout(x, p=0.5, training=self.training)
        x = self.conv2(x, edge_index).relu()
        x = self.conv3(x, edge_index)
        return F.log_softmax(x, dim=1)`}
                </CodeBlock>
              </div>

              {/* Failure Cases */}
              <div>
                <h5 className="text-violet-400 font-medium mb-3">Known Failure Cases</h5>
                <div className="space-y-3">
                  <div className="bg-red-900/20 border border-red-700/30 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-red-400 text-sm font-medium">Family Sharing False Positives</span>
                      <span className="text-xs text-slate-500 bg-slate-800/50 px-2 py-0.5 rounded">Common</span>
                    </div>
                    <p className="text-slate-400 text-xs">
                      Legitimate families sharing devices/addresses trigger ring detection.
                      <span className="text-emerald-400 ml-1">Mitigation: Account linkage verification, relationship modeling.</span>
                    </p>
                  </div>
                  <div className="bg-orange-900/20 border border-orange-700/30 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-orange-400 text-sm font-medium">Temporal Evasion</span>
                      <span className="text-xs text-slate-500 bg-slate-800/50 px-2 py-0.5 rounded">Adaptive Fraud</span>
                    </div>
                    <p className="text-slate-400 text-xs">
                      Sophisticated rings rotate devices/IPs to break graph connections.
                      <span className="text-emerald-400 ml-1">Mitigation: Time-windowed graph construction, behavioral fingerprinting.</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Deep Dive Link */}
              <div className="flex gap-3 pt-2">
                <SupplementaryLink docKey="graphsage" tooltip="Complete GraphSAGE tutorial with code examples">
                  Full GraphSAGE Guide
                </SupplementaryLink>
                <SupplementaryLink docKey="graphsage" anchor="failure-case-studies" tooltip="Edge cases and mitigations">
                  Failure Case Studies
                </SupplementaryLink>
              </div>
            </div>
          </DeepDivePanel>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // PHASE 4: APPLICATION
  // ============================================================================
  const ApplicationPhase = () => (
    <div className="space-y-8">
      <div className="border-l-4 border-pink-500 pl-6 py-2">
        <p className="text-pink-400 font-mono text-sm tracking-widest">PHASE 5: MAP APPLICATIONS</p>
        <h2 className="text-3xl font-serif text-slate-100 mt-2">Where do these principles apply in practice?</h2>
        <p className="text-slate-400 mt-2 italic">
          "The analyst is not vestigial. They are label generators, pattern discoverers, and calibrators."
        </p>
      </div>

      {/* Human-in-the-Loop */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400 text-sm">1</span>
          Human-in-the-Loop: The Analyst's Role
          <ReferenceLink
            section="Analysts"
            anchor="the-fraud-analysts-role"
            tooltip="Active learning and feedback loop design"
          >
            Details
          </ReferenceLink>
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-pink-400 font-medium mb-4">Threshold-Based Escalation</h4>
            <div className="space-y-3">
              {[
                { range: '>0.90', action: 'Auto-decline', role: 'Review for false positives', color: 'red' },
                { range: '0.70-0.90', action: 'Priority queue', role: 'Investigate within 2 hours', color: 'orange' },
                { range: '0.40-0.70', action: 'Standard queue', role: 'Investigate within 24 hours', color: 'yellow' },
                { range: '<0.40', action: 'Auto-approve', role: 'Spot-check sample', color: 'green' }
              ].map(tier => (
                <div key={tier.range} className={`flex items-center gap-3 p-2 rounded bg-${tier.color}-900/20 border border-${tier.color}-700/30`}>
                  <span className={`text-${tier.color}-400 font-mono text-sm w-20`}>{tier.range}</span>
                  <span className="text-slate-300 text-sm flex-1">{tier.action}</span>
                  <span className="text-slate-400 text-xs">{tier.role}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-slate-900/50 rounded-lg p-5">
            <h4 className="text-pink-400 font-medium mb-4">Active Learning for Label Efficiency</h4>
            <p className="text-slate-300 text-sm mb-3">
              Not all transactions are equally valuable for labeling. Transactions near the decision boundary teach the model most.
            </p>
            <pre className="text-xs text-slate-300 font-mono bg-slate-800/50 p-3 rounded">
{`def select_for_review(predictions, n=100):
    """Uncertainty sampling."""
    # Most uncertain = closest to 0.5
    uncertainty = 1 - abs(predictions - 0.5) * 2
    return np.argsort(uncertainty)[-n:]`}
            </pre>
            <p className="text-slate-400 text-xs mt-3">
              Focus labeling effort where it improves the model most.
            </p>
          </div>
        </div>
      </div>

      {/* Explainability */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400 text-sm">2</span>
          Explainability: The Regulatory Imperative
          <ReferenceLink
            section="Explainability"
            anchor="explainability-the-regulatory-imperative"
            tooltip="SHAP implementation and regulatory requirements"
          >
            Requirements
          </ReferenceLink>
        </h3>
        
        <div className="bg-slate-900/50 rounded-lg p-5">
          <h4 className="text-pink-400 font-medium mb-4">SHAP-Based Decision Explanation</h4>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-slate-400 text-sm mb-3">Example output for declined BOPIS order:</p>
              <div className="bg-slate-800/50 rounded-lg p-4 font-mono text-xs">
                <p className="text-red-400 mb-2">Decision: DECLINE (score: 0.87)</p>
                <p className="text-slate-300 mb-2">Contributing factors:</p>
                <div className="space-y-1 text-slate-400">
                  <p>• bopis_count_7d = 5 <span className="text-red-400">+0.142</span></p>
                  <p>• avg_amount_deviation = 3.2σ <span className="text-red-400">+0.098</span></p>
                  <p>• device_age_days = 2 <span className="text-red-400">+0.087</span></p>
                  <p>• pickup_distance = 287mi <span className="text-red-400">+0.076</span></p>
                  <p>• return_ratio_30d = 0.62 <span className="text-red-400">+0.054</span></p>
                </div>
              </div>
            </div>
            <div>
              <p className="text-slate-400 text-sm mb-3">Why this matters:</p>
              <ul className="text-slate-300 text-sm space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-pink-500">▹</span>
                  <span><strong>GDPR Article 22:</strong> Right to explanation for automated decisions</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-500">▹</span>
                  <span><strong>CFPB Circular 2022-03:</strong> Specific reasons required for adverse actions</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-500">▹</span>
                  <span><strong>EU AI Act (2026):</strong> High-risk AI requires transparency</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-500">▹</span>
                  <span><strong>BSA/AML:</strong> SAR filing requires documented rationale</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* SHAP Deep Dive Panel */}
        <div className="mt-6">
          <DeepDivePanel title="SHAP Implementation & Production Patterns" icon="🔍" color="pink">
            <div className="space-y-6">
              {/* Waterfall Visualization */}
              <div>
                <h5 className="text-pink-400 font-medium mb-3">SHAP Waterfall: How Scores Are Built</h5>
                <div className="bg-slate-900/60 rounded-lg p-4">
                  <p className="text-slate-300 text-sm mb-3">
                    SHAP values are <strong className="text-pink-300">additive</strong>: Baseline + all SHAP values = Final prediction
                  </p>
                  <div className="bg-slate-800/60 rounded p-3 font-mono text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Baseline (avg fraud rate)</span>
                      <span className="text-blue-400">0.15</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">+ bopis_count_7d = 5</span>
                      <span className="text-red-400">+0.142</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">+ amount_deviation = 3.2σ</span>
                      <span className="text-red-400">+0.098</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">+ device_age = 2 days</span>
                      <span className="text-red-400">+0.087</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">+ pickup_distance = 287mi</span>
                      <span className="text-red-400">+0.076</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">+ other factors...</span>
                      <span className="text-red-400">+0.317</span>
                    </div>
                    <div className="border-t border-slate-600 pt-1 mt-1 flex justify-between font-semibold">
                      <span className="text-pink-400">= Final Prediction</span>
                      <span className="text-pink-400">0.87</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Explainer Selection */}
              <div>
                <h5 className="text-pink-400 font-medium mb-3">Choosing the Right SHAP Explainer</h5>
                <div className="grid md:grid-cols-3 gap-3">
                  <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-lg p-3">
                    <span className="text-emerald-400 text-sm font-medium block mb-1">TreeExplainer</span>
                    <span className="text-xs text-slate-400">XGBoost, LightGBM, Random Forest</span>
                    <div className="mt-2 text-xs">
                      <span className="text-emerald-300">Fast, Exact</span>
                    </div>
                  </div>
                  <div className="bg-violet-900/20 border border-violet-500/30 rounded-lg p-3">
                    <span className="text-violet-400 text-sm font-medium block mb-1">LinearExplainer</span>
                    <span className="text-xs text-slate-400">Logistic Regression, Linear SVM</span>
                    <div className="mt-2 text-xs">
                      <span className="text-violet-300">Fast, Exact</span>
                    </div>
                  </div>
                  <div className="bg-orange-900/20 border border-orange-500/30 rounded-lg p-3">
                    <span className="text-orange-400 text-sm font-medium block mb-1">KernelExplainer</span>
                    <span className="text-xs text-slate-400">Any model (neural networks, etc.)</span>
                    <div className="mt-2 text-xs">
                      <span className="text-orange-300">Slower, Approximate</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* GDPR-Compliant Format */}
              <div>
                <h5 className="text-pink-400 font-medium mb-3">GDPR-Compliant Customer Explanation</h5>
                <div className="bg-slate-900/60 rounded-lg p-4">
                  <CodeBlock language="python" title="gdpr_explanation_format.py">
{`def format_gdpr_explanation(explanation: SHAPExplanation) -> str:
    """Format GDPR-compliant explanation for customer."""
    feature_descriptions = {
        'bopis_count_7d': 'recent pickup order frequency',
        'pickup_distance_miles': 'distance between billing and pickup',
        'device_age_days': 'how recently your device was registered',
    }

    lines = [f"Your transaction was {explanation.decision}d due to:"]
    for contrib in explanation.top_contributors[:3]:
        desc = feature_descriptions.get(contrib['feature'], contrib['feature'])
        direction = "higher" if contrib['direction'] == 'increased' else "lower"
        lines.append(f"• Your {desc} resulted in {direction} risk")

    lines.extend([
        "",
        "You have the right to:",
        "• Request human review of this decision",
        "• Contest through our appeals process",
    ])
    return "\\n".join(lines)`}
                  </CodeBlock>
                </div>
              </div>

              {/* Common Mistakes */}
              <div>
                <h5 className="text-pink-400 font-medium mb-3">Common SHAP Mistakes to Avoid</h5>
                <div className="space-y-3">
                  <div className="bg-red-900/20 border border-red-700/30 rounded-lg p-3 flex gap-3">
                    <span className="text-red-400 text-lg">✗</span>
                    <div>
                      <span className="text-red-400 text-sm font-medium block">Confusing Feature Importance with SHAP</span>
                      <span className="text-slate-400 text-xs">Feature importance is global; SHAP is per-prediction.</span>
                    </div>
                  </div>
                  <div className="bg-red-900/20 border border-red-700/30 rounded-lg p-3 flex gap-3">
                    <span className="text-red-400 text-lg">✗</span>
                    <div>
                      <span className="text-red-400 text-sm font-medium block">Wrong Baseline</span>
                      <span className="text-slate-400 text-xs">Use explainer.expected_value, not arbitrary 0.5.</span>
                    </div>
                  </div>
                  <div className="bg-red-900/20 border border-red-700/30 rounded-lg p-3 flex gap-3">
                    <span className="text-red-400 text-lg">✗</span>
                    <div>
                      <span className="text-red-400 text-sm font-medium block">Not Verifying Additivity</span>
                      <span className="text-slate-400 text-xs">Always check: baseline + sum(SHAP) = prediction.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Deep Dive Links */}
              <div className="flex gap-3 pt-2">
                <SupplementaryLink docKey="shap" tooltip="Complete SHAP implementation guide">
                  Full SHAP Guide
                </SupplementaryLink>
                <SupplementaryLink docKey="shap" anchor="common-mistakes-to-avoid" tooltip="Detailed mistake analysis with code fixes">
                  Common Mistakes
                </SupplementaryLink>
                <SupplementaryLink docKey="shap" anchor="production-implementation" tooltip="Production-ready FraudSHAPExplainer class">
                  Production Code
                </SupplementaryLink>
              </div>
            </div>
          </DeepDivePanel>
        </div>
      </div>

      {/* Boundaries and Failures */}
      <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400 text-sm">3</span>
          Boundaries and Failure Modes
          <ReferenceLink
            section="Failures"
            anchor="part-v-boundaries-and-failures"
            tooltip="When axioms fail and how to adapt"
          >
            Edge Cases
          </ReferenceLink>
        </h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          {[
            {
              axiom: 'Physical Presence',
              failure: 'Digital goods (gift card codes emailed)',
              response: 'Separate risk tier for digital-only orders'
            },
            {
              axiom: 'Information Asymmetry',
              failure: 'Fullz economy, insider attacks',
              response: 'Behavioral biometrics, MFA, cross-channel correlation'
            },
            {
              axiom: 'Goal Divergence',
              failure: 'Patient fraudsters mimicking normal behavior',
              response: 'Longer observation windows, graph analysis'
            },
            {
              axiom: 'Graph Scars',
              failure: 'Operational security (single-use identifiers)',
              response: 'Lower thresholds, higher sensitivity in high-risk categories'
            }
          ].map((item, idx) => (
            <div key={idx} className="bg-slate-900/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-red-400 text-xs font-mono">WHEN FAILS:</span>
                <span className="text-slate-300 text-sm font-medium">{item.axiom}</span>
              </div>
              <p className="text-slate-400 text-sm mb-2">{item.failure}</p>
              <div className="flex items-center gap-2">
                <span className="text-emerald-400 text-xs font-mono">RESPONSE:</span>
                <span className="text-slate-300 text-xs">{item.response}</span>
              </div>
            </div>
          ))}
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
        question: 'Why is BOPIS fraud fundamentally different from traditional card-not-present fraud?',
        options: [
          'BOPIS has higher transaction amounts',
          'BOPIS removes shipping address verification while requiring physical presence',
          'BOPIS uses different payment networks',
          'BOPIS transactions are slower to process'
        ],
        correct: 1,
        explanation: 'BOPIS removes the shipping address—the signal legacy systems rely on—while introducing a new constraint: the fraudster must physically appear. This is the convergence point.'
      },
      {
        id: 'q2',
        question: 'Which axiom does a sophisticated fraud ring exploit when they use each mule address only once?',
        options: [
          'Physical Presence',
          'Information Asymmetry',
          'Goal Divergence',
          'Coordination Leaves Graph Scars'
        ],
        correct: 3,
        explanation: 'Operational security (single-use infrastructure) weakens the graph signal. Fewer shared identifiers mean fewer detectable connections between accounts.'
      },
      {
        id: 'q3',
        question: 'Why does BORIS fraud create "dual losses" that traditional fraud metrics miss?',
        options: [
          'Returns are processed twice',
          'Chargeback + merchandise already given + gift card issued',
          'Return shipping costs are doubled',
          'Store employees are paid overtime'
        ],
        correct: 1,
        explanation: 'The original transaction is charged back, but the merchandise was already collected AND a gift card was issued on return. The retailer loses on multiple dimensions.'
      },
      {
        id: 'q4',
        question: 'What is the primary advantage of GraphSAGE over GCN for production fraud detection?',
        options: [
          'GraphSAGE is faster to train',
          'GraphSAGE uses less memory',
          'GraphSAGE generalizes to unseen nodes (inductive learning)',
          'GraphSAGE produces more interpretable results'
        ],
        correct: 2,
        explanation: 'New accounts and transactions appear continuously. GraphSAGE can generate embeddings for nodes not seen during training, enabling real-time inference on new entities.'
      },
      {
        id: 'q5',
        question: 'Why are von Mises temporal features more effective than simple hour-of-day encoding?',
        options: [
          'They require less computation',
          'They capture circular time where midnight and 11:59 PM are adjacent',
          'They work better with categorical models',
          'They are required by GDPR'
        ],
        correct: 1,
        explanation: 'Standard encoding treats 0 and 23 as maximally distant. Von Mises models time as circular—a 3 AM transaction for a 9-5 shopper is highly anomalous because the distribution wraps around midnight.'
      }
    ];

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
          <h2 className="text-3xl font-serif text-slate-100 mt-2">Test your understanding</h2>
          <p className="text-slate-400 mt-2 italic">
            "Ask 'why' until you hit bedrock. Then build upward with certainty."
          </p>
        </div>

        {/* Quiz Section */}
        <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h3 className="text-xl font-semibold text-slate-100 mb-6">First Principles Assessment</h3>
          
          <div className="space-y-6">
            {quizQuestions.map((q, idx) => (
              <div key={q.id} className={`bg-slate-900/50 rounded-lg p-5 transition-all duration-500 ${animatedItems.includes(idx + 1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                <p className="text-slate-200 font-medium mb-4">
                  <span className="text-indigo-400 mr-2">{idx + 1}.</span>
                  {q.question}
                </p>
                
                <div className="space-y-2">
                  {q.options.map((option, optIdx) => (
                    <button
                      key={optIdx}
                      onClick={() => setQuizAnswers(prev => ({ ...prev, [q.id]: optIdx }))}
                      disabled={showResults}
                      className={`w-full text-left p-3 rounded-lg border transition-all ${
                        quizAnswers[q.id] === optIdx
                          ? showResults
                            ? optIdx === q.correct
                              ? 'bg-emerald-900/30 border-emerald-500 text-emerald-300'
                              : 'bg-red-900/30 border-red-500 text-red-300'
                            : 'bg-indigo-900/30 border-indigo-500 text-indigo-300'
                          : showResults && optIdx === q.correct
                            ? 'bg-emerald-900/30 border-emerald-500 text-emerald-300'
                            : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <span className="text-sm">{option}</span>
                    </button>
                  ))}
                </div>
                
                {showResults && (
                  <div className={`mt-4 p-3 rounded-lg ${quizAnswers[q.id] === q.correct ? 'bg-emerald-900/20 border border-emerald-700/30' : 'bg-amber-900/20 border border-amber-700/30'}`}>
                    <p className={`text-sm ${quizAnswers[q.id] === q.correct ? 'text-emerald-300' : 'text-amber-300'}`}>
                      <strong>{quizAnswers[q.id] === q.correct ? '✓ Correct!' : '✗ Not quite.'}</strong> {q.explanation}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
          
          <div className="mt-6 flex items-center justify-between">
            <button
              onClick={() => setShowResults(true)}
              disabled={Object.keys(quizAnswers).length < quizQuestions.length || showResults}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Check Answers
            </button>
            
            {showResults && (
              <div className="text-right">
                <p className="text-slate-400 text-sm">Score</p>
                <p className="text-3xl font-bold text-indigo-400">{calculateScore()}/{quizQuestions.length}</p>
              </div>
            )}
          </div>
        </div>

        {/* Evaluation Metrics Deep Dive */}
        <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(5) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-sm">📊</span>
            Evaluation Metrics for Production
            <SupplementaryLink docKey="evaluationMetrics" tooltip="Complete metrics deep dive">
              Full Guide
            </SupplementaryLink>
          </h3>

          <DeepDivePanel title="Metrics Decision Framework" icon="📈" color="cyan">
            <div className="space-y-6">
              {/* Metrics Comparison Matrix */}
              <div>
                <h5 className="text-cyan-400 font-medium mb-3">Which Metric Answers Which Question?</h5>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-700">
                        <th className="text-left py-2 text-slate-400">Metric</th>
                        <th className="text-left py-2 text-slate-400">Business Question</th>
                        <th className="text-left py-2 text-slate-400">Target</th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-300">
                      <tr className="border-b border-slate-800">
                        <td className="py-2"><span className="text-cyan-400">AUC-ROC</span></td>
                        <td>"Can the model rank fraudsters above legitimate customers?"</td>
                        <td className="text-emerald-400">&gt;0.95</td>
                      </tr>
                      <tr className="border-b border-slate-800">
                        <td className="py-2"><span className="text-cyan-400">AUC-PR</span></td>
                        <td>"How well does it perform on the rare fraud class?"</td>
                        <td className="text-emerald-400">&gt;0.50</td>
                      </tr>
                      <tr className="border-b border-slate-800">
                        <td className="py-2"><span className="text-cyan-400">Precision@k</span></td>
                        <td>"Of the k riskiest we review, how many are fraud?"</td>
                        <td className="text-emerald-400">&gt;0.70</td>
                      </tr>
                      <tr>
                        <td className="py-2"><span className="text-cyan-400">Recall@FPR@k</span></td>
                        <td>"At fixed FPR, how many fraudsters do we catch?"</td>
                        <td className="text-emerald-400">&gt;0.60</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Decision Tree Diagram */}
              <div>
                <h5 className="text-cyan-400 font-medium mb-3">When to Use Which Metric</h5>
                <div className="bg-slate-900/60 rounded-lg p-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="text-slate-500">🔀</span>
                      <span className="text-slate-300">Comparing models?</span>
                      <span className="text-cyan-400">→ AUC-ROC</span>
                    </div>
                    <div className="flex items-center gap-3 pl-6">
                      <span className="text-slate-500">🔀</span>
                      <span className="text-slate-300">Class imbalanced (1% fraud)?</span>
                      <span className="text-cyan-400">→ AUC-PR</span>
                    </div>
                    <div className="flex items-center gap-3 pl-6">
                      <span className="text-slate-500">🔀</span>
                      <span className="text-slate-300">Limited analyst capacity?</span>
                      <span className="text-pink-400">→ Precision@k</span>
                    </div>
                    <div className="flex items-center gap-3 pl-6">
                      <span className="text-slate-500">🔀</span>
                      <span className="text-slate-300">FPR constraint (customer experience)?</span>
                      <span className="text-violet-400">→ Recall@FPR</span>
                    </div>
                    <div className="flex items-center gap-3 pl-6">
                      <span className="text-slate-500">🔀</span>
                      <span className="text-slate-300">Production deployment?</span>
                      <span className="text-emerald-400">→ ALL METRICS</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* BOPIS vs BORIS Targets */}
              <div>
                <h5 className="text-cyan-400 font-medium mb-3">BOPIS vs BORIS: Different Metrics, Different Targets</h5>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-slate-900/60 rounded-lg p-4 border border-cyan-500/30">
                    <span className="text-cyan-400 text-sm font-medium block mb-2">BOPIS (Pick-Up)</span>
                    <ul className="text-slate-300 text-xs space-y-1">
                      <li>• Primary: <span className="text-pink-400">Recall@FPR=0.01</span> (catch before pickup)</li>
                      <li>• Secondary: <span className="text-cyan-400">Precision@50</span></li>
                      <li>• Detection window: 2-4 hours</li>
                      <li>• FP cost: High (blocks legitimate pickup)</li>
                    </ul>
                  </div>
                  <div className="bg-slate-900/60 rounded-lg p-4 border border-violet-500/30">
                    <span className="text-violet-400 text-sm font-medium block mb-2">BORIS (Return)</span>
                    <ul className="text-slate-300 text-xs space-y-1">
                      <li>• Primary: <span className="text-pink-400">Precision@k</span> (analyst capacity)</li>
                      <li>• Secondary: <span className="text-cyan-400">Recall@FPR=0.05</span></li>
                      <li>• Detection window: Days to weeks</li>
                      <li>• FP cost: Moderate (flags for review)</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Cost-Sensitive Evaluation */}
              <div>
                <h5 className="text-cyan-400 font-medium mb-3">Cost-Sensitive Evaluation</h5>
                <div className="bg-slate-900/60 rounded-lg p-4">
                  <p className="text-slate-300 text-sm mb-3">
                    Traditional metrics treat all errors equally. In fraud, they're not:
                  </p>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-red-900/20 border border-red-700/30 rounded p-3">
                      <span className="text-red-400 text-sm font-medium block mb-1">False Negative (Missed Fraud)</span>
                      <span className="text-xs text-slate-400">Cost: $400 + $25 chargeback = </span>
                      <span className="text-red-400 text-xs font-bold">$425</span>
                    </div>
                    <div className="bg-orange-900/20 border border-orange-700/30 rounded p-3">
                      <span className="text-orange-400 text-sm font-medium block mb-1">False Positive (Blocked Legitimate)</span>
                      <span className="text-xs text-slate-400">Cost: $5 review + $50 friction = </span>
                      <span className="text-orange-400 text-xs font-bold">$55</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 mt-3">
                    FN is <span className="text-pink-400 font-bold">7.7x more costly</span> than FP → justifies accepting higher FPR to improve recall.
                  </p>
                </div>
              </div>

              {/* Deep Dive Links */}
              <div className="flex gap-3 pt-2 flex-wrap">
                <SupplementaryLink docKey="evaluationMetrics" tooltip="Complete evaluation metrics guide">
                  Full Metrics Guide
                </SupplementaryLink>
                <SupplementaryLink docKey="evaluationMetrics" anchor="cost-sensitive-evaluation" tooltip="Expected loss calculations">
                  Cost Analysis
                </SupplementaryLink>
                <SupplementaryLink docKey="evaluationMetrics" anchor="boris-specific-evaluation" tooltip="BORIS-specific metrics">
                  BORIS Metrics
                </SupplementaryLink>
              </div>
            </div>
          </DeepDivePanel>
        </div>

        {/* The Irreducible Core */}
        <div className={`bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 transition-all duration-500 ${animatedItems.includes(6) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h3 className="text-xl font-semibold text-slate-100 mb-6 flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 text-sm">◎</span>
            Coda: The Irreducible Core
            <ReferenceLink
              section="Coda"
              anchor="coda-the-irreducible-core"
              tooltip="The five truths summarized"
            >
              Summary
            </ReferenceLink>
          </h3>
          
          <div className="bg-slate-900/50 rounded-lg p-6">
            <p className="text-slate-400 italic mb-6 text-center">
              "After all the architecture, all the features, all the streaming pipelines—what remains?"
            </p>
            
            <div className="grid md:grid-cols-5 gap-4">
              {[
                { num: '1', title: 'Physical Presence', core: 'Goods demand a body at a location' },
                { num: '2', title: 'Info Asymmetry', core: 'The defender sees both sides' },
                { num: '3', title: 'Goal Divergence', core: 'Different wants leave different tracks' },
                { num: '4', title: 'Graph Scars', core: 'Shared infrastructure creates structure' },
                { num: '5', title: 'Separability', core: 'The axioms guarantee distinguishability' }
              ].map(axiom => (
                <div key={axiom.num} className="text-center">
                  <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold mx-auto mb-2">
                    {axiom.num}
                  </div>
                  <p className="text-slate-200 font-medium text-sm">{axiom.title}</p>
                  <p className="text-slate-500 text-xs mt-1">{axiom.core}</p>
                </div>
              ))}
            </div>
            
            <div className="mt-8 text-center">
              <p className="text-indigo-300 italic">
                "The bird that would escape the cage must first understand the cage is made of air."
              </p>
              <p className="text-indigo-400 mt-2">
                BOPIS is that cage. The fraudster who enters it—enters light.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // RENDER
  // ============================================================================
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            {onBack && (
              <button 
                onClick={onBack}
                className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
              >
                ← Back
              </button>
            )}
            <div>
              <p className="text-slate-500 text-sm font-mono">FIRST PRINCIPLES DEEP DIVE</p>
              <h1 className="text-3xl font-serif text-slate-100">BOPIS & BORIS Fraud Detection</h1>
              <p className="text-slate-400 mt-1">The Convergence Point—Where the Ghost Must Become Flesh</p>
            </div>
          </div>
          
          {/* Phase Navigation */}
          <div className="flex flex-wrap gap-2 mt-6">
            {phases.map((phase) => (
              <button
                key={phase.id}
                onClick={() => setActivePhase(phase.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                  activePhase === phase.id
                    ? `bg-${phase.color}-500/20 text-${phase.color}-400 border border-${phase.color}-500/50`
                    : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:border-slate-600'
                }`}
              >
                <span>{phase.icon}</span>
                <span>{phase.label}</span>
              </button>
            ))}
          </div>
        </header>

        {/* Main Content */}
        <main>
          {activePhase === 0 && <BaselinePhase />}
          {activePhase === 1 && <AssumptionsPhase />}
          {activePhase === 2 && <AxiomsPhase />}
          {activePhase === 3 && <MechanismsPhase />}
          {activePhase === 4 && <ApplicationPhase />}
          {activePhase === 5 && <SynthesisPhase />}
        </main>

        {/* Footer with Companion Document Links */}
        <footer className="mt-12 pt-8 border-t border-slate-800">
          <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700/30">
            <h3 className="text-lg font-semibold text-slate-200 mb-4 text-center">
              📖 Companion Document Reference
            </h3>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Fundamentals */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-amber-400 border-b border-amber-500/30 pb-2">🎯 Fundamentals</h4>
                <div className="space-y-2">
                  <ReferenceLink
                    section="Prelude"
                    anchor="prelude-why-first-principles-for-bopisboris"
                    tooltip="Why first principles thinking matters for fraud detection"
                    className="block w-full text-sm"
                  >
                    First Principles Approach
                  </ReferenceLink>
                  <ReferenceLink
                    section="Part I"
                    anchor="part-i-the-five-rivers-of-omnichannel-theft"
                    tooltip="Complete analysis of BOPIS/BORIS fraud vectors"
                    className="block w-full text-sm"
                  >
                    Five Fraud Rivers
                  </ReferenceLink>
                  <ReferenceLink
                    section="Part II"
                    anchor="part-ii-the-five-axioms-of-omnichannel-fraud-detection"
                    tooltip="The irreducible truths of omnichannel fraud detection"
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
                    section="Architecture"
                    anchor="the-dual-layer-model"
                    tooltip="Two-layer detection architecture design"
                    className="block w-full text-sm"
                  >
                    Dual-Layer Architecture
                  </ReferenceLink>
                  <ReferenceLink
                    section="Features"
                    anchor="feature-engineering-the-rfm-foundation"
                    tooltip="RFM, velocity, and von Mises temporal features"
                    className="block w-full text-sm"
                  >
                    Feature Engineering
                  </ReferenceLink>
                  <ReferenceLink
                    section="Pipeline"
                    anchor="the-real-time-scoring-pipeline"
                    tooltip="Sub-100ms scoring with Kafka, Redis, Triton"
                    className="block w-full text-sm"
                  >
                    Real-time Pipeline
                  </ReferenceLink>
                  <ReferenceLink
                    section="GNN"
                    anchor="graph-neural-networks-for-ring-detection"
                    tooltip="GraphSAGE implementation for fraud ring detection"
                    className="block w-full text-sm"
                  >
                    Graph Neural Networks
                  </ReferenceLink>
                </div>
              </div>

              {/* Advanced Topics */}
              <div className="space-y-3">
                <h4 className="text-lg font-medium text-violet-400 border-b border-violet-500/30 pb-2">🧠 Advanced</h4>
                <div className="space-y-2">
                  <ReferenceLink
                    section="Analysts"
                    anchor="the-fraud-analysts-role"
                    tooltip="Human-in-the-loop design and active learning"
                    className="block w-full text-sm"
                  >
                    Analyst Integration
                  </ReferenceLink>
                  <ReferenceLink
                    section="Explainability"
                    anchor="explainability-the-regulatory-imperative"
                    tooltip="SHAP-based explanations for regulatory compliance"
                    className="block w-full text-sm"
                  >
                    Explainability & SHAP
                  </ReferenceLink>
                  <ReferenceLink
                    section="Failures"
                    anchor="part-v-boundaries-and-failures"
                    tooltip="When axioms fail and how to adapt"
                    className="block w-full text-sm"
                  >
                    Failure Modes
                  </ReferenceLink>
                  <ReferenceLink
                    section="Regulatory"
                    anchor="part-vi-regulatory-context"
                    tooltip="GDPR, EU AI Act, BSA/AML, PCI DSS requirements"
                    className="block w-full text-sm"
                  >
                    Regulatory Context
                  </ReferenceLink>
                </div>
              </div>

              {/* Supplementary Deep Dives */}
              <div className="space-y-3 md:col-span-2 lg:col-span-3">
                <h4 className="text-lg font-medium text-pink-400 border-b border-pink-500/30 pb-2 text-center">
                  🔬 Supplementary Deep Dives
                </h4>
                <p className="text-slate-400 text-xs text-center mb-3">
                  Extended tutorials with production code, failure cases, and hands-on examples
                </p>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-slate-900/40 rounded-lg p-4 border border-violet-500/30">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-violet-400">🕸️</span>
                      <span className="text-violet-400 font-medium">GraphSAGE</span>
                    </div>
                    <p className="text-slate-400 text-xs mb-3">
                      Fraud ring detection with graph neural networks, mule network examples, and failure mitigations.
                    </p>
                    <SupplementaryLink docKey="graphsage" tooltip="Complete GraphSAGE tutorial">
                      Full Guide
                    </SupplementaryLink>
                  </div>

                  <div className="bg-slate-900/40 rounded-lg p-4 border border-pink-500/30">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-pink-400">🔍</span>
                      <span className="text-pink-400 font-medium">SHAP Explainability</span>
                    </div>
                    <p className="text-slate-400 text-xs mb-3">
                      Production SHAP implementation, GDPR-compliant explanations, and common mistakes to avoid.
                    </p>
                    <SupplementaryLink docKey="shap" tooltip="Complete SHAP implementation guide">
                      Full Guide
                    </SupplementaryLink>
                  </div>

                  <div className="bg-slate-900/40 rounded-lg p-4 border border-cyan-500/30">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-cyan-400">📊</span>
                      <span className="text-cyan-400 font-medium">Evaluation Metrics</span>
                    </div>
                    <p className="text-slate-400 text-xs mb-3">
                      AUC-ROC, AUC-PR, Precision@k, Recall@FPR with cost-sensitive analysis and BOPIS/BORIS targets.
                    </p>
                    <SupplementaryLink docKey="evaluationMetrics" tooltip="Complete evaluation metrics deep dive">
                      Full Guide
                    </SupplementaryLink>
                  </div>
                </div>
              </div>

              {/* Quick Reference */}
              <div className="space-y-3 md:col-span-2 lg:col-span-3">
                <h4 className="text-lg font-medium text-cyan-400 border-b border-cyan-500/30 pb-2 text-center">🔍 Quick Reference</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <ReferenceLink
                      section="Appendix A"
                      anchor="appendix-a-key-formulas-and-queries"
                      tooltip="Haversine, impossible travel, SQL queries, SHAP implementation"
                      className="block w-full text-sm"
                    >
                      📐 Formulas & Queries
                    </ReferenceLink>
                    <ReferenceLink
                      section="Appendix B"
                      anchor="appendix-b-technology-stack-recommendations"
                      tooltip="Kafka, Flink, Redis, Neo4j, Triton recommendations"
                      className="block w-full text-sm"
                    >
                      🛠️ Technology Stack
                    </ReferenceLink>
                  </div>
                  <div className="space-y-2">
                    <ReferenceLink
                      section="Appendix C"
                      anchor="appendix-c-mermaid-diagrams"
                      tooltip="Pipeline and graph schema diagrams"
                      className="block w-full text-sm"
                    >
                      📊 Architecture Diagrams
                    </ReferenceLink>
                    <ReferenceLink
                      section="Coda"
                      anchor="coda-the-irreducible-core"
                      tooltip="Summary of the five fundamental truths"
                      className="block w-full text-sm"
                    >
                      💎 Core Principles Summary
                    </ReferenceLink>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-700/30 text-center">
              <p className="text-slate-400 text-sm italic">
                "The convergence point is where the ghost must become flesh,
                where velocity meets location, where the digital meets the door."
              </p>
              <p className="text-slate-500 text-xs mt-2">
                Complete companion documentation: bopis-boris-first-principles-companion.md
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default BOPISBORISFirstPrinciplesGuide;
