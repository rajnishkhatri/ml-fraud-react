# The Seam in the Stolen Face: A First Principles Companion

## Identity Fraud Detection—Where the Synthetic Self Must Betray Its Origin

---

> *"The thief wears a stolen face. But a face has history—scars, smiles, the slow accumulation of being looked at. The synthetic self is born fully formed, like a statue that never weathered. The system must see the seam where the stolen parts were stitched together."*

---

## Prelude: Why First Principles for Identity Fraud?

You have read the whitepapers. You have seen the vendor demos. Graph neural networks. Federated learning. Consortium data. Behavioral biometrics arranged like prayer beads.

But a model without understanding is a borrowed eye.

First principles asks: *What makes identity fraud detectable at all?* What constraint does the fraudster inherit? What thread, pulled, unravels the whole garment?

The answer lives in **time**. A legitimate identity accumulates history—credit events, addresses, employers, the slow layering of a life. A synthetic identity is born fully formed. The absence of history is signal. But the fraudster knows this, and so they cultivate. They wait.

85-95% of synthetic identities evade traditional models because patience makes the fraudster indistinguishable from the genuine thin-file consumer. Until bust-out. Until the mask falls.

This document maps where the seams must show.

---

# Part I: The Seven Attack Vectors

Before principles, phenomena. Before the axiom, the observation. What patterns do we see when identity is stolen, fabricated, or compromised?

---

## 1. Synthetic Identity Fraud: The Frankenstein Self

**$3.3 billion in US lender exposure** at end of 2024 according to TransUnion. The most sophisticated and costly vector.

The synthetic identity combines real SSN (often from children, elderly, or deceased) with fabricated names, dates of birth, and addresses. The SSN randomization implemented by the SSA in July 2011 eliminated geographic and temporal validation patterns—most random combinations are either unissued or assigned to minors without credit history.

**The Lifecycle:**

| Phase | Duration | Behavior | Detection Window |
|-------|----------|----------|------------------|
| **Creation** | 1-2 weeks | Initial applications establish credit bureau files—even denied applications create inquiry records | Thin file, no history |
| **Cultivation** | 6 months to 5+ years | Small purchases, timely payments, gradual credit limit increases | Indistinguishable from legitimate thin-file |
| **Bust-Out** | Days | Max all credit lines, disappear | Damage already done |

**Credit Piggybacking:** ~50% of synthetic identities have authorized user tradelines purchased through tradeline marketplaces for $1,000+ per tradeline. This accelerates the cultivation phase.

**The lesson:** Traditional models trained on transaction-level features cannot detect the cultivation phase. The behavior during cultivation is indistinguishable from legitimate credit-building. You need temporal sequence models that analyze behavior patterns over long windows.

---

## 2. True-Name Identity Theft: The Stolen Whole

A real victim exists whose identity is stolen wholesale. The detection signals are fundamentally different from synthetic fraud.

**Key Signals:**
- Typing rhythm differences detected through keystroke dynamics
- Unfamiliar device fingerprints
- Geographic velocity impossibilities (login from NYC, then London 2 hours later)
- Failed knowledge-based authentication

**The advantage:** The presence of a victim who eventually reports provides delayed ground truth, unlike synthetic fraud where no complainant exists.

**Behavioral Biometrics Achievement:** 91%+ accuracy with 0.961 AUC when combined with device fingerprinting, analyzing mouse movement patterns, navigation hesitation, and cognitive patterns that distinguish legitimate users from imposters.

---

## 3. Account Takeover (ATO): The Hijacked Session

Targets existing accounts rather than creating new ones. Requires session-based rather than onboarding-time detection.

**Key Signals:**
- Login from new device/location combinations
- Rapid authentication attempts
- Unusual session timing (3 AM activity for a 9-to-5 account)
- VPN/Tor usage patterns

**ATO + BOPIS Compound Attack:** 24 million US households experienced loyalty-related ATO in 2021. The attacker gains access to a legitimate account through credential stuffing, uses stored payment methods, and picks up merchandise in store.

---

## 4. Piggybacking Schemes: The Graph Structure

Multiple synthetic or compromised identities reinforce each other through:
- Authorized user additions
- Shared addresses
- Coordinated application timing

**Graph-based detection excels here:** Community detection algorithms like Louvain modularity identify tightly-connected clusters. GNN-based models achieve **0.991 AUC on 50M transaction datasets** by learning from both node features and network structure.

