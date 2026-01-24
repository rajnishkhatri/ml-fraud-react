# GraphSAGE for BOPIS/BORIS Fraud Detection

> **Part 1 of 3** | [SHAP Explainability →](02_shap_explainability.md) | [Integration Guide →](03_graphsage_shap_integration.md)

---

## TL;DR (5 Sentences)

1. **GraphSAGE detects fraud rings** by learning from graph connections—shared devices, addresses, and payment methods that link fraudulent accounts.
2. Unlike per-transaction models, GraphSAGE sees **multi-hop relationships**: Account A shares Device X with Account B, which shares Address Z with Account C.
3. It's **inductive** (works on new accounts without retraining) and **scalable** (samples neighbors instead of using full adjacency matrix).
4. **Capital One's ATLAS system** achieved 6.38% AUC improvement using GraphSAGE variants for fraud detection.
5. Use GraphSAGE for **post-fulfillment ring detection** (hours-to-days latency), not real-time transaction scoring.

---

## Learning Paths

### 🚀 Quick Start (15 minutes)
1. Read [The Problem: Why Graphs?](#the-problem-why-graphs)
2. Study [Real-World Example: Mule Network](#real-world-example-mule-network-detection)
3. Review [Key Takeaways](#key-takeaways)

### 📚 Deep Dive (45 minutes)
1. Complete Quick Start sections
2. Study [How GraphSAGE Works](#how-graphsage-works) (algorithm details)
3. Review [Production Implementation](#production-implementation)
4. Complete [Practice Exercises](#practice-exercises)
5. Study [Common Mistakes](#common-mistakes-to-avoid) and [Failure Cases](#failure-case-studies)

### 🔬 Hands-On (60+ minutes)
1. Complete Deep Dive path
2. Work through [04_hands_on_graphsage_shap.ipynb](04_hands_on_graphsage_shap.ipynb)
3. Implement exercises with real code

---

## The Problem: Why Graphs?

### Traditional Models See Transactions in Isolation

Traditional fraud models analyze individual orders:
- Amount: $500
- Device: iPhone 14
- Location: Miami, FL
- Time: 2:30 PM

**But fraud rings operate through connections:**

```
Account A ──uses──> Device X <──uses── Account B
    │                                      │
    └──picks_up_at──> Address Z <──picks_up_at──┘
```

These connections are **invisible** to per-transaction models. They see Account A's transaction, but not that Account A shares a device with Account B, and both pick up at the same address.

### GraphSAGE Makes Connections Visible

GraphSAGE learns from the **graph structure**:
- Layer 1: Account A sees its immediate neighbors (Device X, Transaction 1, Address Z)
- Layer 2: Account A sees 2-hop neighbors (Account B through Device X)
- Layer 3: Account A sees 3-hop neighbors (Account C through Address Z)

**Result**: The embedding encodes "this account is part of a fraud ring."

---

## Real-World Example: Mule Network Detection

> 💡 **Start here**: Understand the problem before the algorithm.

### Scenario: Gift Card Return Ring

A fraud ring operates as follows:
1. Uses **stolen credit cards** to place BOPIS orders
2. Picks up items at stores
3. Returns items for **gift cards** (BORIS)
4. Sells gift cards on secondary markets

### The Graph Structure

```
Fraud Ring Structure:
┌─────────────────────────────────────────────────────────────────┐
│  Account A (Fraudster)     Account B (Fraudster)                │
│  age=30, orders=5          age=25, orders=4                     │
│  return_ratio=0.8          return_ratio=0.75                    │
│         │                         │                             │
│         └────────┬────────────────┘                             │
│                  │                                              │
│                  ▼                                              │
│            Device X (Shared)                                    │
│            accounts=2, fraud_rate=0.75                          │
└─────────────────────────────────────────────────────────────────┘
                  │
                  │ All three accounts pick up at:
                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Address Z (Pickup Location)                  │
│                    commercial=false, accounts=3                 │
│                    pickup_count=15                              │
└─────────────────────────────────────────────────────────────────┘
                  ▲
                  │
┌─────────────────┴───────────────────────────────────────────────┐
│  Account C (Mule)                                               │
│  age=45, orders=12, return_ratio=0.85                           │
│  Uses Device Y (different device, but same address!)            │
└─────────────────────────────────────────────────────────────────┘
```

### How GraphSAGE Detects This Ring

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

**The embedding now encodes: "This account is part of a fraud ring."**

```mermaid
graph TB
    subgraph "Fraud Ring Structure"
        AccountA[Account A<br/>Fraudster<br/>Features: age=30, orders=5, return_ratio=0.8]
        AccountB[Account B<br/>Fraudster<br/>Features: age=25, orders=4, return_ratio=0.75]
        AccountC[Account C<br/>Mule<br/>Features: age=45, orders=12, return_ratio=0.85]
    end

    subgraph "Shared Infrastructure"
        DeviceX[Device X<br/>Shared Device<br/>Features: age=2, accounts=2, fraud_rate=0.75]
        DeviceY[Device Y<br/>Mule Device<br/>Features: age=60, accounts=1, fraud_rate=0.1]
        AddressZ[Address Z<br/>Pickup Location<br/>Features: commercial=false, accounts=3, pickup_count=15]
    end

    subgraph "Transactions"
        TX1[Transaction 1<br/>Account A<br/>Amount: $200, BOPIS]
        TX2[Transaction 2<br/>Account B<br/>Amount: $180, BOPIS]
        TX3[Transaction 3<br/>Account C<br/>Amount: $150, BOPIS]
    end

    AccountA -->|uses| DeviceX
    AccountB -->|uses| DeviceX
    AccountC -->|uses| DeviceY

    AccountA -->|placed| TX1
    AccountB -->|placed| TX2
    AccountC -->|placed| TX3

    TX1 -->|picked_up_at| AddressZ
    TX2 -->|picked_up_at| AddressZ
    TX3 -->|picked_up_at| AddressZ

    subgraph "GraphSAGE Detection"
        direction TB
        Layer1[Layer 1: Account A sees<br/>Device X, TX1, Address Z]
        Layer2[Layer 2: Account A sees<br/>Account B through Device X<br/>TX2 also at Address Z]
        Layer3[Layer 3: Account A sees<br/>Account C through Address Z<br/>Ring pattern detected]
        FraudScore[Fraud Score: 0.87<br/>Ring Detected]
    end

    AccountA -.->|GraphSAGE| Layer1
    Layer1 --> Layer2
    Layer2 --> Layer3
    Layer3 --> FraudScore

    style AccountA fill:#ffcdd2,stroke:#d32f2f,stroke-width:3px,color:#1a1a1a
    style AccountB fill:#ffcdd2,stroke:#d32f2f,stroke-width:3px,color:#1a1a1a
    style AccountC fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
    style DeviceX fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style AddressZ fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style FraudScore fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#1a1a1a
```

---

## What is GraphSAGE?

**GraphSAGE** (Graph Sample and Aggregate) is a graph neural network that learns node embeddings by sampling and aggregating neighbor features.

### Key Properties

| Property | Description | Why It Matters for Fraud |
|----------|-------------|--------------------------|
| **Inductive** | Works on new nodes without retraining | New accounts scored immediately |
| **Scalable** | Samples k neighbors (not full graph) | Handles millions of accounts |
| **Multi-hop** | Captures 2-3 hop patterns | Detects fraud rings |
| **Heterogeneous** | Multiple node/edge types | Accounts, devices, addresses, transactions |

### Architecture Overview

```mermaid
graph TB
    subgraph "Node Types"
        Account[Account Nodes<br/>Features: age, orders, return_ratio]
        Device[Device Nodes<br/>Features: age, accounts, fraud_rate]
        Address[Address Nodes<br/>Features: commercial, accounts, pickup_count]
        Transaction[Transaction Nodes<br/>Features: amount, is_bopis, hours_to_pickup]
    end

    subgraph "Edge Types"
        Account -->|placed| Transaction
        Transaction -->|picked_up_at| Address
        Account -->|used| Device
    end

    subgraph "GraphSAGE Layers"
        direction TB
        Sampling[Neighbor Sampling<br/>Sample k neighbors at each depth]
        Aggregation[Feature Aggregation<br/>Mean/Max/LSTM]
        Combination[Feature Combination<br/>Concat or Add]
        Transformation[Neural Network Transform<br/>Linear + Activation]
    end

    subgraph "Output"
        Embedding[Node Embedding<br/>Encodes features + structure]
        FraudScore[Fraud Score<br/>0.0 to 1.0]
    end

    Account --> Sampling
    Device --> Sampling
    Address --> Sampling
    Transaction --> Sampling

    Sampling --> Aggregation
    Aggregation --> Combination
    Combination --> Transformation

    Transformation --> Embedding
    Embedding --> FraudScore

    style Account fill:#e3f2fd,stroke:#1976d2,stroke-width:2px,color:#1a1a1a
    style Device fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#1a1a1a
    style Address fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#1a1a1a
    style Transaction fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#1a1a1a
    style Sampling fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style Aggregation fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style Embedding fill:#fce4ec,stroke:#c2185b,stroke-width:2px,color:#1a1a1a
    style FraudScore fill:#fce4ec,stroke:#c2185b,stroke-width:2px,color:#1a1a1a
```

---

## How GraphSAGE Works

### Step 1: Neighbor Sampling

Instead of using all neighbors (computationally expensive), GraphSAGE samples a fixed number:

```python
import random
from typing import List, Any

def sample_neighbors(node: str, graph: dict, k: int = 5, depth: int = 2) -> List[List[str]]:
    """Sample k neighbors at each depth level.

    Args:
        node: Starting node ID
        graph: Adjacency dict {node_id: [neighbor_ids]}
        k: Number of neighbors to sample per level
        depth: How many hops to traverse

    Returns:
        List of neighbor lists, one per depth level
    """
    neighbors_by_depth = []
    current_nodes = [node]

    for d in range(depth):
        depth_neighbors = []
        for n in current_nodes:
            node_neighbors = graph.get(n, [])
            sampled = random.sample(
                node_neighbors,
                min(k, len(node_neighbors))
            )
            depth_neighbors.extend(sampled)
        neighbors_by_depth.append(depth_neighbors)
        current_nodes = depth_neighbors

    return neighbors_by_depth

# Example usage
graph = {
    'account_a': ['device_x', 'tx_1', 'address_z'],
    'device_x': ['account_a', 'account_b'],
    'address_z': ['tx_1', 'tx_2', 'tx_3'],
}

neighbors = sample_neighbors('account_a', graph, k=3, depth=2)
print(f"1-hop: {neighbors[0]}")  # ['device_x', 'tx_1', 'address_z']
print(f"2-hop: {neighbors[1]}")  # ['account_b', ...]
```

**Why sampling?** For a node with 1000 neighbors, we don't need all of them. Sampling 5-10 neighbors is sufficient and makes the algorithm scalable to graphs with millions of nodes.

### Step 2: Feature Aggregation

Aggregate features from sampled neighbors using one of several methods:

```python
import torch
from typing import Literal

def aggregate_neighbors(
    neighbor_features: torch.Tensor,
    method: Literal["mean", "max", "sum"] = "mean"
) -> torch.Tensor:
    """Aggregate neighbor features into a single vector.

    Args:
        neighbor_features: Tensor of shape (num_neighbors, feature_dim)
        method: Aggregation method

    Returns:
        Aggregated tensor of shape (feature_dim,)
    """
    if method == "mean":
        return torch.mean(neighbor_features, dim=0)
    elif method == "max":
        return torch.max(neighbor_features, dim=0)[0]
    elif method == "sum":
        return torch.sum(neighbor_features, dim=0)
    else:
        raise ValueError(f"Unknown aggregation method: {method}")

# Example
neighbor_features = torch.tensor([
    [0.5, 0.8, 0.2],  # Device X features
    [0.3, 0.1, 0.9],  # TX1 features
    [0.7, 0.4, 0.6],  # Address Z features
])

aggregated = aggregate_neighbors(neighbor_features, method="mean")
print(f"Aggregated: {aggregated}")  # tensor([0.5000, 0.4333, 0.5667])
```

| Method | Formula | Use Case |
|--------|---------|----------|
| **Mean** | avg(neighbors) | Most common, stable |
| **Max** | max(neighbors) | Captures strongest signal |
| **Sum** | sum(neighbors) | When count matters |

### Step 3: Combine and Transform

Combine the node's own features with aggregated neighbor features:

```python
import torch.nn as nn
import torch.nn.functional as F

class GraphSAGELayer(nn.Module):
    """Single GraphSAGE layer."""

    def __init__(self, in_features: int, out_features: int):
        super().__init__()
        # Linear transformation for combined features
        self.linear = nn.Linear(in_features * 2, out_features)

    def forward(
        self,
        self_features: torch.Tensor,
        aggregated_neighbors: torch.Tensor
    ) -> torch.Tensor:
        """Combine self and neighbor features, then transform.

        Args:
            self_features: Node's own features (batch_size, in_features)
            aggregated_neighbors: Aggregated neighbor features (batch_size, in_features)

        Returns:
            Transformed features (batch_size, out_features)
        """
        # Concatenate self and neighbor features
        combined = torch.cat([self_features, aggregated_neighbors], dim=-1)

        # Transform through linear layer + activation
        transformed = F.relu(self.linear(combined))

        # L2 normalize for stability
        normalized = F.normalize(transformed, p=2, dim=-1)

        return normalized
```

### Step 4: Multi-Layer Propagation

Stack multiple layers to capture k-hop neighborhoods:

```python
class GraphSAGEModel(nn.Module):
    """Full GraphSAGE model with multiple layers."""

    def __init__(
        self,
        in_features: int,
        hidden_features: int,
        out_features: int,
        num_layers: int = 3
    ):
        super().__init__()

        self.layers = nn.ModuleList()

        # First layer
        self.layers.append(GraphSAGELayer(in_features, hidden_features))

        # Hidden layers
        for _ in range(num_layers - 2):
            self.layers.append(GraphSAGELayer(hidden_features, hidden_features))

        # Output layer
        self.layers.append(GraphSAGELayer(hidden_features, out_features))

        # Classifier head
        self.classifier = nn.Linear(out_features, 1)

    def forward(self, node_features: torch.Tensor, neighbor_features_list: list) -> torch.Tensor:
        """Forward pass through all layers.

        Args:
            node_features: Starting node features
            neighbor_features_list: List of aggregated neighbor features per layer

        Returns:
            Fraud probability (0 to 1)
        """
        h = node_features

        for layer, neighbor_features in zip(self.layers, neighbor_features_list):
            h = layer(h, neighbor_features)

        # Final classification
        logits = self.classifier(h)
        probs = torch.sigmoid(logits)

        return probs
```

### Algorithm Workflow Diagram

```mermaid
flowchart TD
    start([Transaction Event]) --> extract[Extract Node Features<br/>Account, Device, Address, Transaction]

    extract --> init[Initialize Node Embeddings<br/>h⁰ = node features]

    init --> layer1[Layer 1 Processing]

    subgraph sgL1 [Layer 1: 1-hop Neighborhood]
        direction TB
        sample1[Sample Neighbors<br/>k=5 random neighbors]
        agg1[Mean Aggregation<br/>Average neighbor features]
        combine1[Combine Features<br/>Concat self + aggregated]
        transform1[Transform<br/>Linear + ReLU + Normalize]
    end

    sample1 --> agg1 --> combine1 --> transform1

    transform1 --> layer2[Layer 2 Processing]

    subgraph sgL2 [Layer 2: 2-hop Neighborhood]
        direction TB
        sample2[Sample Neighbors<br/>k=5 random neighbors]
        agg2[Mean Aggregation]
        combine2[Combine Features]
        transform2[Transform<br/>Linear + ReLU + Normalize]
    end

    sample2 --> agg2 --> combine2 --> transform2

    transform2 --> layer3[Layer 3 Processing]

    subgraph sgL3 [Layer 3: 3-hop Neighborhood]
        direction TB
        sample3[Sample Neighbors<br/>k=5 random neighbors]
        agg3[Mean Aggregation]
        combine3[Combine Features]
        transform3[Transform<br/>Linear + ReLU]
    end

    sample3 --> agg3 --> combine3 --> transform3

    transform3 --> final[Final Node Embedding<br/>h³ encodes structure]

    final --> classifier[Classifier Head<br/>Linear + Sigmoid]

    classifier --> decision{Fraud Score}
    decision -->|>0.9| decline[Auto-Decline]
    decision -->|0.7-0.9| review[Flag for Review]
    decision -->|<0.7| approve[Approve]

    style start fill:#e3f2fd,stroke:#1976d2,stroke-width:2px,color:#1a1a1a
    style sgL1 fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#1a1a1a
    style sgL2 fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#1a1a1a
    style sgL3 fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#1a1a1a
    style final fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style classifier fill:#fce4ec,stroke:#c2185b,stroke-width:2px,color:#1a1a1a
    style decline fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style review fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
    style approve fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
```

---

## Message Passing: How Information Flows

```mermaid
sequenceDiagram
    participant AccountA as Account A
    participant Layer1 as GraphSAGE Layer 1
    participant Neighbors1 as 1-hop Neighbors<br/>(Device X, TX1, Address Z)
    participant Layer2 as GraphSAGE Layer 2
    participant Neighbors2 as 2-hop Neighbors<br/>(Account B, TX2)
    participant Layer3 as GraphSAGE Layer 3
    participant Neighbors3 as 3-hop Neighbors<br/>(Account C, Ring Pattern)
    participant Embedding as Final Embedding

    Note over AccountA,Embedding: GraphSAGE Message Passing Flow

    AccountA->>Layer1: Node features<br/>[age, orders, return_ratio]
    activate Layer1

    par Sample Neighbors
        Layer1->>Neighbors1: Sample k=5 neighbors
        activate Neighbors1
        Neighbors1-->>Layer1: Device X features<br/>TX1 features<br/>Address Z features
        deactivate Neighbors1
    end

    Layer1->>Layer1: Aggregate neighbor features<br/>(Mean aggregation)
    Layer1->>Layer1: Combine self + aggregated
    Layer1->>Layer1: Transform (Linear + ReLU)
    Layer1-->>AccountA: Layer 1 embedding h₁

    AccountA->>Layer2: h₁ (1-hop aware)
    activate Layer2

    par Sample 2-hop Neighbors
        Layer2->>Neighbors2: Sample k=5 neighbors
        activate Neighbors2
        Neighbors2-->>Layer2: Account B features<br/>TX2 features<br/>(through shared Device X)
        deactivate Neighbors2
    end

    Layer2->>Layer2: Aggregate 2-hop features
    Layer2->>Layer2: Combine h₁ + aggregated
    Layer2->>Layer2: Transform
    Layer2-->>AccountA: Layer 2 embedding h₂

    AccountA->>Layer3: h₂ (2-hop aware)
    activate Layer3

    par Sample 3-hop Neighbors
        Layer3->>Neighbors3: Sample k=5 neighbors
        activate Neighbors3
        Neighbors3-->>Layer3: Account C features<br/>Ring pattern detected<br/>(through shared Address Z)
        deactivate Neighbors3
    end

    Layer3->>Layer3: Aggregate 3-hop features
    Layer3->>Layer3: Combine h₂ + aggregated
    Layer3->>Layer3: Transform
    Layer3-->>AccountA: Layer 3 embedding h₃

    AccountA->>Embedding: Final embedding<br/>Encodes: self + 1-hop + 2-hop + 3-hop
    activate Embedding
    Embedding-->>AccountA: Fraud score: 0.87<br/>(Ring pattern detected)
    deactivate Embedding

    deactivate Layer1
    deactivate Layer2
    deactivate Layer3
```

---

## Why GraphSAGE vs. Other GNNs?

### Comparison Table

| Aspect | Traditional GCN | GAT | GraphSAGE |
|--------|-----------------|-----|-----------|
| **Learning Type** | Transductive | Transductive | **Inductive** |
| **New Nodes** | Requires retraining | Requires retraining | **Works immediately** |
| **Memory** | O(N²) | O(N²) | **O(N×k)** |
| **Scalability** | Limited | Limited | **Millions of nodes** |
| **Temporal Drift** | Sensitive | Sensitive | **Robust** |

### 1. Inductive Learning (Critical for Fraud)

**Traditional GCN**: Must see all nodes during training (transductive)
- Cannot handle new accounts without retraining
- New fraudsters get free pass until next training cycle

**GraphSAGE**: Learns a function, not node-specific embeddings (inductive)
- Can embed new accounts immediately
- No retraining needed for new nodes

### 2. Scalability

**Full GCN**: O(N²) memory for adjacency matrix
- For 1 million accounts: 1 trillion entries (impossible)

**GraphSAGE**: O(N×k) memory (k = sample size, typically 5-10)
- For 1 million accounts: 10 million entries (feasible)

### 3. Robustness to Temporal Drift

GraphSAGE demonstrates **substantially greater robustness to temporal data drift** because it samples neighbors rather than using fixed adjacency, adapting as the graph evolves.

**Capital One's ATLAS system** achieved 6.38% AUC improvement using inductive GraphSAGE variants.

---

## Production Implementation

### Complete Code Example

```python
"""
GraphSAGE for BOPIS/BORIS Fraud Detection
Production-ready implementation with PyTorch Geometric
"""

import torch
import torch.nn as nn
import torch.nn.functional as F
from torch_geometric.nn import SAGEConv, HeteroConv
from torch_geometric.data import HeteroData
from typing import Dict, Tuple, List
import numpy as np

# =============================================================================
# Data Structures
# =============================================================================

def create_sample_graph() -> HeteroData:
    """Create a sample heterogeneous graph for fraud detection.

    Returns:
        HeteroData with accounts, devices, addresses, and transactions
    """
    data = HeteroData()

    # Node features (normalized)
    # Account features: [age_days, total_orders, return_ratio, avg_amount]
    data['account'].x = torch.tensor([
        [30.0, 5.0, 0.80, 200.0],   # Account A (fraudster)
        [25.0, 4.0, 0.75, 180.0],   # Account B (fraudster)
        [45.0, 12.0, 0.85, 150.0],  # Account C (mule)
        [365.0, 50.0, 0.05, 75.0],  # Account D (legitimate)
    ], dtype=torch.float)

    # Device features: [age_days, num_accounts, fraud_rate]
    data['device'].x = torch.tensor([
        [2.0, 2.0, 0.75],   # Device X (shared by fraudsters)
        [60.0, 1.0, 0.10],  # Device Y (mule's device)
        [400.0, 1.0, 0.02], # Device Z (legitimate)
    ], dtype=torch.float)

    # Address features: [is_commercial, num_accounts, pickup_count]
    data['address'].x = torch.tensor([
        [0.0, 3.0, 15.0],  # Address Z (mule pickup location)
        [1.0, 1.0, 2.0],   # Address W (legitimate commercial)
    ], dtype=torch.float)

    # Edge indices (source, target)
    # Account -> Device (uses)
    data['account', 'uses', 'device'].edge_index = torch.tensor([
        [0, 1, 2, 3],  # Account indices
        [0, 0, 1, 2],  # Device indices (A,B -> X, C -> Y, D -> Z)
    ], dtype=torch.long)

    # Account -> Address (picks_up_at)
    data['account', 'picks_up_at', 'address'].edge_index = torch.tensor([
        [0, 1, 2, 3],  # Account indices
        [0, 0, 0, 1],  # Address indices (A,B,C -> Z, D -> W)
    ], dtype=torch.long)

    return data


# =============================================================================
# Model Definition
# =============================================================================

class BOPISFraudGNN(nn.Module):
    """GraphSAGE model for BOPIS/BORIS fraud detection.

    Uses heterogeneous convolutions to handle multiple node and edge types.
    """

    def __init__(
        self,
        account_features: int = 4,
        device_features: int = 3,
        address_features: int = 3,
        hidden_channels: int = 64,
        out_channels: int = 32,
        num_layers: int = 3,
        dropout: float = 0.5
    ):
        super().__init__()

        self.num_layers = num_layers
        self.dropout = dropout

        # Feature projections to common dimension
        self.account_proj = nn.Linear(account_features, hidden_channels)
        self.device_proj = nn.Linear(device_features, hidden_channels)
        self.address_proj = nn.Linear(address_features, hidden_channels)

        # GraphSAGE convolution layers
        self.convs = nn.ModuleList()

        for i in range(num_layers):
            in_ch = hidden_channels
            out_ch = hidden_channels if i < num_layers - 1 else out_channels

            conv = HeteroConv({
                ('account', 'uses', 'device'): SAGEConv(in_ch, out_ch),
                ('device', 'rev_uses', 'account'): SAGEConv(in_ch, out_ch),
                ('account', 'picks_up_at', 'address'): SAGEConv(in_ch, out_ch),
                ('address', 'rev_picks_up_at', 'account'): SAGEConv(in_ch, out_ch),
            }, aggr='mean')

            self.convs.append(conv)

        # Classifier head
        self.classifier = nn.Sequential(
            nn.Linear(out_channels, 16),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(16, 1)
        )

    def forward(self, data: HeteroData) -> Tuple[torch.Tensor, Dict[str, torch.Tensor]]:
        """Forward pass through the GNN.

        Args:
            data: HeteroData with node features and edge indices

        Returns:
            Tuple of (fraud_scores, node_embeddings_dict)
        """
        # Project all node types to common dimension
        x_dict = {
            'account': self.account_proj(data['account'].x),
            'device': self.device_proj(data['device'].x),
            'address': self.address_proj(data['address'].x),
        }

        # Add reverse edges for message passing
        edge_index_dict = {}
        for edge_type in [('account', 'uses', 'device'), ('account', 'picks_up_at', 'address')]:
            edge_index_dict[edge_type] = data[edge_type].edge_index
            # Add reverse
            src, _, dst = edge_type
            rev_edge_type = (dst, f'rev_{edge_type[1]}', src)
            edge_index_dict[rev_edge_type] = data[edge_type].edge_index.flip(0)

        # Apply GraphSAGE layers
        for i, conv in enumerate(self.convs):
            x_dict = conv(x_dict, edge_index_dict)

            if i < self.num_layers - 1:
                x_dict = {key: F.relu(x) for key, x in x_dict.items()}
                x_dict = {key: F.dropout(x, p=self.dropout, training=self.training)
                          for key, x in x_dict.items()}

        # Get account embeddings and classify
        account_embeddings = x_dict['account']
        fraud_logits = self.classifier(account_embeddings)
        fraud_scores = torch.sigmoid(fraud_logits).squeeze(-1)

        return fraud_scores, x_dict


# =============================================================================
# Training and Inference
# =============================================================================

def train_model(
    model: BOPISFraudGNN,
    data: HeteroData,
    labels: torch.Tensor,
    epochs: int = 100,
    lr: float = 0.01
) -> List[float]:
    """Train the GraphSAGE model.

    Args:
        model: The GNN model
        data: Training graph data
        labels: Ground truth labels for accounts (1=fraud, 0=legitimate)
        epochs: Number of training epochs
        lr: Learning rate

    Returns:
        List of loss values per epoch
    """
    optimizer = torch.optim.Adam(model.parameters(), lr=lr)
    criterion = nn.BCELoss()

    losses = []
    model.train()

    for epoch in range(epochs):
        optimizer.zero_grad()

        fraud_scores, _ = model(data)
        loss = criterion(fraud_scores, labels.float())

        loss.backward()
        optimizer.step()

        losses.append(loss.item())

        if (epoch + 1) % 20 == 0:
            print(f"Epoch {epoch+1}/{epochs}, Loss: {loss.item():.4f}")

    return losses


def score_account(
    model: BOPISFraudGNN,
    data: HeteroData,
    account_idx: int
) -> Dict:
    """Score a single account for fraud risk.

    Args:
        model: Trained GNN model
        data: Graph data containing the account
        account_idx: Index of account to score

    Returns:
        Dictionary with fraud score and decision
    """
    model.eval()

    with torch.no_grad():
        fraud_scores, embeddings = model(data)
        score = fraud_scores[account_idx].item()

    # Decision thresholds
    if score > 0.9:
        decision = "DECLINE"
    elif score > 0.7:
        decision = "REVIEW"
    else:
        decision = "APPROVE"

    return {
        "account_idx": account_idx,
        "fraud_score": score,
        "decision": decision,
        "embedding": embeddings['account'][account_idx].numpy()
    }


# =============================================================================
# Example Usage
# =============================================================================

if __name__ == "__main__":
    # Create sample data
    data = create_sample_graph()
    labels = torch.tensor([1, 1, 1, 0])  # A, B, C = fraud; D = legitimate

    # Initialize model
    model = BOPISFraudGNN(
        account_features=4,
        device_features=3,
        address_features=3,
        hidden_channels=32,
        out_channels=16,
        num_layers=2
    )

    # Train
    print("Training GraphSAGE model...")
    losses = train_model(model, data, labels, epochs=100)

    # Score accounts
    print("\nScoring accounts:")
    for i in range(4):
        result = score_account(model, data, i)
        print(f"Account {i}: score={result['fraud_score']:.3f}, decision={result['decision']}")
```

---

## Common Mistakes to Avoid

### ❌ Mistake 1: Too Many Hops

**Problem**: Using 5+ layers to "see more of the graph"

**Why it's wrong**: Information becomes over-smoothed. All nodes converge to similar embeddings.

**Fix**: Use 2-3 layers. Most fraud patterns are detectable within 3 hops.

```python
# ❌ Bad: 5 layers
model = BOPISFraudGNN(num_layers=5)  # Over-smoothing!

# ✅ Good: 2-3 layers
model = BOPISFraudGNN(num_layers=2)  # Optimal for most fraud rings
```

### ❌ Mistake 2: Ignoring Edge Direction

**Problem**: Treating all edges as undirected

**Why it's wrong**: "Account A placed Transaction 1" is different from "Transaction 1 was placed by Account A"

**Fix**: Model both directions explicitly or use directed edges.

```python
# ❌ Bad: Only forward edges
edge_index_dict = {
    ('account', 'placed', 'transaction'): forward_edges,
}

# ✅ Good: Both directions
edge_index_dict = {
    ('account', 'placed', 'transaction'): forward_edges,
    ('transaction', 'placed_by', 'account'): forward_edges.flip(0),
}
```

### ❌ Mistake 3: Not Handling Temporal Drift

**Problem**: Training on old data, expecting it to work on new patterns

**Why it's wrong**: Fraud tactics evolve. Last month's patterns may not match this month's.

**Fix**: Retrain regularly, use time-aware features, monitor AUC drift.

```python
# ❌ Bad: Static model
model.load_state_dict(torch.load("model_from_6_months_ago.pt"))

# ✅ Good: Regular retraining with drift monitoring
if auc_on_recent_data < auc_threshold - 0.02:
    print("AUC drift detected, triggering retraining...")
    retrain_model(model, recent_data)
```

### ❌ Mistake 4: Expecting Real-Time Latency

**Problem**: Using GraphSAGE for real-time transaction scoring (<100ms)

**Why it's wrong**: Graph construction and multi-hop sampling take time. Full graph may not be available in real-time.

**Fix**: Use GraphSAGE for post-fulfillment ring detection. Use simpler models for real-time scoring.

```python
# ❌ Bad: GraphSAGE in real-time path
@app.route("/score_transaction")
def score_transaction():
    score = graphsage_model(build_full_graph())  # Too slow!
    return {"score": score}

# ✅ Good: GraphSAGE for batch ring detection
@celery.task
def detect_rings_batch():
    """Run hourly to detect fraud rings."""
    graph = build_recent_transaction_graph()
    ring_scores = graphsage_model(graph)
    alert_on_high_scores(ring_scores)
```

### ❌ Mistake 5: Not Normalizing Features

**Problem**: Mixing raw features with vastly different scales

**Why it's wrong**: `account_age=365` dominates `return_ratio=0.8`, causing training instability.

**Fix**: Normalize all features to similar scales (z-score or min-max).

```python
# ❌ Bad: Raw features
features = torch.tensor([365.0, 0.8, 50000.0])  # Different scales!

# ✅ Good: Normalized features
from sklearn.preprocessing import StandardScaler
scaler = StandardScaler()
features_normalized = scaler.fit_transform(features.reshape(-1, 1))
```

---

## Failure Case Studies

### Failure Case 1: Legitimate Family Sharing

**Scenario**: A family of 4 shares an Amazon Fire TV device. Father, mother, and two adult children all have separate accounts. All pick up BOPIS orders at the family home.

**GraphSAGE sees**:
- 4 accounts sharing 1 device
- 4 accounts using same pickup address
- Pattern looks identical to fraud ring

**Result**: All 4 accounts flagged as fraud ring (FALSE POSITIVE)

**Why it failed**: GraphSAGE detected the structural pattern but couldn't distinguish legitimate sharing from fraud.

**Mitigation strategies**:
1. **Add temporal features**: Legitimate families have consistent behavior over months/years
2. **Add relationship features**: Same billing address, same last name
3. **Use a second-stage classifier**: After GraphSAGE flags, verify with account history

```python
def is_legitimate_family_sharing(ring_accounts: List[str]) -> bool:
    """Check if flagged ring might be legitimate family."""
    # Check if accounts share billing address
    billing_addresses = [get_billing_address(a) for a in ring_accounts]
    if len(set(billing_addresses)) == 1:
        # Same billing address - might be family

        # Check account ages
        ages = [get_account_age_days(a) for a in ring_accounts]
        if min(ages) > 365:  # All accounts > 1 year old
            return True  # Likely legitimate family

    return False
```

### Failure Case 2: Fraud Ring Using Unique Devices

**Scenario**: Sophisticated fraud ring uses a different device for each account. They only share the pickup address (a mule location).

**GraphSAGE sees**:
- Each account has unique device (no device sharing)
- Accounts share pickup address (single connection point)
- Weaker signal than device + address sharing

**Result**: Lower fraud scores (0.6-0.7 instead of 0.8+) - may not trigger review

**Why it failed**: Single-hop connection (address only) provides weaker signal than multi-hop (device + address).

**Mitigation strategies**:
1. **Add address-level features**: Track pickup velocity per address
2. **Lower threshold for address-only patterns**: Different thresholds for different pattern types
3. **Combine with transaction-level model**: SHAP model catches individual red flags

```python
def address_risk_score(address_id: str) -> float:
    """Calculate address-level risk independent of account connections."""
    address_features = get_address_features(address_id)

    risk = 0.0

    # High pickup count from multiple accounts
    if address_features['unique_accounts'] > 2:
        risk += 0.2

    # High return ratio at this address
    if address_features['return_ratio'] > 0.5:
        risk += 0.3

    # Non-commercial with high volume
    if not address_features['is_commercial'] and address_features['pickup_count'] > 10:
        risk += 0.2

    return min(risk, 1.0)
```

### Failure Case 3: Temporal Evasion

**Scenario**: Fraud ring operates slowly. Account A places order in January, Account B in March, Account C in May. By the time pattern emerges, fraud is complete.

**GraphSAGE sees** (at any point in time):
- Only 1-2 active accounts at a time
- Connections span months (may be outside training window)
- Pattern only visible in retrospective analysis

**Result**: Each individual transaction approved; pattern detected too late

**Why it failed**: GraphSAGE operates on a snapshot of the graph. Slow-moving fraud spans multiple snapshots.

**Mitigation strategies**:
1. **Use longer time windows**: 6-month graph instead of 30-day
2. **Add account relationship to feature store**: "Has shared device/address with any account in past year"
3. **Periodic full-graph analysis**: Weekly retrospective analysis for slow patterns

```python
def build_long_term_graph(days: int = 180) -> HeteroData:
    """Build graph with longer time horizon for slow fraud detection."""
    # Include all transactions from past 6 months
    transactions = get_transactions(since=datetime.now() - timedelta(days=days))

    # Build comprehensive graph
    return build_graph_from_transactions(transactions)

# Run weekly for slow-moving patterns
@celery.task(schedule=crontab(day_of_week='sunday'))
def weekly_retrospective_analysis():
    """Detect slow-moving fraud rings."""
    long_term_graph = build_long_term_graph(days=180)
    ring_scores = graphsage_model(long_term_graph)

    # Flag accounts with elevated ring scores
    for account_id, score in ring_scores.items():
        if score > 0.6:  # Lower threshold for retrospective
            create_investigation_ticket(account_id, score, "slow_fraud_ring")
```

---

## Practice Exercises

### Exercise 1: Identify the Fraud Ring

**Given this transaction graph, identify which accounts are part of a fraud ring:**

```
Accounts: A, B, C, D, E
Devices: X, Y, Z
Addresses: P, Q

Connections:
- A uses X
- B uses X
- C uses Y
- D uses Y
- E uses Z

- A picks up at P
- B picks up at P
- C picks up at P
- D picks up at Q
- E picks up at Q
```

**Questions:**
1. Which accounts likely form a fraud ring?
2. What is the connecting infrastructure?
3. If you were GraphSAGE with 2 layers, what would Account A "see"?

<details>
<summary>Solution</summary>

1. **Fraud ring: A, B, C**
   - A and B share Device X
   - A, B, and C share Address P

2. **Connecting infrastructure:**
   - Device X (links A ↔ B)
   - Address P (links A ↔ B ↔ C)

3. **What Account A sees with 2 layers:**
   - Layer 1 (1-hop): Device X, Address P
   - Layer 2 (2-hop): Account B (through Device X), Account C (through Address P)

   Account A's embedding encodes: "Connected to B through device, connected to B and C through address"

**Note**: D and E share Address Q but have separate devices. This is a weaker signal - could be coincidence or a separate, smaller ring.

</details>

### Exercise 2: Design Edge Types

**You're building a GraphSAGE model for a new domain: ride-sharing fraud detection.**

**Available entities:**
- Riders (passengers)
- Drivers
- Trips
- Devices (phones)
- Pickup locations
- Payment methods

**Task**: Design the edge types for this graph. What relationships would help detect:
1. Account farming (fake accounts to get promo credits)
2. Driver-rider collusion (fake trips for payouts)
3. Payment fraud (stolen credit cards)

<details>
<summary>Solution</summary>

**Edge types:**

```python
edge_types = [
    # Core relationships
    ('rider', 'took', 'trip'),
    ('driver', 'drove', 'trip'),
    ('trip', 'started_at', 'location'),
    ('trip', 'ended_at', 'location'),

    # Device relationships (critical for account farming)
    ('rider', 'uses_device', 'device'),
    ('driver', 'uses_device', 'device'),

    # Payment relationships (critical for payment fraud)
    ('rider', 'pays_with', 'payment_method'),
    ('payment_method', 'linked_to', 'bank_account'),

    # Temporal/social relationships
    ('rider', 'referred', 'rider'),  # Referral chains
]
```

**Pattern detection:**

1. **Account farming**: Multiple riders share device → promo abuse ring
   - GraphSAGE sees: Rider A → Device X ← Rider B, C, D (all new, all used promos)

2. **Driver-rider collusion**: Same rider always with same driver
   - GraphSAGE sees: Rider A → Trip 1, 2, 3 ← Driver B (unusual frequency)

3. **Payment fraud**: Multiple riders share payment method
   - GraphSAGE sees: Payment M → Rider A, B, C (likely stolen card distributed)

</details>

### Exercise 3: Calculate Neighborhood Size

**Given:**
- Neighbor sample size k = 5
- Number of layers L = 3
- Starting from 1 account

**Questions:**
1. What is the maximum number of nodes sampled at each layer?
2. What is the total maximum number of forward passes through the aggregation function?
3. Why does GraphSAGE use sampling instead of full neighborhood?

<details>
<summary>Solution</summary>

1. **Maximum nodes sampled per layer:**
   - Layer 1: k = 5 neighbors
   - Layer 2: k × k = 25 neighbors (5 neighbors per each of 5 nodes)
   - Layer 3: k × k × k = 125 neighbors

   Total: 5 + 25 + 125 = **155 nodes maximum**

2. **Total aggregation operations:**
   - Layer 1: 1 aggregation (for the target node)
   - Layer 2: 5 aggregations (for each Layer 1 neighbor)
   - Layer 3: 25 aggregations (for each Layer 2 neighbor)

   Total: 1 + 5 + 25 = **31 aggregations**

3. **Why sampling?**
   - **Scalability**: Without sampling, a node with 1000 neighbors would require 1000³ = 1 billion operations for 3 layers
   - **Regularization**: Sampling acts as dropout, preventing overfitting to specific neighbors
   - **Efficiency**: Fixed computation budget regardless of node degree

   With k=5, L=3: Always 155 nodes max, regardless of actual graph density.

</details>

### Exercise 4: Debug This Code

**The following GraphSAGE implementation has 3 bugs. Find and fix them:**

```python
class BuggyGraphSAGE(nn.Module):
    def __init__(self, in_features, hidden_features, out_features):
        super().__init__()
        self.conv1 = SAGEConv(in_features, hidden_features)
        self.conv2 = SAGEConv(in_features, out_features)  # Bug 1
        self.classifier = nn.Linear(out_features, 1)

    def forward(self, x, edge_index):
        # Layer 1
        h = self.conv1(x, edge_index)
        h = F.relu(h)

        # Layer 2
        h = self.conv2(h, edge_index)
        # Bug 2: Missing activation

        # Classify
        out = self.classifier(x)  # Bug 3
        return torch.sigmoid(out)
```

<details>
<summary>Solution</summary>

**Bug 1**: `conv2` uses `in_features` instead of `hidden_features`

```python
# ❌ Wrong
self.conv2 = SAGEConv(in_features, out_features)

# ✅ Fixed
self.conv2 = SAGEConv(hidden_features, out_features)
```

**Bug 2**: Missing dropout for regularization (not strictly a bug, but important)

```python
# ❌ Missing dropout
h = F.relu(h)

# ✅ Better
h = F.relu(h)
h = F.dropout(h, p=0.5, training=self.training)
```

**Bug 3**: Classifier uses original input `x` instead of transformed `h`

```python
# ❌ Wrong - uses original features
out = self.classifier(x)

# ✅ Fixed - uses transformed embedding
out = self.classifier(h)
```

**Corrected code:**

```python
class FixedGraphSAGE(nn.Module):
    def __init__(self, in_features, hidden_features, out_features, dropout=0.5):
        super().__init__()
        self.conv1 = SAGEConv(in_features, hidden_features)
        self.conv2 = SAGEConv(hidden_features, out_features)  # Fixed
        self.classifier = nn.Linear(out_features, 1)
        self.dropout = dropout

    def forward(self, x, edge_index):
        # Layer 1
        h = self.conv1(x, edge_index)
        h = F.relu(h)
        h = F.dropout(h, p=self.dropout, training=self.training)  # Added

        # Layer 2
        h = self.conv2(h, edge_index)

        # Classify
        out = self.classifier(h)  # Fixed
        return torch.sigmoid(out)
```

</details>

---

## Key Takeaways

1. **GraphSAGE detects fraud rings** through graph structure that per-transaction models miss
2. **Inductive learning** means new accounts can be scored immediately without retraining
3. **Neighbor sampling** enables scaling to millions of nodes (O(N×k) vs O(N²))
4. **2-3 layers** is optimal for most fraud patterns (more causes over-smoothing)
5. **Use for post-fulfillment** ring detection (hours-to-days latency), not real-time scoring
6. **Combine with SHAP** for transaction-level explanations (see [Part 2](02_shap_explainability.md))

---

## Next Steps

- **[Part 2: SHAP Explainability →](02_shap_explainability.md)** - Explain individual transaction decisions
- **[Part 3: Integration Guide →](03_graphsage_shap_integration.md)** - Combine GraphSAGE + SHAP in production
- **[Hands-On Notebook →](04_hands_on_graphsage_shap.ipynb)** - Runnable code examples

---

## References

- [GraphSAGE Paper](https://arxiv.org/abs/1706.02216) - Hamilton et al., 2017
- [Capital One ATLAS](https://www.capitalone.com/tech/machine-learning/graph-machine-learning-for-fraud-detection/) - Production fraud detection with GNNs
- [PyTorch Geometric Documentation](https://pytorch-geometric.readthedocs.io/) - Framework for GNNs
- [BOPIS/BORIS First Principles Companion](../bopis-boris-first-principles-companion.md) - Fraud detection fundamentals
