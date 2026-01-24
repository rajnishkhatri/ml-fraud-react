# GraphSAGE and SHAP: Visual Explanation Guide for BOPIS/BORIS Fraud Detection

This guide provides comprehensive explanations and visual diagrams for **GraphSAGE** and **SHAP** in the context of BOPIS (Buy Online, Pick Up In Store) and BORIS (Buy Online, Return In Store) fraud detection.

## Overview

This supplementary guide extends the [BOPIS/BORIS First Principles Companion](../bopis-boris-first-principles-companion.md) with detailed visual explanations of two critical technologies:

1. **GraphSAGE**: Graph Neural Network for detecting fraud rings and coordinated attacks
2. **SHAP**: Explainable AI for understanding model decisions and regulatory compliance

## Table of Contents

1. [GraphSAGE for BOPIS/BORIS Fraud Detection](#graphsage-for-bopisboris-fraud-detection)
2. [SHAP for BOPIS/BORIS Fraud Detection](#shap-for-bopisboris-fraud-detection)
3. [GraphSAGE + SHAP Integration](#graphsage--shap-integration)
4. [Diagram Index](#diagram-index)
5. [Quick Reference](#quick-reference)

---

# GraphSAGE for BOPIS/BORIS Fraud Detection

## Problem Statement

Traditional fraud detection models see transactions in isolation. They analyze individual orders: amount, device, location, timing. But fraud rings operate through **connections**—multiple accounts sharing devices, addresses, or payment methods. These connections are invisible to per-transaction models.

**GraphSAGE solves this**: It learns from the graph structure of relationships between entities, detecting fraud rings that individual transaction analysis misses.

## What is GraphSAGE?

**GraphSAGE** (Graph Sample and Aggregate) is a graph neural network that learns node embeddings by sampling and aggregating neighbor features. Unlike traditional graph neural networks that require the full graph during training, GraphSAGE is **inductive**—it can embed new nodes (accounts, transactions) that weren't seen during training.

### Key Properties

1. **Inductive Learning**: Works on new accounts/transactions without retraining
2. **Scalability**: Samples neighbors instead of using full adjacency matrix
3. **Multi-hop Awareness**: Captures patterns 2-3 hops away in the graph
4. **Heterogeneous Graphs**: Handles multiple node types (accounts, devices, addresses, transactions)

## Architecture Overview

![GraphSAGE Architecture](./diagrams/graphsage-architecture.mmd)

The GraphSAGE architecture for fraud detection consists of:

- **Node Types**: Accounts, Devices, Addresses, Transactions
- **Edge Types**: `placed` (account → transaction), `picked_up_at` (transaction → address), `used` (account → device)
- **GraphSAGE Layers**: Sampling → Aggregation → Combination → Transformation

## How GraphSAGE Works

### Step 1: Neighbor Sampling

Instead of using all neighbors (which would be computationally expensive), GraphSAGE samples a fixed number of neighbors at each depth:

```python
# Sample k neighbors at each depth
def sample_neighbors(node, k=5, depth=2):
    neighbors = []
    for d in range(depth):
        sampled = random.sample(get_neighbors(node), min(k, len(get_neighbors(node))))
        neighbors.append(sampled)
    return neighbors
```

**Why sampling?** For a node with 1000 neighbors, we don't need all of them. Sampling 5-10 neighbors is sufficient and makes the algorithm scalable to graphs with millions of nodes.

### Step 2: Feature Aggregation

Aggregate features from sampled neighbors using one of several methods:

- **Mean Aggregation**: Average of neighbor features (most common)
- **Max Aggregation**: Element-wise maximum (captures strongest signal)
- **LSTM Aggregation**: For ordered sequences (more expensive)

```python
def aggregate_neighbors(node_features, neighbor_features):
    # Mean aggregation (most common)
    aggregated = torch.mean(neighbor_features, dim=0)
    return aggregated
```

### Step 3: Combine and Transform

Combine the node's own features with aggregated neighbor features:

```python
def combine_features(self_features, aggregated_neighbors):
    # Concatenate or add
    combined = torch.cat([self_features, aggregated_neighbors], dim=-1)
    # Transform through neural network
    transformed = linear_layer(combined)
    return transformed
```

### Step 4: Multi-Layer Propagation

Repeat for multiple layers to capture k-hop neighborhoods:

```python
# Layer 1: Node sees immediate neighbors (1-hop)
h_1 = aggregate_and_combine(node, neighbors_1_hop)

# Layer 2: Node sees neighbors-of-neighbors (2-hop)
h_2 = aggregate_and_combine(h_1, neighbors_2_hop)

# Layer 3: Node sees 3-hop neighborhood
h_3 = aggregate_and_combine(h_2, neighbors_3_hop)
```

## Algorithm Workflow

![GraphSAGE Workflow](./diagrams/graphsage-workflow.mmd)

The complete workflow:

1. **Input**: Node features (account age, order count, device fingerprint, etc.)
2. **Sample Neighbors**: Randomly sample k neighbors at each depth
3. **Aggregate**: Combine neighbor features (mean, max, or LSTM)
4. **Combine**: Merge self features with aggregated neighbors
5. **Transform**: Pass through neural network layer
6. **Repeat**: For multiple layers (typically 2-3)
7. **Output**: Node embedding encoding both features and graph structure

## Message Passing Flow

![GraphSAGE Message Passing](./diagrams/graphsage-message-passing.mmd)

The sequence diagram shows how features propagate through layers:

- **Layer 1**: Each node receives features from immediate neighbors
- **Layer 2**: Each node receives aggregated features from 2-hop neighbors
- **Layer 3**: Each node receives aggregated features from 3-hop neighbors

This multi-hop propagation allows GraphSAGE to detect fraud rings that span multiple connections.

## Real-World Example: Mule Network Detection

### Scenario: Gift Card Return Ring

A fraud ring operates as follows:
1. Uses stolen credit cards to place BOPIS orders
2. Picks up items at stores
3. Returns items for gift cards (BORIS)
4. Sells gift cards on secondary markets

### Graph Structure

![Mule Network Example](./diagrams/graphsage-mule-example.mmd)

```
Account A (fraudster) ──uses──> Device X
Account B (fraudster) ──uses──> Device X  ← Same device!
Account C (mule) ──uses──> Device Y

Account A ──placed──> Transaction 1 ──picked_up_at──> Address Z
Account B ──placed──> Transaction 2 ──picked_up_at──> Address Z  ← Same address!
Account C ──placed──> Transaction 3 ──picked_up_at──> Address Z  ← Mule address!
```

### How GraphSAGE Detects This

**Layer 1 (1-hop neighbors):**

Account A sees:
- Device X (shared with Account B)
- Transaction 1 (its own transaction)
- Address Z (pickup location)

**Layer 2 (2-hop neighbors):**

Account A now sees:
- Account B (through shared Device X)
- Transaction 2 (Account B's transaction, also at Address Z)
- Multiple transactions at Address Z

**Layer 3 (3-hop neighbors):**

Account A sees:
- Account C (through shared Address Z)
- The complete pattern: Multiple accounts → Same address → Gift card returns

The embedding now encodes: **"This account is part of a fraud ring"**

### Code Example

```python
from torch_geometric.nn import SAGEConv
from torch_geometric.data import HeteroData

class BOPISFraudGNN(torch.nn.Module):
    """GraphSAGE for BOPIS/BORIS fraud detection."""
    
    def __init__(self, in_channels, hidden_channels, out_channels):
        super().__init__()
        
        # Use HeteroConv for heterogeneous graph
        self.conv1 = HeteroConv({
            ('account', 'placed', 'transaction'): SAGEConv(in_channels, hidden_channels),
            ('transaction', 'picked_up_at', 'address'): SAGEConv(in_channels, hidden_channels),
            ('account', 'used', 'device'): SAGEConv(in_channels, hidden_channels),
        }, aggr='mean')
        
        self.conv2 = HeteroConv({
            ('account', 'placed', 'transaction'): SAGEConv(hidden_channels, hidden_channels),
            ('transaction', 'picked_up_at', 'address'): SAGEConv(hidden_channels, hidden_channels),
            ('account', 'used', 'device'): SAGEConv(hidden_channels, hidden_channels),
        }, aggr='mean')
        
        self.conv3 = HeteroConv({
            ('account', 'placed', 'transaction'): SAGEConv(hidden_channels, out_channels),
            ('transaction', 'picked_up_at', 'address'): SAGEConv(hidden_channels, out_channels),
            ('account', 'used', 'device'): SAGEConv(hidden_channels, out_channels),
        }, aggr='mean')
        
        # Classifier head
        self.classifier = torch.nn.Linear(out_channels, 1)
        
    def forward(self, x_dict, edge_index_dict):
        # Layer 1: 1-hop neighborhood
        x_dict = self.conv1(x_dict, edge_index_dict)
        x_dict = {key: F.relu(x) for key, x in x_dict.items()}
        x_dict = {key: F.dropout(x, p=0.5, training=self.training) 
                  for key, x in x_dict.items()}
        
        # Layer 2: 2-hop neighborhood
        x_dict = self.conv2(x_dict, edge_index_dict)
        x_dict = {key: F.relu(x) for key, x in x_dict.items()}
        x_dict = {key: F.dropout(x, p=0.5, training=self.training) 
                  for key, x in x_dict.items()}
        
        # Layer 3: 3-hop neighborhood
        x_dict = self.conv3(x_dict, edge_index_dict)
        
        # Predict fraud probability for accounts
        account_embeddings = x_dict['account']
        fraud_scores = torch.sigmoid(self.classifier(account_embeddings))
        
        return fraud_scores, account_embeddings
```

## Class Structure

![GraphSAGE Class Diagram](./diagrams/graphsage-class-diagram.mmd)

The class diagram shows:
- **FraudGNN**: Main model class
- **SAGEConv**: GraphSAGE convolution layers
- **HeteroConv**: Wrapper for heterogeneous graphs
- **Methods**: forward, sample_neighbors, aggregate

## Example 2: Account Takeover + BOPIS

### Scenario

An attacker:
1. Takes over a legitimate account (credential stuffing)
2. Places BOPIS orders using stored payment methods
3. Picks up using forged ID

### Graph Signal

```
Legitimate Account (3 years history) ──used──> Device A (trusted)
                                            │
                                            │ Account takeover
                                            ▼
Attacker ──uses──> Device B (new) ──places──> BOPIS Order
                                            │
                                            └──> Address X (400 miles from historical)
```

### GraphSAGE Detection

**Before attack:**
- Account features: `[account_age=1095, device_consistency=1.0, avg_pickup_distance=5.0, bopis_ratio=0.0]`

**After attack:**
- New transaction with Device B (never used before)
- Pickup at Address X (400 miles from all historical addresses)

**GraphSAGE sees:**
- Layer 1: Account sees new transaction with Device B
- Layer 2: Account sees Device B is new (never used before)
- Layer 3: Account sees Address X is far from all historical addresses

**Result**: Embedding captures "behavioral discontinuity" → High fraud score

## Example 3: Velocity-Based BOPIS Fraud

### Scenario

Fraudster places multiple BOPIS orders rapidly:
- 5 orders in 2 hours
- All to different pickup locations
- All high-value electronics
- All using different payment methods

### Graph Structure

```
Account F ──placed──> TX1 ──picked_up_at──> Store A (Miami)
Account F ──placed──> TX2 ──picked_up_at──> Store B (Orlando)
Account F ──placed──> TX3 ──picked_up_at──> Store C (Tampa)
Account F ──placed──> TX4 ──picked_up_at──> Store D (Jacksonville)
Account F ──placed──> TX5 ──picked_up_at──> Store E (Gainesville)
```

### GraphSAGE Detection

The graph structure reveals:
- High transaction velocity (5 in 2 hours)
- Geographic spread (impossible travel)
- All BOPIS (no shipping delay)
- All high-value (maximizing theft)

**3-hop neighborhood reveals**: "This account is attempting rapid-fire fraud across multiple locations"

## Why GraphSAGE vs. Other GNNs?

### 1. Inductive Learning

**Traditional GCN**: Must see all nodes during training (transductive)
- Cannot handle new accounts without retraining

**GraphSAGE**: Learns a function, not node-specific embeddings (inductive)
- Can embed new accounts immediately
- No retraining needed

### 2. Scalability

**Full GCN**: O(N²) memory for adjacency matrix
- For 1 million accounts: 1 trillion entries (impossible)

**GraphSAGE**: O(N×k) memory (k = sample size, typically 5-10)
- For 1 million accounts: 10 million entries (feasible)

### 3. Robustness to Temporal Drift

GraphSAGE demonstrates **substantially greater robustness to temporal data drift** compared to GCN and GAT because it samples neighbors rather than using fixed adjacency, adapting as the graph evolves.

**Capital One's ATLAS system** achieved 6.38% AUC improvement using inductive GraphSAGE variants.

## Production Implementation

### Graph Construction

```python
from torch_geometric.data import HeteroData

def build_bopis_fraud_graph(transactions, accounts, devices, addresses):
    """Build heterogeneous graph for BOPIS/BORIS fraud detection."""
    data = HeteroData()
    
    # Node features
    data['account'].x = account_features  # [account_age, total_orders, return_ratio, ...]
    data['device'].x = device_features    # [device_age, num_accounts, fraud_rate, ...]
    data['address'].x = address_features  # [is_commercial, num_accounts, pickup_count, ...]
    data['transaction'].x = transaction_features  # [amount, is_bopis, hours_to_pickup, ...]
    
    # Edge types
    data['account', 'placed', 'transaction'].edge_index = account_tx_edges
    data['transaction', 'picked_up_at', 'address'].edge_index = tx_address_edges
    data['account', 'used', 'device'].edge_index = account_device_edges
    
    return data
```

### Training

```python
def train_graphsage(model, graph_data, labels, epochs=100):
    optimizer = torch.optim.Adam(model.parameters(), lr=0.001)
    criterion = torch.nn.BCEWithLogitsLoss()
    
    for epoch in range(epochs):
        model.train()
        optimizer.zero_grad()
        
        fraud_scores, embeddings = model(
            graph_data.x_dict, 
            graph_data.edge_index_dict
        )
        
        loss = criterion(fraud_scores.squeeze(), labels)
        loss.backward()
        optimizer.step()
```

### Inference for New Transactions

```python
def score_new_bopis_order(account_id, transaction_id, graph_data):
    """Score a new BOPIS order using GraphSAGE."""
    
    # Add new transaction node to graph
    graph_data.add_transaction(transaction_id, features)
    
    # Update edges
    graph_data.add_edge(account_id, 'placed', transaction_id)
    graph_data.add_edge(transaction_id, 'picked_up_at', address_id)
    
    # Get account embedding (GraphSAGE samples neighbors on-the-fly)
    model.eval()
    with torch.no_grad():
        fraud_scores, embeddings = model(
            graph_data.x_dict,
            graph_data.edge_index_dict
        )
        
        account_score = fraud_scores[account_id].item()
    
    return account_score  # 0.0 (legitimate) to 1.0 (fraud)
```

## GraphSAGE Key Takeaways

1. **GraphSAGE is inductive**: Works on new nodes without retraining
2. **Sampling enables scalability**: Handles millions of nodes
3. **Multi-hop aggregation**: Captures ring structures 2-3 hops away
4. **Heterogeneous graphs**: Handles multiple node/edge types
5. **Production-ready**: Used by Capital One, Stripe, and others

GraphSAGE turns the graph structure of fraud rings into detectable signals that per-transaction models miss.

---

# SHAP for BOPIS/BORIS Fraud Detection

## Problem Statement

When a fraud detection model scores a transaction as 0.87 (high risk) and declines it, stakeholders need to understand **why**. This need is both operational (analysts investigating false positives) and regulatory (GDPR Article 22 requires explanations for automated decisions).

**SHAP solves this**: It explains model predictions by attributing each feature's contribution to the output, providing human-readable explanations that satisfy both operational and regulatory requirements.

## What is SHAP?

**SHAP** (SHapley Additive exPlanations) explains model predictions by attributing each feature's contribution to the output. It's based on **Shapley values** from cooperative game theory, which provide a mathematically principled way to fairly distribute the "payoff" (prediction) among "players" (features).

### Key Properties

1. **Additivity**: SHAP values sum to the difference between prediction and baseline
2. **Symmetry**: Features with identical contributions get equal SHAP values
3. **Dummy**: Features that don't affect the prediction get zero SHAP value
4. **Efficiency**: All SHAP values sum to the total prediction

## The Shapley Value Foundation

Shapley values come from game theory: how to fairly distribute the payoff among players in a coalition.

In fraud detection:
- **Players** = features (e.g., `bopis_count_7d`, `pickup_distance`, `device_age`)
- **Payoff** = the model's prediction
- **Fair distribution** = each feature's contribution to the prediction

### Mathematical Definition

For feature i, the Shapley value is:

```
φᵢ = Σ [|S|!(n-|S|-1)!/n!] × [f(S ∪ {i}) - f(S)]
```

Where:
- S = subset of features (coalition)
- n = total number of features
- f(S) = model prediction using only features in S
- f(S ∪ {i}) = prediction with feature i added

**Intuition**: Average marginal contribution across all possible feature coalitions.

## How SHAP Works

### Step 1: Baseline (Expected Value)

```python
# Average prediction across all transactions
baseline = model.predict(X_train).mean()  # e.g., 0.15
```

The baseline represents the "average" transaction risk before considering specific features.

### Step 2: Feature Contribution Calculation

For each feature, SHAP computes its marginal contribution by trying all possible coalitions:

```python
# Simplified example for bopis_count_7d
# Try all possible coalitions without this feature
coalitions_without = [
    {},  # No features
    {'pickup_distance_miles'},  # Just distance
    {'device_age_days'},  # Just device age
    {'pickup_distance_miles', 'device_age_days'},  # Distance + device
    # ... all 2^(n-1) combinations
]

# For each coalition, measure the change when adding bopis_count_7d
contributions = []
for coalition in coalitions_without:
    pred_without = model.predict(coalition)  # e.g., 0.45
    pred_with = model.predict(coalition + {'bopis_count_7d': 5})  # e.g., 0.78
    contribution = pred_with - pred_without  # 0.33
    contributions.append(contribution)

# Weighted average = Shapley value
shap_value_bopis = weighted_average(contributions)  # e.g., +0.142
```

### Step 3: Additivity Property

SHAP values sum to the difference between prediction and baseline:

```python
prediction = baseline + sum(all_shap_values)
0.87 = 0.15 + 0.142 + 0.098 + 0.087 + 0.076 + 0.054 + ...
```

## SHAP Explanation Workflow

![SHAP Workflow](./diagrams/shap-workflow.mmd)

The complete workflow:

1. **Transaction Input**: Features extracted from BOPIS/BORIS order
2. **Feature Extraction**: Retrieve features from feature store
3. **Model Prediction**: Get fraud score from model
4. **Explainer Selection**: Choose appropriate explainer (TreeExplainer, KernelExplainer, etc.)
5. **SHAP Calculation**: Compute Shapley values for all features
6. **Explanation Generation**: Format as human-readable explanation
7. **Output**: Feature contributions for analyst review or customer communication

## SHAP Value Calculation Process

![SHAP Calculation](./diagrams/shap-calculation.mmd)

The sequence diagram shows:

1. **Coalition Sampling**: Try different combinations of features
2. **Marginal Contribution**: Measure change when adding each feature
3. **Weighted Averaging**: Compute Shapley value using coalition weights
4. **Final SHAP Values**: All feature contributions

## SHAP Architecture

![SHAP Architecture](./diagrams/shap-architecture.mmd)

The architecture includes:

- **Fraud Model**: XGBoost/LightGBM model for fraud detection
- **SHAP Explainer**: TreeExplainer (for trees) or KernelExplainer (model-agnostic)
- **Feature Store**: Pre-computed features for fast lookup
- **Explanation Generator**: Formats SHAP values as human-readable text
- **Regulatory Compliance Layer**: GDPR-compliant explanation formatting

## Real-World Example: Suspicious BOPIS Order

### Scenario

Transaction details:
- Account: New (7 days old)
- BOPIS orders in 7 days: 5
- Pickup distance: 287 miles from billing address
- Device age: 2 days
- Return ratio: 62% (mostly gift cards)
- Amount deviation: 3.2σ above account average

Model score: **0.87** → DECLINE

### SHAP Explanation

![BOPIS Example](./diagrams/shap-bopis-example.mmd)

```python
import shap
import pandas as pd

# Transaction features
transaction = pd.DataFrame({
    'bopis_count_7d': [5],
    'pickup_distance_miles': [287],
    'device_age_days': [2],
    'return_ratio_30d': [0.62],
    'avg_amount_deviation': [3.2],
    'account_age_days': [7],
    'gift_card_return_ratio': [0.85],
    'velocity_7d': [8.5]
})

# Get SHAP values
explainer = shap.TreeExplainer(fraud_model)
shap_values = explainer.shap_values(transaction)

# Format explanation
feature_names = transaction.columns.tolist()
contributions = list(zip(feature_names, shap_values[0]))
contributions.sort(key=lambda x: abs(x[1]), reverse=True)

print("Decision: DECLINE (score: 0.87)")
print("Contributing factors:")
for feature, value in contributions:
    direction = "increased" if value > 0 else "decreased"
    print(f"• {feature} {direction} risk by {abs(value):.3f}")
```

**Output:**
```
Decision: DECLINE (score: 0.87)
Contributing factors:
• bopis_count_7d = 5 increased risk by 0.142
• avg_amount_deviation = 3.2σ increased risk by 0.098
• device_age_days = 2 increased risk by 0.087
• pickup_distance_miles = 287 increased risk by 0.076
• return_ratio_30d = 0.62 increased risk by 0.054
• gift_card_return_ratio = 0.85 increased risk by 0.041
• velocity_7d = 8.5 increased risk by 0.032
• account_age_days = 7 decreased risk by -0.015
```

### Interpretation

1. **`bopis_count_7d = 5`** (+0.142): High velocity of BOPIS orders in short time
2. **`avg_amount_deviation = 3.2σ`** (+0.098): Unusually high order values
3. **`device_age_days = 2`** (+0.087): New device (suspicious)
4. **`pickup_distance_miles = 287`** (+0.076): Far from billing address
5. **`return_ratio_30d = 0.62`** (+0.054): High return rate (potential cash-out)

## Real-World Example: Gift Card Return Ring (BORIS)

### Scenario

Transaction:
- Account: 30 days old
- Total orders: 12
- Returns: 10 (83% return rate)
- Gift card returns: 9 (90% of returns)
- Average time to return: 2.3 days
- All returns at different stores

Model score: **0.82** → FLAG FOR REVIEW

### SHAP Explanation

```python
# BORIS-specific transaction
boris_transaction = pd.DataFrame({
    'return_ratio_30d': [0.83],
    'gift_card_return_ratio': [0.90],
    'avg_days_to_return': [2.3],
    'unique_return_stores': [9],
    'return_to_order_ratio': [0.83],
    'account_age_days': [30],
    'total_orders': [12],
    'avg_order_value': [250.0]
})

shap_values = explainer.shap_values(boris_transaction)

print("Decision: FLAG FOR REVIEW (score: 0.82)")
print("Contributing factors:")
for feature, value in sorted(zip(feature_names, shap_values[0]), 
                            key=lambda x: abs(x[1]), reverse=True):
    direction = "increased" if value > 0 else "decreased"
    print(f"• {feature} {direction} risk by {abs(value):.3f}")
```

**Output:**
```
Decision: FLAG FOR REVIEW (score: 0.82)
Contributing factors:
• gift_card_return_ratio = 0.90 increased risk by 0.156
• return_ratio_30d = 0.83 increased risk by 0.134
• avg_days_to_return = 2.3 increased risk by 0.089
• unique_return_stores = 9 increased risk by 0.067
• return_to_order_ratio = 0.83 increased risk by 0.054
• account_age_days = 30 decreased risk by -0.023
• total_orders = 12 decreased risk by -0.015
```

### Analyst Action

The explanation reveals:
- **90% of returns are gift cards** (cash-out pattern)
- **83% return rate** (systematic abuse)
- **Returns at 9 different stores** (avoiding detection)
- **Fast returns** (2.3 days average)

**Action**: Block account and investigate connected accounts.

## SHAP Waterfall Visualization

![SHAP Waterfall](./diagrams/shap-waterfall.mmd)

The waterfall shows how each feature moves the prediction from baseline to final score:

- **Baseline**: 0.15 (average transaction risk)
- **Feature contributions**: Each feature adds or subtracts from baseline
- **Final prediction**: 0.87 (sum of baseline + all contributions)

## SHAP Explainers

### TreeExplainer (Recommended for Tree Models)

Fast and exact for XGBoost, LightGBM, and other tree-based models:

```python
import shap

explainer = shap.TreeExplainer(model)
shap_values = explainer.shap_values(transaction_features)
```

**Advantages:**
- Fast (optimized for trees)
- Exact Shapley values
- Handles feature interactions

### KernelExplainer (Model-Agnostic)

Works with any model, but slower:

```python
explainer = shap.KernelExplainer(
    model.predict_proba,  # Model function
    X_train.sample(100)   # Background dataset
)

shap_values = explainer.shap_values(transaction_features)
```

**Advantages:**
- Works with any model
- No model-specific optimizations needed

**Disadvantages:**
- Slower (uses sampling)
- Approximate (not exact)

### LinearExplainer (For Linear Models)

Fast for linear/logistic regression:

```python
from sklearn.linear_model import LogisticRegression

model = LogisticRegression()
model.fit(X_train, y_train)

explainer = shap.LinearExplainer(model, X_train)
shap_values = explainer.shap_values(transaction_features)
```

## Regulatory Compliance: GDPR & EU AI Act

### GDPR Article 22

The document states: "GDPR Article 22 establishes the right to explanation for automated decisions."

When a transaction is declined, customers have the right to know why.

### SHAP for Compliance

```python
def generate_gdpr_explanation(explanation: Dict) -> str:
    """Generate GDPR-compliant explanation."""
    return f"""
    Your transaction was declined based on the following factors:
    
    1. {explanation['top_contributors'][0]['feature']}: 
       This factor contributed {abs(explanation['top_contributors'][0]['shap_value']):.1%} 
       to the decision.
    
    2. {explanation['top_contributors'][1]['feature']}: 
       This factor contributed {abs(explanation['top_contributors'][1]['shap_value']):.1%} 
       to the decision.
    
    You have the right to contest this decision and request human review.
    """
```

### EU AI Act Requirements

The document notes: "Fraud detection systems affecting creditworthiness likely qualify as high-risk AI."

Requirements:
- Explainability built-in
- Human oversight
- Accuracy and robustness standards

SHAP provides the explainability component.

## Production Implementation

### Complete SHAP Integration

```python
import shap
import numpy as np
import pandas as pd
from typing import Dict, List, Tuple

class FraudSHAPExplainer:
    """SHAP explainer for BOPIS/BORIS fraud detection."""
    
    def __init__(self, model, feature_names: List[str], background_data: pd.DataFrame):
        """
        Initialize SHAP explainer.
        
        Args:
            model: Trained fraud detection model (XGBoost, LightGBM, etc.)
            feature_names: List of feature names
            background_data: Sample of training data for baseline
        """
        self.model = model
        self.feature_names = feature_names
        self.background_data = background_data
        
        # Choose explainer based on model type
        if hasattr(model, 'get_booster'):  # XGBoost
            self.explainer = shap.TreeExplainer(model)
        elif hasattr(model, 'booster_'):  # LightGBM
            self.explainer = shap.TreeExplainer(model)
        else:
            # Fallback to kernel explainer
            self.explainer = shap.KernelExplainer(
                model.predict_proba,
                background_data.sample(min(100, len(background_data)))
            )
    
    def explain_transaction(self, transaction: pd.DataFrame) -> Dict:
        """
        Explain a single transaction.
        
        Returns:
            Dictionary with explanation details
        """
        # Get SHAP values
        shap_values = self.explainer.shap_values(transaction)
        
        # Handle binary classification (get positive class)
        if isinstance(shap_values, list):
            shap_values = shap_values[1]  # Fraud class
        
        # Get prediction
        prediction = self.model.predict_proba(transaction)[0][1]
        
        # Get baseline (expected value)
        baseline = self.explainer.expected_value
        if isinstance(baseline, np.ndarray):
            baseline = baseline[1]  # Fraud class
        
        # Calculate contributions
        contributions = []
        for i, feature_name in enumerate(self.feature_names):
            shap_value = shap_values[0][i]
            feature_value = transaction.iloc[0][feature_name]
            
            contributions.append({
                'feature': feature_name,
                'value': feature_value,
                'shap_value': float(shap_value),
                'contribution_pct': float(shap_value / (prediction - baseline)) * 100
            })
        
        # Sort by absolute contribution
        contributions.sort(key=lambda x: abs(x['shap_value']), reverse=True)
        
        return {
            'prediction': float(prediction),
            'baseline': float(baseline),
            'decision': 'DECLINE' if prediction > 0.9 else 
                         'REVIEW' if prediction > 0.7 else 'APPROVE',
            'top_contributors': contributions[:5],
            'all_contributions': contributions
        }
    
    def generate_human_readable(self, explanation: Dict) -> str:
        """Generate human-readable explanation for customer service."""
        lines = [
            f"Decision: {explanation['decision']} (score: {explanation['prediction']:.2f})",
            "",
            "Contributing factors:"
        ]
        
        for contrib in explanation['top_contributors']:
            direction = "increased" if contrib['shap_value'] > 0 else "decreased"
            lines.append(
                f"• {contrib['feature']} = {contrib['value']} "
                f"{direction} risk by {abs(contrib['shap_value']):.3f}"
            )
        
        return "\n".join(lines)
```

## Real-World Use Case: False Positive Investigation

### Scenario

Legitimate customer's BOPIS order declined:
- Account: 2 years old, 150 orders
- BOPIS order: Laptop ($1,200)
- Pickup: 50 miles from home (visiting family)
- Model score: 0.92 → DECLINE

### SHAP Analysis

```python
explanation = explainer.explain_transaction(transaction)

# Output:
# Decision: DECLINE (score: 0.92)
# Contributing factors:
# • avg_amount_deviation = 4.5σ increased risk by 0.234
# • pickup_distance_miles = 50 increased risk by 0.156
# • device_age_days = 1 increased risk by 0.098
# • bopis_count_7d = 1 increased risk by 0.045
```

### Analyst Review

The analyst sees:
1. High amount deviation: Customer usually buys $50-100 items, now $1,200
2. New device: Customer using a new phone
3. Distance: 50 miles from home

However:
- Account has 2 years of history
- 150 previous orders, all legitimate
- This is first BOPIS order (usually ships to home)

**Decision**: Override decline, approve order. Add rule: "If account age > 1 year and order count > 100, reduce weight of amount deviation feature."

## SHAP Key Takeaways

1. **SHAP provides feature-level contributions**: Each feature's impact on the prediction
2. **Regulatory compliance**: GDPR and EU AI Act require explainability
3. **Production-ready**: Fast with TreeExplainer for tree models
4. **False positive reduction**: Helps analysts understand and improve decisions
5. **Model debugging**: Identifies problematic features and interactions

SHAP turns black-box fraud models into explainable systems that meet regulatory requirements and enable analyst trust and model improvement.

---

# GraphSAGE + SHAP Integration

## Overview

GraphSAGE and SHAP serve complementary roles in BOPIS/BORIS fraud detection:

- **GraphSAGE**: Detects fraud rings and coordinated attacks through graph structure
- **SHAP**: Explains individual transaction decisions for analysts and regulatory compliance

Together, they form a complete fraud detection system that both **detects** and **explains** fraud.

## How They Work Together

### Complementary Strengths

| Aspect | GraphSAGE | SHAP |
|--------|-----------|------|
| **Purpose** | Ring detection, network analysis | Transaction-level explanations |
| **Scope** | Multi-entity relationships | Single transaction features |
| **Output** | Account/ring risk scores | Feature contribution breakdown |
| **Use Case** | "Is this account part of a fraud ring?" | "Why was this transaction declined?" |
| **Timing** | Post-fulfillment (near-time) | Real-time (pre-authorization) |

### Integration Architecture

![Combined Pipeline](./diagrams/combined-pipeline.mmd)

The integrated system operates in two layers:

1. **Layer 1: Real-Time Transaction Scoring** (SHAP)
   - Decision window: <100ms
   - Question: Should we approve this order?
   - Uses: Transaction features, account history
   - Output: Fraud score + SHAP explanation

2. **Layer 2: Post-Fulfillment Ring Detection** (GraphSAGE)
   - Decision window: Hours to days
   - Question: Is this account part of a fraud ring?
   - Uses: Graph structure, shared infrastructure
   - Output: Ring risk score + connected accounts

## Real-World Integration Example

### Scenario: Mule Network with High-Value BOPIS Orders

A fraud ring operates:
1. Multiple accounts (A, B, C) share Device X
2. All place BOPIS orders to Address Z
3. All return items for gift cards
4. Account A places a new high-value BOPIS order

### Step 1: Real-Time Transaction Scoring (SHAP)

**Transaction**: Account A places $500 BOPIS order

```python
# SHAP explains the transaction
transaction_features = {
    'bopis_count_7d': 5,
    'pickup_distance_miles': 287,
    'device_age_days': 2,
    'return_ratio_30d': 0.62,
    'avg_amount_deviation': 3.2
}

# Model prediction
fraud_score = 0.87  # High risk

# SHAP explanation
explanation = {
    'prediction': 0.87,
    'top_contributors': [
        {'feature': 'bopis_count_7d', 'shap_value': 0.142},
        {'feature': 'avg_amount_deviation', 'shap_value': 0.098},
        {'feature': 'device_age_days', 'shap_value': 0.087}
    ]
}
```

**Decision**: DECLINE (score > 0.9 threshold) or FLAG FOR REVIEW (0.7-0.9)

**SHAP provides**: "Why was this declined? High BOPIS velocity, unusual amount, new device."

### Step 2: Post-Fulfillment Ring Detection (GraphSAGE)

**Graph Analysis**: After the transaction, GraphSAGE analyzes the graph structure:

```python
# Graph structure reveals
graph_analysis = {
    'account_a': {
        'shared_devices': ['device_x'],  # Shared with Account B
        'shared_addresses': ['address_z'],  # Shared with Accounts B, C
        'connected_accounts': ['account_b', 'account_c'],
        'ring_score': 0.89  # High ring risk
    }
}
```

**GraphSAGE provides**: "Account A is part of a fraud ring with Accounts B and C, sharing Device X and Address Z."

### Step 3: Combined Action

**Analyst sees**:
1. **SHAP explanation**: Why this transaction was flagged (high velocity, unusual amount)
2. **GraphSAGE ring detection**: Account A is part of a coordinated fraud ring

**Action**: 
- Block Account A, B, C (ring members)
- Investigate Address Z (mule location)
- Flag Device X (shared infrastructure)
- Review all transactions at Address Z

## Production Architecture

### Data Flow

```
Transaction Event (BOPIS Order)
    ↓
[Layer 1: Real-Time]
    ├─→ Feature Store (Redis)
    ├─→ Fraud Model (XGBoost)
    ├─→ SHAP Explainer
    └─→ Decision Engine
        ├─→ Auto-Approve (< 0.4)
        ├─→ Auto-Decline (> 0.9)
        └─→ Flag for Review (0.4-0.9)
            └─→ SHAP Explanation → Analyst Queue
    ↓
[Layer 2: Post-Fulfillment]
    ├─→ Graph Builder
    ├─→ GraphSAGE Model
    └─→ Ring Detection
        └─→ Connected Accounts → Analyst Queue
```

### Component Integration

1. **Feature Store**: Shared by both systems
   - Real-time features for SHAP
   - Historical features for GraphSAGE

2. **Model Serving**: Separate but coordinated
   - SHAP: Real-time (<100ms)
   - GraphSAGE: Near-time (hours to days)

3. **Analyst Dashboard**: Unified view
   - SHAP explanations for transactions
   - GraphSAGE ring visualizations
   - Combined risk scores

## Use Case 1: Account Takeover Detection

### Scenario

Legitimate account (2 years old, 150 orders) suddenly:
- Uses new device
- Places BOPIS order 400 miles from home
- High-value purchase ($1,200 laptop)

### SHAP Analysis (Real-Time)

```python
# Transaction-level explanation
shap_explanation = {
    'prediction': 0.92,
    'contributors': [
        {'feature': 'device_age_days', 'shap_value': 0.234},  # New device
        {'feature': 'pickup_distance_miles', 'shap_value': 0.156},  # Far from home
        {'feature': 'avg_amount_deviation', 'shap_value': 0.098}  # Unusual amount
    ]
}
```

**SHAP says**: "Declined because new device, far pickup location, unusual amount."

### GraphSAGE Analysis (Post-Fulfillment)

```python
# Graph structure analysis
graph_analysis = {
    'account': {
        'device_history': ['device_a'],  # Always used Device A
        'pickup_history': ['address_home'],  # Always picked up near home
        'behavioral_discontinuity': 0.95  # High discontinuity score
    }
}
```

**GraphSAGE says**: "Account shows behavioral discontinuity - always used Device A and picked up near home, now using Device B and picking up 400 miles away."

### Combined Decision

**Analyst sees**:
- SHAP: Transaction-level red flags (new device, distance, amount)
- GraphSAGE: Account-level behavioral discontinuity

**Action**: 
- Decline transaction (SHAP score 0.92)
- Flag account for investigation (GraphSAGE discontinuity)
- Contact account holder (potential account takeover)

## Use Case 2: Gift Card Return Ring

### Scenario

Multiple accounts return items for gift cards:
- Account A: 10 returns, 90% gift cards
- Account B: 8 returns, 85% gift cards
- Account C: 12 returns, 88% gift cards
- All return at different stores
- All share Address Z (pickup location)

### SHAP Analysis (Per Transaction)

Each return transaction gets SHAP explanation:

```python
# Return transaction explanation
shap_explanation = {
    'prediction': 0.82,
    'contributors': [
        {'feature': 'gift_card_return_ratio', 'shap_value': 0.156},
        {'feature': 'return_ratio_30d', 'shap_value': 0.134},
        {'feature': 'avg_days_to_return', 'shap_value': 0.089}
    ]
}
```

**SHAP says**: "High gift card return ratio, high return rate, fast returns."

### GraphSAGE Analysis (Ring Detection)

```python
# Graph structure reveals ring
graph_analysis = {
    'address_z': {
        'connected_accounts': ['account_a', 'account_b', 'account_c'],
        'total_returns': 30,
        'gift_card_returns': 27,
        'ring_score': 0.91
    }
}
```

**GraphSAGE says**: "Address Z is a mule location - 3 accounts, 30 returns, 27 gift cards."

### Combined Action

**Analyst sees**:
- SHAP: Individual return transactions flagged (gift card pattern)
- GraphSAGE: Ring structure detected (shared address, coordinated returns)

**Action**:
- Block all three accounts (ring members)
- Flag Address Z (mule location)
- Investigate gift card marketplace sales
- Report to BSA/AML (suspicious activity)

## Implementation Pattern

### Code Structure

```python
class IntegratedFraudDetection:
    """Combines GraphSAGE and SHAP for complete fraud detection."""
    
    def __init__(self, transaction_model, graph_model, shap_explainer):
        self.transaction_model = transaction_model  # XGBoost for SHAP
        self.graph_model = graph_model  # GraphSAGE
        self.shap_explainer = shap_explainer
    
    def score_transaction(self, transaction_features):
        """Layer 1: Real-time transaction scoring with SHAP."""
        # Model prediction
        fraud_score = self.transaction_model.predict_proba(transaction_features)[0][1]
        
        # SHAP explanation
        shap_values = self.shap_explainer.shap_values(transaction_features)
        explanation = self._format_shap_explanation(shap_values, transaction_features)
        
        return {
            'fraud_score': fraud_score,
            'decision': self._make_decision(fraud_score),
            'shap_explanation': explanation
        }
    
    def detect_rings(self, graph_data, account_id):
        """Layer 2: Post-fulfillment ring detection with GraphSAGE."""
        # GraphSAGE embedding
        fraud_scores, embeddings = self.graph_model(
            graph_data.x_dict,
            graph_data.edge_index_dict
        )
        
        # Ring analysis
        ring_info = self._analyze_ring_structure(graph_data, account_id)
        
        return {
            'ring_score': fraud_scores[account_id].item(),
            'connected_accounts': ring_info['connected_accounts'],
            'shared_infrastructure': ring_info['shared_infrastructure']
        }
    
    def combined_analysis(self, transaction_features, account_id, graph_data):
        """Combined analysis: transaction + ring detection."""
        # Real-time transaction analysis
        transaction_result = self.score_transaction(transaction_features)
        
        # Post-fulfillment ring detection
        ring_result = self.detect_rings(graph_data, account_id)
        
        # Combined risk score
        combined_score = self._combine_scores(
            transaction_result['fraud_score'],
            ring_result['ring_score']
        )
        
        return {
            'transaction_analysis': transaction_result,
            'ring_analysis': ring_result,
            'combined_score': combined_score,
            'recommended_action': self._recommend_action(combined_score, ring_result)
        }
```

## Performance Considerations

### Latency Requirements

- **SHAP (Real-Time)**: <100ms for transaction scoring
  - Use TreeExplainer (fast, exact)
  - Pre-compute feature store lookups
  - Cache SHAP explanations for similar transactions

- **GraphSAGE (Near-Time)**: Hours to days acceptable
  - Batch processing for graph updates
  - Incremental graph construction
  - Periodic ring detection runs

### Scalability

- **SHAP**: Scales linearly with transaction volume
  - TreeExplainer: O(depth × features) per transaction
  - Parallel processing for batch explanations

- **GraphSAGE**: Scales with graph size
  - Neighbor sampling: O(N × k) instead of O(N²)
  - Distributed graph processing for large graphs
  - Incremental updates for new nodes

## Integration Key Takeaways

1. **Complementary Systems**: GraphSAGE and SHAP solve different problems
2. **Two-Layer Architecture**: Real-time (SHAP) + Near-time (GraphSAGE)
3. **Unified Analyst View**: Combined explanations and ring visualizations
4. **Production-Ready**: Used together in production fraud detection systems

Together, GraphSAGE and SHAP provide both **detection** (ring patterns) and **explanation** (transaction-level reasoning) for comprehensive fraud prevention.

---

# Diagram Index

## GraphSAGE Diagrams

| Diagram | Type | Description | File |
|---------|------|-------------|------|
| Architecture | Component | System components and relationships | [graphsage-architecture.mmd](./diagrams/graphsage-architecture.mmd) |
| Message Passing | Sequence | Feature propagation through layers | [graphsage-message-passing.mmd](./diagrams/graphsage-message-passing.mmd) |
| Algorithm Workflow | Activity | Step-by-step algorithm process | [graphsage-workflow.mmd](./diagrams/graphsage-workflow.mmd) |
| Mule Network Example | Component | Real-world fraud ring detection | [graphsage-mule-example.mmd](./diagrams/graphsage-mule-example.mmd) |
| Class Structure | Class | Code structure and relationships | [graphsage-class-diagram.mmd](./diagrams/graphsage-class-diagram.mmd) |

## SHAP Diagrams

| Diagram | Type | Description | File |
|---------|------|-------------|------|
| Explanation Workflow | Activity | End-to-end explanation process | [shap-workflow.mmd](./diagrams/shap-workflow.mmd) |
| Value Calculation | Sequence | Coalition sampling and Shapley value computation | [shap-calculation.mmd](./diagrams/shap-calculation.mmd) |
| Architecture | Component | System integration and components | [shap-architecture.mmd](./diagrams/shap-architecture.mmd) |
| BOPIS Example | Activity | Real transaction explanation | [shap-bopis-example.mmd](./diagrams/shap-bopis-example.mmd) |
| Waterfall Visualization | Component | Feature contribution flow | [shap-waterfall.mmd](./diagrams/shap-waterfall.mmd) |

## Integration Diagrams

| Diagram | Type | Description | File |
|---------|------|-------------|------|
| Combined Pipeline | Component | Integrated fraud detection architecture | [combined-pipeline.mmd](./diagrams/combined-pipeline.mmd) |

---

# Quick Reference

## When to Use GraphSAGE

- **Ring Detection**: Multiple accounts sharing devices, addresses, or payment methods
- **Mule Networks**: Identifying reshipping operations and coordinated fraud
- **Account Takeover**: Detecting behavioral discontinuity through graph structure
- **Velocity Fraud**: Rapid-fire orders across multiple locations

**Key Advantage**: Sees connections between entities that per-transaction models miss.

## When to Use SHAP

- **Regulatory Compliance**: GDPR Article 22 requires explanations for automated decisions
- **False Positive Investigation**: Understanding why legitimate transactions were flagged
- **Model Debugging**: Identifying problematic features and interactions
- **Customer Communication**: Providing human-readable explanations for declined transactions

**Key Advantage**: Turns black-box models into explainable systems.

## Diagram Standards

All diagrams follow UML standards from [UML Deep Dive](../../../lesson-19/ai-architecture/UML_DEEP_DIVE.md):

- **Activity Diagrams**: Workflows and processes
- **Sequence Diagrams**: Message passing and interactions
- **Component Diagrams**: Architecture and system organization
- **Class Diagrams**: Data structures and relationships

All diagrams use Mermaid syntax for GitHub rendering and are designed to be standalone understandable.

## Real-World Context

All examples in this guide use actual BOPIS/BORIS fraud scenarios:

- **Mule Networks**: Gift card return rings using shared addresses
- **Account Takeover**: Compromised accounts with behavioral discontinuity
- **Velocity Fraud**: Rapid-fire BOPIS orders across multiple stores
- **Gift Card Abuse**: Systematic returns for store credit

These scenarios are drawn from the [BOPIS/BORIS First Principles Companion](../bopis-boris-first-principles-companion.md).

## Related Documentation

- [BOPIS/BORIS First Principles Companion](../bopis-boris-first-principles-companion.md) - Core fraud detection principles
- [Address Fraud Guide](../address-fraud-first-principles-companion.md) - Address-based fraud patterns
- [Stolen Card Fraud Guide](../stolen_card_fraud_detection_first_principles_guide.md) - Card fraud detection
- [ML Fraud Guide](../ml-fraud-first-principles-guide.md) - General ML fraud detection

---

*This guide complements the first principles approach by providing visual explanations of key technologies used in production fraud detection systems.*