---

## 5. Business Identity Fraud: The Phantom Corporation

Minimal verification required for business registration. Criminals create "synthetic businesses" using stolen officer names and fabricated EINs.

**Red Flags:**
- Mismatched digital footprints (placeholder websites, recently registered domains)
- High revenue claims for newly registered entities
- Shared registered agent addresses across multiple entities

---

## 6. Cross-Sector Fraud: The Institutional Silo Exploitation

Same identity exploited across banking, insurance, mortgage, crypto, and retail. No single institution sees the full pattern.

**Consortium models like Cifas (UK)** prevent £1+ billion in fraud losses annually by enabling 750+ member organizations to share 421,000+ fraud risk cases in real-time across sectors.

---

## 7. Fraud Rings: The Industrial Infrastructure

Coordinated networks sharing devices, IPs, addresses, and phone numbers.

**Graph Analysis:**
- High betweenness centrality identifies bridge accounts
- Community detection reveals fraud clusters
- Temporal motifs reveal coordinated application timing

---

# Part II: The Six Axioms of Identity Fraud Detection

Beneath the fraud vectors lie invariants. Truths that do not change with technique or channel or season. These are the axioms.

Remove any one, and a category of attack slips through unseen.

---

## Axiom 1: Identity Requires Consistent History

*"The synthetic self has no childhood."*

A legitimate identity accumulates history over time—credit events, addresses, employers, relationships. A synthetic identity is born fully formed.

**Detection Signals:**
- Credit file age vs. stated age inconsistency
- First-seen date anomalies
- Authorized user without primary history
- Velocity of credit-building

**Feature Engineering:**

```python
def history_consistency_features(identity):
    """
    Axiom 1: Synthetic identities lack age-appropriate history.
    """
    features = {}
    
    # Credit file age vs stated age
    credit_file_age_months = identity.credit_file_first_seen.months_since()
    stated_age_months = identity.stated_dob.months_since()
    
    # Expected credit history start (typically age 18-21)
    expected_credit_start_age = 18 * 12  # months
    expected_file_age = stated_age_months - expected_credit_start_age
    
    features['file_age_ratio'] = credit_file_age_months / max(expected_file_age, 1)
    features['file_age_deficit'] = max(0, expected_file_age - credit_file_age_months)
    
    # Authorized user without primary history
    features['au_without_primary'] = int(
        identity.has_authorized_user_tradelines and 
        not identity.has_primary_tradelines and
        identity.credit_file_age_months < 24
    )
    
    # Credit building velocity (too fast = suspicious)
    features['credit_limit_velocity'] = (
        identity.total_credit_limit / 
        max(identity.credit_file_age_months, 1)
    )
    
    return features
```

**When This Axiom Fails:** Legitimate thin-file consumers (immigrants, young adults) also lack history. Age-appropriate thin files are normal; age-inappropriate are suspicious.

---

## Axiom 2: Behavior Encodes Intent

*"Different hungers leave different tracks."*

Legitimate customers want utility. Fraudsters want value conversion. Different goals produce different behavioral signatures.

**Detection Signals:**
- Session depth before critical actions
- Checkout timing (browsing vs. scripted)
- Product selection patterns (use vs. resale value)
- Post-approval behavior changes

**Cultivation-Phase Anomaly Detection:**

```python
def behavioral_intent_features(session):
    """
    Axiom 2: Goal divergence creates behavioral signatures.
    """
    features = {}
    
    # Session depth before critical action
    features['pages_before_application'] = session.page_count_before('apply')
    features['time_on_site_before_apply'] = session.time_before('apply')
    
    # Navigation pattern anomalies
    features['navigation_entropy'] = calculate_entropy(session.page_sequence)
    features['back_button_frequency'] = session.back_button_count / session.total_actions
    
    # Checkout behavior
    features['checkout_speed_zscore'] = (
        session.checkout_duration - BASELINE_CHECKOUT_MEAN
    ) / BASELINE_CHECKOUT_STD
    
    # Product selection: high resale value ratio
    if session.cart_items:
        features['resale_value_ratio'] = sum(
            item.resale_value / item.price for item in session.cart_items
        ) / len(session.cart_items)
    
    # Post-approval behavior change
    if session.user.approval_date:
        pre_approval_velocity = session.user.tx_velocity_before_approval
        post_approval_velocity = session.user.tx_velocity_after_approval
        features['velocity_change_ratio'] = (
            post_approval_velocity / max(pre_approval_velocity, 0.1)
        )
    
    return features
```

