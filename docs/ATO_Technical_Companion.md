# Account Takeover Detection: Technical Companion

> *"The architect reads the grain of the wood before cutting.*
> *Know the constraint before building.*
> *Know the flow before routing.*
> *Know the failure before deploying."*

This companion transforms axioms into architecture, principles into pipelines, understanding into implementation.

---

## Table of Contents

1. [System Architecture](#1-system-architecture)
2. [ML Pipelines](#2-ml-pipelines)
3. [Feature Engineering](#3-feature-engineering)
4. [Model Zoo](#4-model-zoo)
5. [Enterprise Patterns](#5-enterprise-patterns)
6. [Observability](#6-observability)

---

## 1. System Architecture

> *"Build the river before the water arrives. The constraint shapes the flow."*

### 1.1 End-to-End System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                        ATO DETECTION SYSTEM ARCHITECTURE                                 │
│                           End-to-End Real-Time Pipeline                                  │
└─────────────────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│    DATA      │    │   STREAM     │    │   FEATURE    │    │    MODEL     │    │   DECISION   │
│  INGESTION   │───▶│  PROCESSING  │───▶│    STORE     │───▶│   ENSEMBLE   │───▶│    ENGINE    │
│              │    │              │    │              │    │              │    │              │
│  Kafka       │    │  Flink       │    │  Feast       │    │  XGBoost     │    │  Score       │
│  Topics:     │    │  - Velocity  │    │  - Online    │    │  GNN         │    │  Fusion      │
│  - auth      │    │  - Counts    │    │  - Offline   │    │  LSTM        │    │  Hard Rules  │
│  - session   │    │  - Behavior  │    │  <5ms read   │    │  CNN         │    │  SHAP        │
└──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
                                                                    │
                           ┌────────────────────────────────────────┘
                           ▼
        ┌──────────────────────────────────────────────────────────────────────┐
        │                         SUPPORTING SERVICES                           │
        ├──────────────────┬──────────────────────┬───────────────────────────┤
        │   GRAPH DATABASE │   HUMAN-IN-THE-LOOP  │         MLOPS             │
        │   Neo4j/Tiger    │   Analyst Queue      │   MLflow / Kubeflow       │
        │   Entity Graph   │   Feedback Loop      │   Champion-Challenger     │
        │   Fraud Rings    │   Active Learning    │   Drift Detection         │
        │   400M+ nodes    │   7.24% AUC gain     │   Continuous Retrain      │
        └──────────────────┴──────────────────────┴───────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  LATENCY BUDGET                                                                          │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐                         │
│  │ Rules      │  │ ML Score   │  │ GNN Query  │  │ Human      │                         │
│  │ <10ms      │  │ 10-50ms    │  │ 100-500ms  │  │ mins-hours │                         │
│  └────────────┘  └────────────┘  └────────────┘  └────────────┘                         │
└─────────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  OUTPUTS                                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                     │
│  │  ✓ APPROVE  │  │  ✗ DECLINE  │  │  ⚠ CHALLENGE│  │  👁 REVIEW  │                     │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘                     │
└─────────────────────────────────────────────────────────────────────────────────────────┘

PRODUCTION METRICS:
• Stripe Radar: 1000+ features in <100ms
• PayPal: 2x detection rate at same FPR with GNN
• Alibaba: 0.976 precision, sub-ms latency
```

### 1.2 Real-Time Scoring Sequence (<100ms)

```
┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐
│ Gateway │  │ Feature │  │Biometric│  │   ML    │  │   GNN   │  │  Rules  │  │Decision │
│         │  │   Svc   │  │   Svc   │  │Ensemble │  │   Svc   │  │ Engine  │  │         │
└────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘
     │            │            │            │            │            │            │
     │ 1. Auth    │            │            │            │            │            │
     │───────────▶│            │            │            │            │            │  T+0ms
     │            │            │            │            │            │            │
     │            │──── Redis Lookup ────│            │            │            │  T+5ms
     │            │                       │            │            │            │
     │            │ 2a. Session Data      │            │            │            │
     │            │──────────────────────▶│            │            │            │
     │            │ 2b. Features          │            │            │            │
     │            │───────────────────────────────────▶│            │            │  PARALLEL
     │            │ 2c. Entity ID         │            │            │            │
     │            │────────────────────────────────────────────────▶│            │
     │            │ 2d. Context           │            │            │            │
     │            │─────────────────────────────────────────────────────────────▶│
     │            │            │            │            │            │            │
     │            │            │── CNN ────│            │            │            │
     │            │            │  Mouse    │            │            │            │
     │            │            │            │── XGB ────│            │            │  T+45ms
     │            │            │            │  +LSTM    │            │            │
     │            │            │            │            │── Graph ──│            │
     │            │            │            │            │   SAGE    │            │
     │            │            │            │            │            │── Block ──│
     │            │            │            │            │            │   Lists   │
     │            │            │            │            │            │            │
     │            │            │ 3a. Biometric Score: 0.12           │            │
     │            │            │─────────────────────────────────────────────────▶│  T+70ms
     │            │            │            │ 3b. ML Score: 0.67     │            │
     │            │            │            │───────────────────────────────────▶│
     │            │            │            │            │ 3c. GNN Score: 0.45   │
     │            │            │            │            │─────────────────────▶│
     │            │            │            │            │            │ 3d. PASS │
     │            │            │            │            │            │─────────▶│
     │            │            │            │            │            │            │
     │            │            │            │            │            │  Fusion   │  T+85ms
     │            │            │            │            │            │   SHAP    │
     │            │            │            │            │            │            │
     │◀───────────────────────────────────────────────────────────────────────────│
     │  4. DECISION: CHALLENGE (Score: 0.72, Top Factor: GNN ring proximity)      │  <100ms ✓
     │            │            │            │            │            │            │
     │            │            │  async: Log to Kafka   │            │            │
     │            │            │◀ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─│            │
     │            │  async: Update feature store        │            │            │
     │            │◀ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─│            │
     │            │            │            │            │            │            │

Note: Parallel execution reduces total latency from 200ms+ to <100ms
```

### 1.3 Session Risk State Machine

```
                                    ┌─────────────────────────────────────────┐
                                    │        SESSION RISK STATE MACHINE        │
                                    └─────────────────────────────────────────┘

                                              collect signals
                                                    ↺
    ┌───────┐      auth      ┌──────────┐   known   ┌──────────┐  low risk  ┌──────────┐
    │ START │──────────────▶│  DEVICE  │─────────▶│ BEHAVIOR │───────────▶│   TXN    │
    │   ○   │                │  CHECK   │          │ MONITOR  │            │ ANALYSIS │
    └───────┘                └──────────┘          └──────────┘            └──────────┘
                                   │                                             │
                                   │                                    ┌────────┼────────┐
                                   │                                    │        │        │
                                   │                               score<0.3  0.3-0.7  score>0.7
                                   │                                    │        │        │
                                   │                                    ▼        ▼        ▼
                                   │                             ┌──────────┐ ┌──────────┐ ┌──────────┐
                                   │                             │ APPROVED │ │CHALLENGED│ │ DECLINED │
                                   │                             │    ✓     │ │    ⚠     │ │    ✗     │
                                   │                             └──────────┘ └────┬─────┘ └──────────┘
                                   │                                    ▲          │          ▲
                                   │                                    │      uncertain      │
                                   │                                    │          ▼          │
                                   │                                    │    ┌──────────┐    │
                                   │                                    │    │  REVIEW  │    │
                                   │                                legit│    │    👁    │fraud
                                   │                                    └────┴──────────┴────┘
                                   │
                                   │    unknown device + high risk signals
                                   └──────────────────────────────────────────────────────────▶ DECLINED


    Legend:
    ┌──────────┐           ┌──────────┐           ┌──────────┐           ┌──────────┐
    │ Terminal │           │ Step-up  │           │ Terminal │           │  Manual  │
    │ APPROVED │           │CHALLENGE │           │ DECLINED │           │  REVIEW  │
    └──────────┘           └──────────┘           └──────────┘           └──────────┘
    ─────────── Transition    ─ ─ ─ ─ ─ Fast-path (skip states)
```

### 1.4 Architecture Decision Records

#### ADR-001: Kafka as Event Backbone

| Aspect | Detail |
|--------|--------|
| **Context** | Need durable, ordered event stream with replay capability |
| **Decision** | Apache Kafka with 7-day retention, compacted topics for state |
| **Consequence** | Replay capability enables model retraining on historical events; adds operational complexity |

#### ADR-002: GraphSAGE over GAT

| Aspect | Detail |
|--------|--------|
| **Context** | Need GNN that handles new accounts without retraining |
| **Decision** | GraphSAGE with mean aggregation for inductive learning |
| **Consequence** | Can score new nodes in real-time; sacrifices attention mechanism's expressiveness |

#### ADR-003: Parallel Scoring Pipeline

| Aspect | Detail |
|--------|--------|
| **Context** | Sequential scoring exceeds 100ms latency budget |
| **Decision** | Parallel fan-out to all models with score fusion at end |
| **Consequence** | Latency = max(model latencies) not sum; requires careful timeout handling |

#### ADR-004: Redis for Online Features

| Aspect | Detail |
|--------|--------|
| **Context** | Feature retrieval must complete in <5ms |
| **Decision** | Redis Cluster with Feast SDK for online serving |
| **Consequence** | Sub-millisecond reads; requires careful memory management and eviction policies |

---

## 2. ML Pipelines

> *"Train in silence. Serve in milliseconds. Learn from every decision."*

### 2.1 Training & Inference Pipeline Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                         TRAINING PIPELINE (Batch)                                        │
└─────────────────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│    DATA      │    │   FEATURE    │    │    MODEL     │    │  VALIDATION  │    │    MODEL     │
│   SOURCES    │───▶│    ENG       │───▶│   TRAINING   │───▶│              │───▶│   REGISTRY   │
│              │    │              │    │              │    │              │    │              │
│ Transaction  │    │ Spark / dbt  │    │ XGBoost      │    │ PR-AUC       │    │ MLflow       │
│ Logs         │    │ Temporal     │    │ LightGBM     │    │ VDR          │    │ Versioning   │
│ Label Store  │    │ Features     │    │ PyTorch GNN  │    │ Fairness     │    │ Lineage      │
│ Graph Snaps  │    │ Graph Embed  │    │ Hyperparam   │    │ Latency P99  │    │ Tracking     │
└──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘


┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                         INFERENCE PIPELINE (Real-Time)                                   │
└─────────────────────────────────────────────────────────────────────────────────────────┘
                                              │
                                    Model Deploy │
                                              ▼
┌──────────┐  ┌──────────┐  ┌────────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│ REQUEST  │  │ FEATURES │  │ INFERENCE  │  │ ENSEMBLE │  │ DECISION │  │ RESPONSE │
│          │──▶│          │──▶│            │──▶│          │──▶│          │──▶│          │
│ Auth     │  │ Redis    │  │ Triton /   │  │ Score    │  │ Threshold│  │ Score +  │
│ Event    │  │ Online   │  │ TF Serving │  │ Fusion   │  │ Logic    │  │ Decision │
│ Session  │  │ <5ms     │  │ GPU Batch  │  │ Weighted │  │ SHAP     │  │ Explain  │
│ Device   │  │ lookup   │  │ 10-50ms    │  │ Avg      │  │ Explain  │  │ <100ms   │
└──────────┘  └──────────┘  └────────────┘  └──────────┘  └──────────┘  └──────────┘


┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                         MONITORING & OBSERVABILITY                                       │
│                                                                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │
│  │  Latency    │  │    Drift    │  │    Model    │  │   Feature   │  │    Alert    │   │
│  │  P95/P99    │  │  Detection  │  │ Performance │  │   Quality   │  │   Volume    │   │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘   │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Training Pipeline Configuration

```yaml
# Kubeflow Pipeline Definition for ATO Model Training
apiVersion: argoproj.io/v1alpha1
kind: Workflow
metadata:
  name: ato-training-pipeline
spec:
  entrypoint: ato-pipeline
  templates:
    - name: ato-pipeline
      dag:
        tasks:
          - name: data-extraction
            template: spark-job
            arguments:
              parameters:
                - name: query
                  value: |
                    SELECT * FROM transactions 
                    WHERE event_date BETWEEN '{{workflow.parameters.start_date}}' 
                    AND '{{workflow.parameters.end_date}}'
                - name: output_path
                  value: "s3://ml-data/ato/raw/{{workflow.uid}}"
          
          - name: feature-engineering
            dependencies: [data-extraction]
            template: spark-job
            arguments:
              parameters:
                - name: script
                  value: "feature_pipeline.py"
                - name: config
                  value: |
                    velocity_windows: [1h, 6h, 24h, 7d, 30d]
                    aggregations: [count, sum, mean, std, max]
                    graph_features: [pagerank, clustering_coef, degree]
          
          - name: train-xgboost
            dependencies: [feature-engineering]
            template: training-job
            arguments:
              parameters:
                - name: model_type
                  value: "xgboost"
                - name: hyperparams
                  value: |
                    max_depth: [4, 6, 8]
                    learning_rate: [0.01, 0.05, 0.1]
                    n_estimators: [100, 200, 500]
                    scale_pos_weight: auto  # Handle class imbalance
          
          - name: train-gnn
            dependencies: [feature-engineering]
            template: training-job
            arguments:
              parameters:
                - name: model_type
                  value: "graphsage"
                - name: hyperparams
                  value: |
                    hidden_dim: 128
                    num_layers: 2
                    aggregator: mean
                    dropout: 0.5
                    neighbor_samples: [25, 10]
          
          - name: validation
            dependencies: [train-xgboost, train-gnn]
            template: validation-job
            arguments:
              parameters:
                - name: metrics
                  value: |
                    - pr_auc
                    - value_detection_rate
                    - precision_at_recall_90
                    - latency_p99
                - name: thresholds
                  value: |
                    pr_auc: 0.85
                    latency_p99_ms: 50
          
          - name: model-registration
            dependencies: [validation]
            template: mlflow-register
            arguments:
              parameters:
                - name: model_name
                  value: "ato-ensemble-v{{workflow.parameters.version}}"
                - name: stage
                  value: "staging"
```

### 2.3 Inference Service Implementation

```python
import asyncio
from typing import Dict, List
from dataclasses import dataclass
import numpy as np
from redis import asyncio as aioredis
import tritonclient.grpc.aio as triton

@dataclass
class ScoringResult:
    score: float
    decision: str
    explanations: Dict[str, float]
    latency_ms: float
    model_versions: Dict[str, str]

class ATOScoringService:
    """Real-time ATO scoring with parallel model execution."""
    
    def __init__(self, config: Dict):
        self.redis = aioredis.from_url(config['redis_url'])
        self.triton = triton.InferenceServerClient(config['triton_url'])
        self.thresholds = config['thresholds']
        
    async def score(self, event: Dict) -> ScoringResult:
        start = asyncio.get_event_loop().time()
        
        # 1. Parallel feature retrieval + model scoring
        features, scores = await asyncio.gather(
            self._get_features(event),
            self._parallel_score(event)
        )
        
        # 2. Score fusion with calibration
        fused_score = self._fuse_scores(scores, features)
        
        # 3. Decision logic with explainability
        decision = self._make_decision(fused_score, scores)
        explanations = self._compute_shap(features, scores)
        
        latency = (asyncio.get_event_loop().time() - start) * 1000
        
        return ScoringResult(
            score=fused_score,
            decision=decision,
            explanations=explanations,
            latency_ms=latency,
            model_versions=self._get_model_versions()
        )
    
    async def _get_features(self, event: Dict) -> np.ndarray:
        """Retrieve features from Redis (<5ms target)."""
        keys = [
            f"user:{event['user_id']}:velocity",
            f"user:{event['user_id']}:baseline",
            f"device:{event['device_id']}:fingerprint",
            f"graph:{event['user_id']}:embedding"
        ]
        values = await self.redis.mget(keys)
        return self._deserialize_features(values)
    
    async def _parallel_score(self, event: Dict) -> Dict[str, float]:
        """Fan-out to all models in parallel."""
        tasks = [
            self._score_xgboost(event),
            self._score_biometrics(event),
            self._score_gnn(event),
            self._check_rules(event)
        ]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        return {
            'xgboost': results[0] if not isinstance(results[0], Exception) else 0.5,
            'biometrics': results[1] if not isinstance(results[1], Exception) else 0.5,
            'gnn': results[2] if not isinstance(results[2], Exception) else 0.5,
            'rules': results[3] if not isinstance(results[3], Exception) else 'PASS'
        }
    
    def _fuse_scores(self, scores: Dict, features: np.ndarray) -> float:
        """Weighted score fusion with learned weights."""
        weights = {
            'xgboost': 0.35,
            'biometrics': 0.25,
            'gnn': 0.30,
            'baseline_deviation': 0.10
        }
        
        # Calculate baseline deviation
        baseline_score = self._baseline_deviation(features)
        
        fused = (
            weights['xgboost'] * scores['xgboost'] +
            weights['biometrics'] * scores['biometrics'] +
            weights['gnn'] * scores['gnn'] +
            weights['baseline_deviation'] * baseline_score
        )
        
        # Isotonic calibration
        return self._calibrate(fused)
    
    def _make_decision(self, score: float, scores: Dict) -> str:
        """Apply decision thresholds with rule overrides."""
        # Hard rule override
        if scores['rules'] == 'BLOCK':
            return 'DECLINE'
        
        if score < self.thresholds['approve']:
            return 'APPROVE'
        elif score < self.thresholds['challenge']:
            return 'CHALLENGE'
        elif score < self.thresholds['review']:
            return 'DECLINE'
        else:
            return 'REVIEW'
```

### 2.4 Champion-Challenger Deployment

#### Traffic Splitting Strategy

| Component | Traffic | Purpose |
|-----------|---------|---------|
| Champion | 90% | Proven model, decision used for action |
| Challenger | 10% shadow | New model, logged for offline analysis |

Both models score every request. Champion decision is used for action. Challenger results are logged for comparison.

#### Promotion Criteria

- [ ] PR-AUC improvement > 2%
- [ ] VDR improvement > 1%
- [ ] Latency P99 ≤ champion
- [ ] False positive rate ≤ champion
- [ ] 7-day observation period

---

## 3. Feature Engineering

> *"Crush the grape completely. What remains is wine, and wine does not lie."*

### 3.1 Feature Categories & Computation

| Category | Features | Computation | Freshness |
|----------|----------|-------------|-----------|
| **Velocity** | login_count_1h, txn_sum_24h, device_changes_7d | Flink streaming | <1 min |
| **Behavioral** | keystroke_rhythm, mouse_velocity, session_duration | Real-time JS SDK | Real-time |
| **Device** | fingerprint_hash, canvas_entropy, webgl_renderer | Client-side + enrichment | Per session |
| **Graph** | pagerank, clustering_coef, fraud_ring_proximity | Batch GNN + cache | Hourly |
| **Baseline** | typical_login_hour, avg_txn_amount, common_merchants | Daily batch | Daily |
| **Anomaly** | z_score_amount, baseline_deviation, isolation_score | Inference-time | Real-time |

### 3.2 Velocity Feature Implementation

```python
from pyflink.datastream import StreamExecutionEnvironment
from pyflink.table import StreamTableEnvironment

class VelocityFeatureEngine:
    """Real-time velocity feature computation with Flink."""
    
    def __init__(self, env: StreamExecutionEnvironment):
        self.t_env = StreamTableEnvironment.create(env)
        self._register_sources()
        self._create_feature_tables()
    
    def _create_feature_tables(self):
        # Multi-window velocity aggregations
        self.t_env.execute_sql("""
            CREATE VIEW user_velocity AS
            SELECT 
                user_id,
                -- 1-hour window
                COUNT(*) OVER w1 as login_count_1h,
                SUM(amount) OVER w1 as txn_sum_1h,
                COUNT(DISTINCT device_id) OVER w1 as devices_1h,
                
                -- 24-hour window
                COUNT(*) OVER w24 as login_count_24h,
                SUM(amount) OVER w24 as txn_sum_24h,
                COUNT(DISTINCT merchant_id) OVER w24 as merchants_24h,
                
                -- 7-day window
                COUNT(*) OVER w7d as login_count_7d,
                AVG(amount) OVER w7d as avg_txn_7d,
                STDDEV(amount) OVER w7d as std_txn_7d,
                
                -- Velocity ratios (burst detection)
                CAST(COUNT(*) OVER w1 AS DOUBLE) / 
                    NULLIF(COUNT(*) OVER w24, 0) as burst_ratio_1h_24h,
                
                event_time
            FROM transactions
            WINDOW 
                w1 AS (PARTITION BY user_id ORDER BY event_time 
                       RANGE BETWEEN INTERVAL '1' HOUR PRECEDING AND CURRENT ROW),
                w24 AS (PARTITION BY user_id ORDER BY event_time 
                        RANGE BETWEEN INTERVAL '24' HOUR PRECEDING AND CURRENT ROW),
                w7d AS (PARTITION BY user_id ORDER BY event_time 
                        RANGE BETWEEN INTERVAL '7' DAY PRECEDING AND CURRENT ROW)
        """)
        
        # Device velocity (fraud ring detection signal)
        self.t_env.execute_sql("""
            CREATE VIEW device_velocity AS
            SELECT 
                device_id,
                COUNT(DISTINCT user_id) OVER w24 as unique_users_24h,
                COUNT(*) OVER w24 as total_logins_24h,
                -- Flag: device used by multiple users
                CASE WHEN COUNT(DISTINCT user_id) OVER w24 > 3 
                     THEN 1.0 ELSE 0.0 END as multi_user_flag,
                event_time
            FROM transactions
            WINDOW w24 AS (
                PARTITION BY device_id 
                ORDER BY event_time 
                RANGE BETWEEN INTERVAL '24' HOUR PRECEDING AND CURRENT ROW
            )
        """)
```

### 3.3 Behavioral Biometrics Feature Extraction

```python
import numpy as np
from scipy.spatial.distance import euclidean
from typing import List, Tuple, Dict

class BiometricFeatureExtractor:
    """Extract behavioral biometrics from raw session data."""
    
    def extract_mouse_features(self, trajectory: List[Tuple[float, float, float]]) -> Dict:
        """
        Extract mouse movement features from trajectory.
        Input: List of (x, y, timestamp) tuples
        """
        if len(trajectory) < 10:
            return self._empty_mouse_features()
        
        positions = np.array([(p[0], p[1]) for p in trajectory])
        timestamps = np.array([p[2] for p in trajectory])
        
        # Velocity computation
        dt = np.diff(timestamps)
        dt[dt == 0] = 1e-6  # Prevent division by zero
        velocities = np.linalg.norm(np.diff(positions, axis=0), axis=1) / dt
        
        # Acceleration
        accelerations = np.diff(velocities) / dt[1:]
        
        # Path characteristics
        total_distance = np.sum(np.linalg.norm(np.diff(positions, axis=0), axis=1))
        direct_distance = euclidean(positions[0], positions[-1])
        path_efficiency = direct_distance / max(total_distance, 1e-6)
        
        # Curvature (second derivative of path)
        dx = np.gradient(positions[:, 0])
        dy = np.gradient(positions[:, 1])
        ddx = np.gradient(dx)
        ddy = np.gradient(dy)
        curvature = np.abs(dx * ddy - dy * ddx) / (dx**2 + dy**2 + 1e-6)**1.5
        
        # Jitter (high-frequency movement noise)
        jitter = np.std(np.diff(np.diff(positions, axis=0), axis=0))
        
        return {
            'mouse_velocity_mean': np.mean(velocities),
            'mouse_velocity_std': np.std(velocities),
            'mouse_velocity_max': np.max(velocities),
            'mouse_acceleration_mean': np.mean(np.abs(accelerations)),
            'mouse_path_efficiency': path_efficiency,
            'mouse_curvature_mean': np.mean(curvature),
            'mouse_curvature_std': np.std(curvature),
            'mouse_jitter': jitter,
            'mouse_total_distance': total_distance,
            'mouse_duration_ms': timestamps[-1] - timestamps[0]
        }
    
    def extract_keystroke_features(self, keystrokes: List[Dict]) -> Dict:
        """
        Extract keystroke dynamics features.
        Input: List of {key, press_time, release_time} dicts
        """
        if len(keystrokes) < 5:
            return self._empty_keystroke_features()
        
        # Dwell times (key held duration)
        dwells = np.array([k['release_time'] - k['press_time'] for k in keystrokes])
        
        # Flight times (between key releases and next press)
        flights = []
        for i in range(len(keystrokes) - 1):
            flight = keystrokes[i+1]['press_time'] - keystrokes[i]['release_time']
            flights.append(flight)
        flights = np.array(flights)
        
        # Digraph latencies (common key pairs)
        digraph_latencies = []
        for i in range(len(keystrokes) - 1):
            latency = keystrokes[i+1]['press_time'] - keystrokes[i]['press_time']
            digraph_latencies.append(latency)
        digraph_latencies = np.array(digraph_latencies)
        
        return {
            'keystroke_dwell_mean': np.mean(dwells),
            'keystroke_dwell_std': np.std(dwells),
            'keystroke_flight_mean': np.mean(flights),
            'keystroke_flight_std': np.std(flights),
            'keystroke_digraph_mean': np.mean(digraph_latencies),
            'keystroke_digraph_std': np.std(digraph_latencies),
            'keystroke_rate': len(keystrokes) / (keystrokes[-1]['release_time'] - 
                                                  keystrokes[0]['press_time'] + 1e-6),
            'keystroke_count': len(keystrokes)
        }
```

### 3.4 Graph Feature Computation

```python
import torch
from torch_geometric.nn import SAGEConv
from torch_geometric.data import Data
import networkx as nx

class GraphFeatureEngine:
    """Compute graph-based features for fraud detection."""
    
    def __init__(self, model_path: str):
        self.model = self._load_graphsage(model_path)
        self.embedding_dim = 64
    
    def compute_features(self, user_id: str, graph: Data) -> Dict:
        """Compute graph features for a user node."""
        
        # 1. Get GraphSAGE embedding (works for new nodes)
        with torch.no_grad():
            embeddings = self.model(graph.x, graph.edge_index)
        user_embedding = embeddings[self._get_node_idx(user_id, graph)]
        
        # 2. Compute structural features from NetworkX
        nx_graph = self._to_networkx(graph)
        
        # PageRank (influence score)
        pagerank = nx.pagerank(nx_graph).get(user_id, 0.0)
        
        # Clustering coefficient (fraud rings have high clustering)
        clustering = nx.clustering(nx_graph).get(user_id, 0.0)
        
        # Degree centrality
        degree = nx_graph.degree(user_id) if user_id in nx_graph else 0
        
        # 2-hop neighborhood fraud rate
        fraud_proximity = self._compute_fraud_proximity(user_id, nx_graph)
        
        # Connected component size (large components = fraud ring)
        component_size = self._get_component_size(user_id, nx_graph)
        
        return {
            'graph_embedding': user_embedding.numpy(),
            'graph_pagerank': pagerank,
            'graph_clustering_coef': clustering,
            'graph_degree': degree,
            'graph_fraud_proximity': fraud_proximity,
            'graph_component_size': component_size,
            'graph_is_bridge': 1.0 if self._is_bridge_node(user_id, nx_graph) else 0.0
        }
    
    def _compute_fraud_proximity(self, user_id: str, graph: nx.Graph) -> float:
        """Compute fraud exposure in 2-hop neighborhood."""
        if user_id not in graph:
            return 0.0
        
        neighbors_1hop = set(graph.neighbors(user_id))
        neighbors_2hop = set()
        for n in neighbors_1hop:
            neighbors_2hop.update(graph.neighbors(n))
        neighbors_2hop.discard(user_id)
        
        all_neighbors = neighbors_1hop | neighbors_2hop
        if not all_neighbors:
            return 0.0
        
        # Count known fraud nodes in neighborhood
        fraud_count = sum(1 for n in all_neighbors 
                        if graph.nodes[n].get('is_fraud', False))
        
        return fraud_count / len(all_neighbors)


class GraphSAGE(torch.nn.Module):
    """GraphSAGE model for node embedding."""
    
    def __init__(self, in_channels, hidden_channels, out_channels, num_layers):
        super().__init__()
        self.convs = torch.nn.ModuleList()
        self.convs.append(SAGEConv(in_channels, hidden_channels))
        for _ in range(num_layers - 2):
            self.convs.append(SAGEConv(hidden_channels, hidden_channels))
        self.convs.append(SAGEConv(hidden_channels, out_channels))
    
    def forward(self, x, edge_index):
        for i, conv in enumerate(self.convs[:-1]):
            x = conv(x, edge_index)
            x = torch.relu(x)
            x = torch.dropout(x, p=0.5, train=self.training)
        x = self.convs[-1](x, edge_index)
        return x
```

---

## 4. Model Zoo

> *"Each model sees one face of the moon. The ensemble is the conversation. No single voice holds the whole truth."*

### 4.1 Model Architecture Comparison

| Model | Axiom | Strengths | Latency | When to Use |
|-------|-------|-----------|---------|-------------|
| **XGBoost** | Asymmetry | Fast, interpretable, handles mixed features | <10ms | Primary scorer, tabular features |
| **LSTM** | Asymmetry | Temporal patterns, sequence memory | 15-30ms | Session sequences, keystroke dynamics |
| **CNN** | Embodiment | Spatial patterns in trajectories | 20-40ms | Mouse movement analysis |
| **GraphSAGE** | Constraint | Network position, new node embedding | 50-200ms | Fraud ring detection |
| **Transformer** | Asymmetry | Long-range dependencies, attention | 30-50ms | Complex session patterns |
| **Autoencoder** | Adaptation | Anomaly detection, no fraud labels needed | 10-20ms | New attack patterns |

### 4.2 XGBoost Configuration for Fraud

```python
import xgboost as xgb
from sklearn.model_selection import StratifiedKFold

class ATOXGBoostModel:
    """XGBoost model optimized for ATO detection."""
    
    def __init__(self):
        self.model = None
        self.feature_importance = None
        
    def train(self, X, y, sample_weights=None):
        """Train with class imbalance handling."""
        
        # Calculate scale_pos_weight for imbalance
        neg_count = (y == 0).sum()
        pos_count = (y == 1).sum()
        scale_pos_weight = neg_count / pos_count
        
        params = {
            'objective': 'binary:logistic',
            'eval_metric': ['aucpr', 'logloss'],  # PR-AUC for imbalanced
            'max_depth': 6,
            'learning_rate': 0.05,
            'n_estimators': 500,
            'scale_pos_weight': scale_pos_weight,
            'subsample': 0.8,
            'colsample_bytree': 0.8,
            'min_child_weight': 5,
            'reg_alpha': 0.1,  # L1 regularization
            'reg_lambda': 1.0,  # L2 regularization
            'tree_method': 'hist',  # Fast histogram-based
            'device': 'cuda',  # GPU acceleration
            'early_stopping_rounds': 50
        }
        
        # Stratified K-Fold for reliable validation
        cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
        
        dtrain = xgb.DMatrix(X, label=y, weight=sample_weights)
        
        cv_results = xgb.cv(
            params,
            dtrain,
            num_boost_round=1000,
            folds=cv,
            metrics=['aucpr'],
            early_stopping_rounds=50,
            verbose_eval=100
        )
        
        optimal_rounds = len(cv_results)
        params['n_estimators'] = optimal_rounds
        
        self.model = xgb.XGBClassifier(**params)
        self.model.fit(X, y, sample_weight=sample_weights)
        
        self.feature_importance = dict(zip(
            X.columns if hasattr(X, 'columns') else range(X.shape[1]),
            self.model.feature_importances_
        ))
        
        return self
    
    def explain(self, X) -> Dict:
        """SHAP explanations for interpretability."""
        import shap
        explainer = shap.TreeExplainer(self.model)
        shap_values = explainer.shap_values(X)
        
        return {
            'shap_values': shap_values,
            'expected_value': explainer.expected_value,
            'feature_importance': self.feature_importance
        }
```

### 4.3 Behavioral Biometrics CNN

```python
import torch
import torch.nn as nn

class MouseTrajectoryModel(nn.Module):
    """CNN for mouse trajectory analysis (99.34% TPR benchmark)."""
    
    def __init__(self, img_size=64, num_classes=2):
        super().__init__()
        
        # Trajectory is encoded as image with channels:
        # Channel 0: X position heatmap
        # Channel 1: Y position heatmap  
        # Channel 2: Velocity magnitude
        # Channel 3: Curvature
        
        self.features = nn.Sequential(
            # Block 1: 64x64 -> 32x32
            nn.Conv2d(4, 32, kernel_size=3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(inplace=True),
            nn.Conv2d(32, 32, kernel_size=3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2, 2),
            nn.Dropout2d(0.25),
            
            # Block 2: 32x32 -> 16x16
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(inplace=True),
            nn.Conv2d(64, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2, 2),
            nn.Dropout2d(0.25),
            
            # Block 3: 16x16 -> 8x8
            nn.Conv2d(64, 128, kernel_size=3, padding=1),
            nn.BatchNorm2d(128),
            nn.ReLU(inplace=True),
            nn.AdaptiveAvgPool2d((4, 4))
        )
        
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(128 * 4 * 4, 256),
            nn.ReLU(inplace=True),
            nn.Dropout(0.5),
            nn.Linear(256, num_classes)
        )
    
    def forward(self, x):
        x = self.features(x)
        x = self.classifier(x)
        return x
    
    @staticmethod
    def trajectory_to_image(trajectory, img_size=64):
        """Convert mouse trajectory to multi-channel image."""
        img = torch.zeros(4, img_size, img_size)
        
        positions = trajectory[:, :2]  # x, y
        timestamps = trajectory[:, 2]
        
        # Normalize to image coordinates
        x_norm = ((positions[:, 0] - positions[:, 0].min()) / 
                  (positions[:, 0].max() - positions[:, 0].min() + 1e-6) * (img_size - 1)).long()
        y_norm = ((positions[:, 1] - positions[:, 1].min()) / 
                  (positions[:, 1].max() - positions[:, 1].min() + 1e-6) * (img_size - 1)).long()
        
        # Compute velocities
        dt = timestamps[1:] - timestamps[:-1]
        velocities = torch.norm(positions[1:] - positions[:-1], dim=1) / (dt + 1e-6)
        
        # Paint trajectory on image
        for i in range(len(x_norm) - 1):
            x, y = x_norm[i].item(), y_norm[i].item()
            img[0, y, x] += 1.0  # Position density
            img[1, y, x] = timestamps[i]  # Temporal
            if i < len(velocities):
                img[2, y, x] = velocities[i]  # Velocity
        
        # Normalize channels
        for c in range(4):
            if img[c].max() > 0:
                img[c] = img[c] / img[c].max()
        
        return img
```

### 4.4 Ensemble Score Fusion

```python
import numpy as np
from sklearn.isotonic import IsotonicRegression
from sklearn.metrics import average_precision_score
from scipy.optimize import minimize
from typing import Dict, List

class EnsembleFusion:
    """Fuse multiple model scores with learned weights and calibration."""
    
    def __init__(self, model_names: List[str]):
        self.model_names = model_names
        self.weights = {name: 1.0 / len(model_names) for name in model_names}
        self.calibrators = {name: IsotonicRegression(out_of_bounds='clip') 
                          for name in model_names}
        self.final_calibrator = IsotonicRegression(out_of_bounds='clip')
    
    def fit(self, scores: Dict[str, np.ndarray], labels: np.ndarray):
        """Learn optimal weights and calibration."""
        
        # 1. Calibrate individual model scores
        calibrated = {}
        for name in self.model_names:
            self.calibrators[name].fit(scores[name], labels)
            calibrated[name] = self.calibrators[name].predict(scores[name])
        
        # 2. Learn optimal weights via gradient descent
        self.weights = self._optimize_weights(calibrated, labels)
        
        # 3. Compute fused scores
        fused = self._fuse(calibrated)
        
        # 4. Final calibration
        self.final_calibrator.fit(fused, labels)
        
        return self
    
    def predict(self, scores: Dict[str, np.ndarray]) -> np.ndarray:
        """Predict calibrated ensemble score."""
        calibrated = {
            name: self.calibrators[name].predict(scores[name])
            for name in self.model_names
        }
        fused = self._fuse(calibrated)
        return self.final_calibrator.predict(fused)
    
    def _optimize_weights(self, calibrated: Dict, labels: np.ndarray) -> Dict:
        """Optimize weights for maximum PR-AUC."""
        
        def objective(w):
            weights = dict(zip(self.model_names, w))
            fused = sum(weights[n] * calibrated[n] for n in self.model_names)
            return -average_precision_score(labels, fused)  # Negative for minimization
        
        # Initial weights
        w0 = [1.0 / len(self.model_names)] * len(self.model_names)
        
        # Constraint: weights sum to 1
        constraints = {'type': 'eq', 'fun': lambda w: sum(w) - 1}
        
        # Bounds: weights between 0 and 1
        bounds = [(0, 1)] * len(self.model_names)
        
        result = minimize(objective, w0, method='SLSQP', 
                         bounds=bounds, constraints=constraints)
        
        return dict(zip(self.model_names, result.x))
```

---

## 5. Enterprise Patterns

> *"Scale is not size. Scale is the pattern that holds under pressure."*

### 5.1 Enterprise Integration Architecture

#### Data Layer
- **Kafka** for event streaming
- **Redis** for online features
- **Snowflake** for offline warehouse
- **Neo4j** for entity graph
- **S3** for model artifacts

#### Compute Layer
- **Kubernetes** for orchestration
- **Flink** for stream processing
- **Triton** for model serving
- **Spark** for batch training
- **Airflow** for workflow DAGs

#### Operations Layer
- **Prometheus + Grafana** monitoring
- **MLflow** for experiment tracking
- **Great Expectations** for data quality
- **Evidently** for drift detection
- **PagerDuty** for alerting

### 5.2 Regulatory Compliance Framework

#### Financial Services (SOX, PCI-DSS, FFIEC)

| Requirement | Implementation |
|-------------|----------------|
| **Model Risk** | SR 11-7 compliant validation |
| **Explainability** | SHAP for adverse action codes |
| **Audit Trail** | Immutable decision logs |
| **Data Retention** | 7-year transaction history |

#### Privacy (GDPR, CCPA)

| Requirement | Implementation |
|-------------|----------------|
| **Data Minimization** | Feature selection audit |
| **Right to Explain** | Human-readable decisions |
| **Consent** | Behavioral data opt-in |
| **Deletion** | RTBF feature purging |

### 5.3 Kubernetes Deployment Manifest

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ato-scoring-service
  labels:
    app: ato-scoring
    tier: inference
spec:
  replicas: 6
  selector:
    matchLabels:
      app: ato-scoring
  template:
    metadata:
      labels:
        app: ato-scoring
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/port: "8080"
    spec:
      containers:
      - name: scoring-service
        image: registry.company.com/ato-service:v2.3.1
        ports:
        - containerPort: 8080
          name: http
        - containerPort: 8081
          name: grpc
        resources:
          requests:
            memory: "2Gi"
            cpu: "1000m"
          limits:
            memory: "4Gi"
            cpu: "2000m"
            nvidia.com/gpu: "1"  # GPU for CNN/GNN inference
        env:
        - name: REDIS_URL
          valueFrom:
            secretKeyRef:
              name: ato-secrets
              key: redis-url
        - name: MODEL_PATH
          value: "s3://ml-models/ato/production/latest"
        livenessProbe:
          httpGet:
            path: /health
            port: 8080
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 8080
          initialDelaySeconds: 5
          periodSeconds: 5
      
      - name: triton-server
        image: nvcr.io/nvidia/tritonserver:23.10-py3
        ports:
        - containerPort: 8001
          name: grpc
        resources:
          limits:
            nvidia.com/gpu: "1"
        volumeMounts:
        - name: model-repository
          mountPath: /models
      
      volumes:
      - name: model-repository
        persistentVolumeClaim:
          claimName: model-pvc
          
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: ato-scoring-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: ato-scoring-service
  minReplicas: 6
  maxReplicas: 50
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Pods
    pods:
      metric:
        name: request_latency_p99_ms
      target:
        type: AverageValue
        averageValue: "80"  # Scale up if P99 > 80ms
```

---

## 6. Observability

> *"What you cannot see, you cannot defend. The mirror does not judge. It shows what is."*

### 6.1 Monitoring Metrics Taxonomy

#### System Health
```
scoring_latency_p50/p95/p99
feature_retrieval_latency_ms
model_inference_errors_total
kafka_consumer_lag
redis_cache_hit_rate
```

#### Model Performance
```
model_pr_auc_rolling_7d
value_detection_rate
false_positive_rate_daily
score_distribution_mean/std
decision_rate_by_outcome
```

#### Drift Detection
```
feature_psi_by_feature
prediction_drift_ks_stat
concept_drift_ddm_warning
label_delay_distribution
fraud_rate_rolling_30d
```

### 6.2 Drift Detection Implementation

```python
import numpy as np
from scipy import stats
from typing import Dict, List, Tuple
from dataclasses import dataclass
from enum import Enum

class DriftSeverity(Enum):
    NONE = "none"
    WARNING = "warning"
    CRITICAL = "critical"

@dataclass
class DriftReport:
    feature_name: str
    psi_score: float
    ks_statistic: float
    ks_pvalue: float
    severity: DriftSeverity
    recommendation: str

class DriftDetector:
    """Detect data and concept drift in production."""
    
    def __init__(self, reference_data: Dict[str, np.ndarray]):
        self.reference = reference_data
        self.psi_thresholds = {'warning': 0.1, 'critical': 0.25}
        self.ks_alpha = 0.01
        
    def detect_feature_drift(self, 
                            current_data: Dict[str, np.ndarray]) -> List[DriftReport]:
        """Detect drift for all features using PSI and KS test."""
        reports = []
        
        for feature_name, current_values in current_data.items():
            if feature_name not in self.reference:
                continue
                
            reference_values = self.reference[feature_name]
            
            # Population Stability Index
            psi = self._compute_psi(reference_values, current_values)
            
            # Kolmogorov-Smirnov test
            ks_stat, ks_pvalue = stats.ks_2samp(reference_values, current_values)
            
            # Determine severity
            severity = self._classify_severity(psi, ks_pvalue)
            
            # Generate recommendation
            recommendation = self._generate_recommendation(
                feature_name, psi, ks_stat, severity
            )
            
            reports.append(DriftReport(
                feature_name=feature_name,
                psi_score=psi,
                ks_statistic=ks_stat,
                ks_pvalue=ks_pvalue,
                severity=severity,
                recommendation=recommendation
            ))
        
        return reports
    
    def _compute_psi(self, reference: np.ndarray, current: np.ndarray, 
                     n_bins: int = 10) -> float:
        """Compute Population Stability Index."""
        # Create bins from reference distribution
        bins = np.percentile(reference, np.linspace(0, 100, n_bins + 1))
        bins[0] = -np.inf
        bins[-1] = np.inf
        
        # Compute histograms
        ref_counts, _ = np.histogram(reference, bins=bins)
        cur_counts, _ = np.histogram(current, bins=bins)
        
        # Convert to proportions with smoothing
        ref_props = (ref_counts + 1) / (len(reference) + n_bins)
        cur_props = (cur_counts + 1) / (len(current) + n_bins)
        
        # PSI formula
        psi = np.sum((cur_props - ref_props) * np.log(cur_props / ref_props))
        
        return psi


class ConceptDriftDetector:
    """Detect concept drift using DDM (Drift Detection Method)."""
    
    def __init__(self, warning_level: float = 2.0, drift_level: float = 3.0):
        self.warning_level = warning_level
        self.drift_level = drift_level
        self.min_samples = 30
        
        # Running statistics
        self.n_samples = 0
        self.error_sum = 0.0
        self.error_sq_sum = 0.0
        self.min_error = float('inf')
        self.min_std = float('inf')
        
    def update(self, error: float) -> Tuple[DriftSeverity, float]:
        """Update detector with new prediction error."""
        self.n_samples += 1
        self.error_sum += error
        self.error_sq_sum += error ** 2
        
        if self.n_samples < self.min_samples:
            return DriftSeverity.NONE, 0.0
        
        # Compute running mean and std
        mean = self.error_sum / self.n_samples
        variance = (self.error_sq_sum / self.n_samples) - mean ** 2
        std = np.sqrt(max(variance, 1e-10))
        
        # Update minimum
        if mean + std < self.min_error + self.min_std:
            self.min_error = mean
            self.min_std = std
        
        # Compute z-score
        z_score = (mean + std - self.min_error - self.min_std) / max(self.min_std, 1e-10)
        
        # Classify drift
        if z_score >= self.drift_level:
            return DriftSeverity.CRITICAL, z_score
        elif z_score >= self.warning_level:
            return DriftSeverity.WARNING, z_score
        
        return DriftSeverity.NONE, z_score
```

### 6.3 Alert Runbook

#### 🚨 CRITICAL: Latency P99 > 100ms

1. Check Triton server health: `kubectl get pods -l app=triton`
2. Verify Redis connectivity and latency
3. Check for traffic spike in Kafka consumer lag
4. Review recent deployments for regression
5. If unresolved: Enable circuit breaker to fallback model

#### ⚠️ WARNING: PR-AUC Drop > 5%

1. Check drift dashboard for feature PSI spikes
2. Review fraud rate trends (seasonal vs attack shift)
3. Inspect label quality and delay distribution
4. Compare champion vs challenger performance
5. If drift confirmed: Trigger retraining pipeline

#### ⚠️ WARNING: Feature Drift PSI > 0.1

1. Identify affected feature(s) in drift report
2. Check upstream data source for schema changes
3. Verify feature pipeline transformations
4. Cross-reference with product/UI changes
5. Update reference distribution if legitimate shift

#### ✓ RECOVERY: Post-Incident Checklist

1. Document root cause in incident report
2. Update runbook with new learnings
3. Add monitoring for gap that caused miss
4. Schedule post-mortem within 48 hours
5. Track follow-up items in JIRA

---

## Production Benchmarks

| Company | Scale | Achievement |
|---------|-------|-------------|
| **PayPal** | 9 PB data, 8M exec/sec | 2x detection rate at same FPR with GNN |
| **Stripe** | $1.4T annually, 92% card visibility | 1000+ features in <100ms |
| **Alibaba** | 47M+ users | 0.976 precision, sub-ms latency |

---

## Key Takeaways

1. **Credentials Are Not Identity** — Behavioral biometrics detect the body, not the password
2. **Networks Reveal Rings** — GNNs see fraud connections invisible to transaction analysis
3. **Defender Advantage Is Real** — You see both sides; attackers see only their stolen half
4. **Static Rules Fail** — 60-100% evasion proves only learning systems maintain parity
5. **Human Judgment Matters** — 7.24% AUC gain with human-in-the-loop on edge cases
6. **Latency Is Architecture** — Sub-100ms constraint shapes every design decision

---

*From axioms to architecture. From architecture to production.*