**When This Axiom Fails:** Patient fraudsters who mimic normal behavior. Triangulation fraud where end-customer behavior is legitimate.

---

## Axiom 3: Coordination Leaves Graph Scars

*"When wolves hunt in packs, the snow remembers their paths."*

Fraud rings share infrastructure: devices, IPs, addresses, phone numbers. Sharing creates graph structure—edges connecting nodes that should not be connected.

**Detection Signals:**
- Betweenness centrality (bridge accounts)
- Community detection (fraud clusters)
- Shared identifier analysis
- Temporal correlation of applications

**Graph Feature Engineering:**

```python
import networkx as nx
from torch_geometric.nn import SAGEConv
import torch

def graph_scar_features(identity_id, graph):
    """
    Axiom 3: Coordination creates detectable graph structure.
    """
    features = {}
    
    # Betweenness centrality - bridge nodes have high values
    centrality = nx.betweenness_centrality(graph)
    features['betweenness_centrality'] = centrality.get(identity_id, 0)
    
    # Degree centrality - how many connections
    features['degree'] = graph.degree(identity_id)
    
    # Shared infrastructure counts
    neighbors = list(graph.neighbors(identity_id))
    features['shared_devices'] = sum(
        1 for n in neighbors if graph.edges[identity_id, n].get('type') == 'device'
    )
    features['shared_addresses'] = sum(
        1 for n in neighbors if graph.edges[identity_id, n].get('type') == 'address'
    )
    features['shared_phones'] = sum(
        1 for n in neighbors if graph.edges[identity_id, n].get('type') == 'phone'
    )
    
    # Louvain community detection
    communities = nx.community.louvain_communities(graph)
    for i, community in enumerate(communities):
        if identity_id in community:
            features['community_size'] = len(community)
            features['community_id'] = i
            break
    
    return features


class FraudGNN(torch.nn.Module):
    """
    GraphSAGE-based fraud ring detection.
    NVIDIA Blueprint Pattern: GNN embeddings → XGBoost
    """
    def __init__(self, in_channels, hidden_channels, out_channels):
        super().__init__()
        self.conv1 = SAGEConv(in_channels, hidden_channels)
        self.conv2 = SAGEConv(hidden_channels, out_channels)
    
    def forward(self, x, edge_index):
        # Layer 1: Aggregate 1-hop neighborhood
        x = self.conv1(x, edge_index)
        x = torch.relu(x)
        x = torch.dropout(x, p=0.1, train=self.training)
        
        # Layer 2: Aggregate 2-hop neighborhood
        x = self.conv2(x, edge_index)
        
        # Output: Node embeddings for downstream classifier
        return x
    
    def get_embeddings(self, x, edge_index):
        """Extract embeddings for XGBoost input."""
        with torch.no_grad():
            return self.forward(x, edge_index).numpy()
```

**When This Axiom Fails:** Operational security. Using each identifier once. Rapidly rotating infrastructure. The graph signal weakens when the graph keeps changing.

---

## Axiom 4: Information Asymmetry Favors the Defender

*"The thief carries an incomplete map."*

The fraudster knows stolen/fabricated data. The defender sees both sides—the current transaction AND the full history.

**Detection Signals:**
- Velocity deviation from account baseline
- Time-of-day anomalies
- Geographic impossibilities
- Device/browser fingerprint changes

**Deviation Detection:**

```python
def information_asymmetry_features(transaction, account_history):
    """
    Axiom 4: Deviation from baseline reveals the impostor.
    """
    features = {}
    
    # Velocity deviation
    current_velocity = transaction.amount / transaction.time_window_hours
    baseline_velocity = account_history.avg_velocity_30d
    features['velocity_zscore'] = (
        (current_velocity - baseline_velocity) / 
        max(account_history.velocity_std_30d, 0.01)
    )
    
    # Time-of-day anomaly
    current_hour = transaction.timestamp.hour
    typical_hours = account_history.typical_activity_hours
    features['time_of_day_anomaly'] = int(current_hour not in typical_hours)
    
    # Geographic impossibility
    if account_history.last_location and transaction.location:
        distance = haversine(
            account_history.last_location, 
            transaction.location
        )
        time_elapsed = (
            transaction.timestamp - account_history.last_activity_time
        ).total_seconds() / 3600  # hours
        
        required_speed = distance / max(time_elapsed, 0.001)
        features['impossible_travel'] = int(required_speed > 550)  # mph
    
    # Device fingerprint change
    features['new_device'] = int(
        transaction.device_fingerprint not in account_history.known_devices
    )
    
    return features


def haversine(loc1, loc2):
    """Calculate distance in miles between two lat/lon points."""
    from math import radians, sin, cos, sqrt, atan2
    
    R = 3959  # Earth radius in miles
    lat1, lon1 = radians(loc1[0]), radians(loc1[1])
    lat2, lon2 = radians(loc2[0]), radians(loc2[1])
    
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    c = 2 * atan2(sqrt(a), sqrt(1-a))
    
    return R * c
```

**When This Axiom Fails:** New accounts with no baseline. Account takeover with full access. Insider threats.

---

## Axiom 5: Delayed Ground Truth Demands Proxy Signals

*"The label arrives after the wound."*

Fraud labels arrive weeks to years after the event. The model cannot wait for ground truth.

**Proxy Signals:**
- Chargeback patterns
- Early delinquency signals
- Account closure velocity
- Cross-institution consortium flags

**PRODEM Framework Implementation:**

```python
class PRODEMMonitor:
    """
    Predict when primary model will err without ground truth.
    Monitors proxy metrics as early warning signals.
    """
    def __init__(self, primary_model, threshold=0.1):
        self.primary_model = primary_model
        self.threshold = threshold
        self.baseline_distributions = {}
    
    def compute_drift_metrics(self, recent_predictions, recent_features):
        """Monitor proxy signals for model degradation."""
        metrics = {}
        
        # 1. Prediction drift: Are score distributions changing?
        recent_scores = recent_predictions['fraud_probability']
        baseline_scores = self.baseline_distributions.get('scores', recent_scores)
        metrics['score_distribution_drift'] = wasserstein_distance(
            recent_scores, baseline_scores
        )
        
        # 2. Feature drift: Are input distributions changing?
        for feature in recent_features.columns:
            recent_dist = recent_features[feature]
            baseline_dist = self.baseline_distributions.get(
                f'feature_{feature}', recent_dist
            )
            metrics[f'feature_drift_{feature}'] = kolmogorov_smirnov_test(
                recent_dist, baseline_dist
            )
        
        # 3. Confidence calibration: Is the model overconfident?
        metrics['calibration_error'] = compute_calibration_error(
            recent_predictions['fraud_probability'],
            recent_predictions.get('actual_label', None)  # If available
        )
        
        # 4. Proxy label drift: Are chargebacks increasing?
        if 'chargeback_rate_7d' in recent_predictions.columns:
            metrics['chargeback_trend'] = (
                recent_predictions['chargeback_rate_7d'].mean() -
                self.baseline_distributions.get('chargeback_rate', 0)
            )
        
        return metrics
    
    def should_alert(self, metrics):
        """Determine if drift warrants human review."""
        return any(v > self.threshold for v in metrics.values())
```

**When This Axiom Fails:** When the proxy signal is itself gamed. When sophisticated fraud avoids all early indicators.

---

## Axiom 6: Statistical Separability Enables Classification

*"The grape and the stone may be ground together, but the wine tells them apart."*

For ML to work, fraud and legitimate behavior must be distinguishable in feature space. The other axioms guarantee this separation exists. Feature engineering surfaces it. Models encode it.

**The Combined Signal:**
- Axiom 1 provides history consistency features
- Axiom 2 provides behavioral intent features
- Axiom 3 provides graph structure features
- Axiom 4 provides deviation detection features
- Axiom 5 provides proxy signal monitoring

**When This Axiom Fails:** When all other axioms fail simultaneously. When adversarial adaptation erases all distinguishing signals.

---

# Part III: Model Architecture Selection

Which model for which signal? The architecture must match the axiom.

---

## Graph Neural Networks (Axiom 3)

**Best for:** Fraud ring detection, piggybacking schemes, shared infrastructure

| Model | Strength | Weakness | AUC |
|-------|----------|----------|-----|
| GraphSAGE | Inductive, neighbor sampling | Info loss for high-degree nodes | 0.991 |
| GAT/GATv2 | Attention on neighbors | Over-smoothing at depth | 0.92 F1 |
| CARE-GNN | Camouflage resistance | Complexity | State-of-art |

**NVIDIA Blueprint Pattern:**

```python
# Step 1: Generate GNN embeddings
gnn_model = GraphSAGE(in_channels=64, hidden_channels=16, out_channels=16)
gnn_model.load_state_dict(torch.load('fraud_gnn.pt'))

node_embeddings = gnn_model.get_embeddings(node_features, edge_index)

# Step 2: Combine with tabular features
combined_features = np.hstack([
    tabular_features,  # Transaction-level features
    node_embeddings    # Graph structure embeddings
])

# Step 3: Final classification with XGBoost
xgb_model = xgb.XGBClassifier(
    objective='binary:logistic',
    scale_pos_weight=class_weight,  # Handle imbalance
    max_depth=6,
    learning_rate=0.1,
    n_estimators=100
)
xgb_model.fit(combined_features, labels)
```

---

## Sequence Models (Axiom 2)

**Best for:** Cultivation-phase anomalies, session analysis, behavioral biometrics

| Model | Strength | Weakness | Use Case |
|-------|----------|----------|----------|
| LSTM-Attention | Long-term patterns | Sequential bottleneck | Credit behavior |
| Transformer | Parallel, no length limit | Memory for long sequences | Session analysis |
| TCN-GAN | SOTA fake detection | Training complexity | Bot detection |

**Transformer for Session Analysis:**

```python
import torch.nn as nn

class FraudTransformer(nn.Module):
    def __init__(self, d_model=64, nhead=4, num_layers=2):
        super().__init__()
        self.embedding = nn.Linear(feature_dim, d_model)
        encoder_layer = nn.TransformerEncoderLayer(d_model, nhead)
        self.transformer = nn.TransformerEncoder(encoder_layer, num_layers)
        self.classifier = nn.Linear(d_model, 1)
    
    def forward(self, x, mask=None):
        # x: [batch, seq_len, features]
        x = self.embedding(x)
        x = x.permute(1, 0, 2)  # [seq_len, batch, d_model]
        x = self.transformer(x, src_key_padding_mask=mask)
        x = x.mean(dim=0)  # Pool across sequence
        return torch.sigmoid(self.classifier(x))
```

---

## Autoencoders (Novel Patterns)

**Best for:** Detecting fraud patterns the model hasn't seen before

```python
class FraudVAE(nn.Module):
    """
    Variational Autoencoder for unsupervised fraud detection.
    High reconstruction error = anomaly.
    """
    def __init__(self, input_dim, latent_dim=16):
        super().__init__()
        self.encoder = nn.Sequential(
            nn.Linear(input_dim, 64),
            nn.ReLU(),
            nn.Linear(64, 32),
            nn.ReLU(),
        )
        self.mu = nn.Linear(32, latent_dim)
        self.logvar = nn.Linear(32, latent_dim)
        
        self.decoder = nn.Sequential(
            nn.Linear(latent_dim, 32),
            nn.ReLU(),
            nn.Linear(32, 64),
            nn.ReLU(),
            nn.Linear(64, input_dim),
        )
    
    def encode(self, x):
        h = self.encoder(x)
        return self.mu(h), self.logvar(h)
    
    def reparameterize(self, mu, logvar):
        std = torch.exp(0.5 * logvar)
        eps = torch.randn_like(std)
        return mu + eps * std
    
    def decode(self, z):
        return self.decoder(z)
    
    def forward(self, x):
        mu, logvar = self.encode(x)
        z = self.reparameterize(mu, logvar)
        recon = self.decode(z)
        return recon, mu, logvar
    
    def anomaly_score(self, x):
        recon, _, _ = self.forward(x)
        return ((x - recon) ** 2).sum(dim=-1)  # Reconstruction error
```

---

## Gradient Boosting (Tabular Features)

**Best for:** Transaction-level classification, feature importance, explainability

```python
import xgboost as xgb
from sklearn.model_selection import train_test_split

# Handle class imbalance
class_weight = len(y[y==0]) / len(y[y==1])

model = xgb.XGBClassifier(
    objective='binary:logistic',
    scale_pos_weight=class_weight,
    max_depth=6,
    learning_rate=0.1,
    n_estimators=100,
    colsample_bytree=0.8,
    subsample=0.8,
    reg_alpha=0.1,
    reg_lambda=1.0,
)

model.fit(
    X_train, y_train,
    eval_set=[(X_val, y_val)],
    early_stopping_rounds=10,
    verbose=False
)

# Feature importance for explainability (SHAP)
import shap
explainer = shap.TreeExplainer(model)
shap_values = explainer.shap_values(X_test)
```

---

# Part IV: Production Architecture

---

## Two-Stage Detection Pattern

```
┌──────────────────────────────────────────────────────────────┐
│                    STAGE 1: Real-Time (0-30ms)               │
├──────────────────────────────────────────────────────────────┤
│  • Rule engine checks (known fraud patterns)                 │
│  • Simple logistic regression (~10 features)                 │
│  • Auto-approve: ~70% of transactions                        │
│  • Pass to Stage 2: ~30%                                     │
└─────────────────────────┬────────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────────┐
│                    STAGE 2: Complex (30-100ms)               │
├──────────────────────────────────────────────────────────────┤
│  • XGBoost/GBM with 50+ features                             │
│  • GNN embeddings for graph structure                        │
│  • Behavioral pattern analysis                               │
│  • Auto-decide: ~25% of transactions                         │
│  • Route to human: ~5%                                       │
└─────────────────────────┬────────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────────┐
│                    HUMAN REVIEW                              │
├──────────────────────────────────────────────────────────────┤
│  • Target: 50:50 approve/decline split                       │
│  • Decision documentation → training data                    │
│  • Pattern discovery → new features                          │
│  • Feedback loop closes                                      │
└──────────────────────────────────────────────────────────────┘
```

---

## Feature Freshness (Lambda Architecture)

| Freshness | Latency | Examples | Store |
|-----------|---------|----------|-------|
| Batch | Hours | Historical aggregates, account tenure | Feast |
| Streaming | Seconds-minutes | Transaction velocity, sliding windows | Redis |
| Real-time | Milliseconds | Request-time signals, device fingerprint | In-memory |

---

## Technology Stack Recommendations

| Component | Recommended | Alternatives |
|-----------|-------------|--------------|
| Event Streaming | Apache Kafka | AWS Kinesis, GCP Pub/Sub |
| Stream Processing | Apache Flink | Spark Streaming, Kafka Streams |
| Feature Store | Tecton (enterprise), Feast (OSS) | Hopsworks, SageMaker FS |
| Graph Database | Neo4j | TigerGraph, Amazon Neptune |
| GNN Framework | PyTorch Geometric | DGL, Spektral |
| ML Training | XGBoost, LightGBM | CatBoost, TabNet |
| Model Serving | NVIDIA Triton | TensorFlow Serving, Seldon |
| Explainability | SHAP, LIME | Captum, InterpretML |
| Monitoring | Evidently AI | Fiddler, Arize |

---

# Part V: Consortium Integration

No single institution can detect cross-sector fraud. Consortium data provides network effects.

---

## Cifas (UK Model)

- 750+ members across banking, telecoms, insurers, government
- National Fraud Database for real-time cross-sector sharing
- £2.1 billion in fraud losses prevented (2024)
- Four-pillar standard of proof for case filing

## US Equivalents

- **Early Warning Services:** Bank-owned consortium for deposit/ACH fraud
- **Plaid Beacon:** Fintech/bank consortium covering synthetic ID, stolen ID, ATO
- **Socure:** 2,700+ customers, 2B+ identities, 150M outcomes/year

## Privacy-Preserving Approaches

- Tokenized identity data (no raw PII shared)
- Anonymized device fingerprints
- Aggregate risk scores without individual exposure
- Encrypted data exchange

---

# Coda: The Irreducible Core

Six axioms. Six truths that, violated, reveal the fraud.

1. **Identity Requires Consistent History** — The synthetic self has no childhood
2. **Behavior Encodes Intent** — Different hungers leave different tracks
3. **Coordination Leaves Graph Scars** — When wolves hunt in packs, the snow remembers
4. **Information Asymmetry Favors the Defender** — The thief carries an incomplete map
5. **Delayed Ground Truth Demands Proxy Signals** — The label arrives after the wound
6. **Statistical Separability Enables Classification** — The wine tells them apart

The fraudster who evades all six is undetectable. The defense is layering—make it economically infeasible to violate none.

---

> *"The thief wears a stolen face.*
> *But a face has history—scars, smiles, the slow accumulation of being looked at.*
> *The synthetic self is born fully formed, like a statue that never weathered.*
> *The system must see the seam where the stolen parts were stitched together.*
> *And in that seam—light."*

---

*End of Companion Document*
