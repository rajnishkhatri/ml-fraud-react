# Evaluation Metrics Deep Dive: AUC-ROC, AUC-PR, Precision@k, and Recall@FPR@k for BOPIS/BORIS Fraud Detection

> *"The model says 0.87. But what does that mean? How many fraudsters will we catch? How many legitimate customers will we block?"*
>
> *Evaluation metrics translate model scores into business outcomes. This guide explains AUC-ROC, AUC-PR, Precision@k, and Recall@FPR@k through real BOPIS/BORIS fraud detection scenarios.*

---

## What is BOPIS/BORIS?

Before diving into metrics, let's define the fraud landscape we're evaluating.

### BOPIS (Buy Online, Pick Up In Store)

**Definition**: Customer purchases online and picks up merchandise at a physical store location, typically within 2-4 hours.

**Why Fraudsters Love BOPIS**:
- **Speed**: Merchandise available before fraud detection catches up
- **Anonymity**: No shipping address to verify
- **Scale**: Multiple pickups across locations using stolen payment credentials

**Common BOPIS Fraud Patterns**:

| Pattern | Description | Typical Loss |
|---------|-------------|--------------|
| **Stolen Card Pickup** | Use stolen credit card, pick up before chargeback | $200-500/transaction |
| **Account Takeover (ATO)** | Compromise legitimate account, change pickup person | $300-800/transaction |
| **Mule Networks** | Organized rings using multiple accounts/identities | $10K-100K/ring |
| **Promo Abuse** | Exploit new customer discounts with fake accounts | $50-200/transaction |

**Industry Statistics**:
- BOPIS fraud rates: **0.5% - 3%** of transactions (varies by retailer, product category)
- Average BOPIS fraud loss: **$300-500** per incident
- Detection window: **2-4 hours** (pickup time constraint)

### BORIS (Buy Online, Return In Store)

**Definition**: Customer purchases online and returns merchandise at a physical store for refund or store credit.

**Why Fraudsters Exploit BORIS**:
- **Refund Arbitrage**: Return stolen goods for cash/gift cards
- **Policy Exploitation**: Return worn/used items ("wardrobing")
- **Receipt Fraud**: Fake or duplicate receipts for items never purchased

**Common BORIS Fraud Patterns**:

| Pattern | Description | Typical Loss |
|---------|-------------|--------------|
| **Wardrobing** | Buy, wear/use, return (clothing, electronics, tools) | $100-500/transaction |
| **Return Fraud Rings** | Organized theft → return for gift cards → resell | $50K-500K/year/ring |
| **Refund Exploitation** | Return for higher-value refund method (credit → gift card → cash) | $50-300/transaction |
| **Price Arbitrage** | Buy on sale, return at full price | $20-100/transaction |
| **Empty Box Returns** | Return box with weights instead of merchandise | $200-2000/transaction |

**Industry Statistics**:
- Return fraud rates: **6-10%** of all returns are fraudulent
- Average return fraud loss: **$150-300** per incident
- Total US retail return fraud: **$24 billion/year** (NRF 2023)

### BOPIS vs. BORIS: Evaluation Differences

| Aspect | BOPIS Fraud | BORIS Fraud |
|--------|-------------|-------------|
| **Detection Window** | 2-4 hours (before pickup) | Days to weeks (return window) |
| **Primary Metric Focus** | Recall@FPR (catch before pickup) | Precision@k (analyst review capacity) |
| **False Positive Cost** | High (blocks legitimate pickup) | Moderate (flags for review) |
| **False Negative Cost** | Very High (merchandise lost) | High (refund processed) |
| **Key Features** | Payment velocity, device fingerprint, account age | Return pattern, item category, refund method |

---

## Table of Contents

1. [What is BOPIS/BORIS?](#what-is-bopisboris)
2. [The Metrics Landscape](#the-metrics-landscape)
3. [AUC-ROC: Ranking Quality Across All Thresholds](#auc-roc-ranking-quality-across-all-thresholds)
4. [AUC-PR: Performance on Rare Positives](#auc-pr-performance-on-rare-positives)
5. [Precision@k: Accuracy in Top-K Riskiest](#precisionk-accuracy-in-top-k-riskiest)
6. [Recall@FPR@k: Catch Rate at Fixed False Positive Rate](#recallfprk-catch-rate-at-fixed-false-positive-rate)
7. [BORIS-Specific Evaluation](#boris-specific-evaluation)
8. [Cost-Sensitive Evaluation](#cost-sensitive-evaluation)
9. [Threshold Selection Workflow](#threshold-selection-workflow)
10. [Operational Constraints](#operational-constraints)
11. [Real-World Decision Framework](#real-world-decision-framework)
12. [Visual Comparison Guide](#visual-comparison-guide)

---

## The Metrics Landscape

### Why Multiple Metrics?

Fraud detection is a **class imbalance problem**: 0.1-1% of BOPIS transactions are fraudulent. Traditional accuracy fails—a model that always predicts "legitimate" achieves 99% accuracy but catches zero fraud.

Each metric answers a different business question:

| Metric | Business Question | When It Matters |
|--------|------------------|-----------------|
| **AUC-ROC** | "Can the model rank fraudsters above legitimate customers?" | Model selection, comparing algorithms |
| **AUC-PR** | "How well does the model perform on the rare fraud class?" | Class imbalance scenarios (fraud detection) |
| **Precision@k** | "Of the k riskiest transactions we review, how many are actually fraud?" | Analyst workload optimization |
| **Recall@FPR@k** | "At a fixed false positive rate, how many fraudsters do we catch?" | Regulatory compliance, customer experience |

### The Confusion Matrix Foundation

All metrics derive from the confusion matrix—a 2x2 table showing how model predictions compare to actual outcomes:

|  | **Predicted: Fraud** | **Predicted: Legitimate** |
|--|:-------------------:|:------------------------:|
| **Actual: Fraud** | ✅ **True Positive (TP)**<br/>Fraud correctly blocked | ❌ **False Negative (FN)**<br/>Fraud missed (approved) |
| **Actual: Legitimate** | ⚠️ **False Positive (FP)**<br/>Legitimate incorrectly blocked | ✅ **True Negative (TN)**<br/>Legitimate correctly approved |

**BOPIS/BORIS Example** (10,000 transactions, 1% fraud rate):

|  | **Predicted: Fraud** | **Predicted: Legitimate** | **Total** |
|--|:-------------------:|:------------------------:|:--------:|
| **Actual: Fraud** | TP = 75 | FN = 25 | 100 |
| **Actual: Legitimate** | FP = 99 | TN = 9,801 | 9,900 |
| **Total** | 174 | 9,826 | 10,000 |

**Key Definitions:**
- **True Positive (TP)**: Fraud correctly identified (fraudster blocked)
- **False Positive (FP)**: Legitimate customer incorrectly flagged (customer blocked)
- **False Negative (FN)**: Fraud missed (fraudster approved)
- **True Negative (TN)**: Legitimate customer correctly approved

**Derived Metrics:**
- **Precision** = TP / (TP + FP) — "Of transactions we flag, how many are fraud?"
- **Recall (Sensitivity)** = TP / (TP + FN) — "Of all fraud, how much do we catch?"
- **False Positive Rate (FPR)** = FP / (FP + TN) — "Of legitimate customers, how many do we block?"
- **True Positive Rate (TPR)** = TP / (TP + FN) — Same as Recall

---

## AUC-ROC: Ranking Quality Across All Thresholds

### What It Measures

**AUC-ROC** (Area Under the Receiver Operating Characteristic Curve) measures the model's ability to **rank** fraudsters above legitimate customers across all possible decision thresholds.

**Key Insight**: AUC-ROC doesn't care about the absolute scores—only whether fraudsters have higher scores than legitimate customers.

### The ROC Curve

The ROC curve plots **True Positive Rate (TPR)** vs **False Positive Rate (FPR)** as the decision threshold varies:

```mermaid
flowchart LR
    subgraph "Threshold Variation"
        direction TB
        T1[Threshold = 0.95<br/>Very Strict]
        T2[Threshold = 0.80<br/>Moderate]
        T3[Threshold = 0.50<br/>Balanced]
        T4[Threshold = 0.20<br/>Lenient]
    end
    
    subgraph "ROC Curve Points"
        direction TB
        P1[Point 1: TPR=0.10, FPR=0.01<br/>Catch 10% fraud, block 1% legitimate]
        P2[Point 2: TPR=0.60, FPR=0.05<br/>Catch 60% fraud, block 5% legitimate]
        P3[Point 3: TPR=0.85, FPR=0.15<br/>Catch 85% fraud, block 15% legitimate]
        P4[Point 4: TPR=0.95, FPR=0.40<br/>Catch 95% fraud, block 40% legitimate]
    end
    
    subgraph "AUC-ROC Calculation"
        direction TB
        AUC[Area Under Curve<br/>AUC = 0.92<br/>Excellent ranking]
    end
    
    T1 --> P1
    T2 --> P2
    T3 --> P3
    T4 --> P4
    
    P1 --> AUC
    P2 --> AUC
    P3 --> AUC
    P4 --> AUC
    
    style P1 fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
    style P2 fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style P3 fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style P4 fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style AUC fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#1a1a1a
```

### Real-World BOPIS Example: Mule Network Detection

**Scenario**: A fraud ring uses multiple accounts to place BOPIS orders at the same pickup location.

**Transaction Scores** (sorted by fraud score):

| Transaction | Account | Score | Actual Label |
|------------|---------|-------|--------------|
| TX-001 | Account A (fraud) | 0.95 | Fraud |
| TX-002 | Account B (fraud) | 0.89 | Fraud |
| TX-003 | Account C (fraud) | 0.82 | Fraud |
| TX-004 | Account D (legitimate) | 0.45 | Legitimate |
| TX-005 | Account E (legitimate) | 0.38 | Legitimate |
| TX-006 | Account F (fraud) | 0.35 | Fraud |
| TX-007 | Account G (legitimate) | 0.28 | Legitimate |
| TX-008 | Account H (legitimate) | 0.22 | Legitimate |

**ROC Analysis**:

```mermaid
sequenceDiagram
    participant Model as Fraud Model
    participant Threshold as Decision Threshold
    participant Metrics as Metrics Calculator
    participant ROC as ROC Curve
    
    Note over Model,ROC: AUC-ROC Calculation for Mule Network Detection
    
    Model->>Threshold: Transaction scores<br/>[0.95, 0.89, 0.82, 0.45, 0.38, 0.35, 0.28, 0.22]
    
    par Threshold = 0.90
        Threshold->>Metrics: Classify: >0.90 = Fraud
        Metrics->>Metrics: TP=1, FP=0, FN=3, TN=4
        Metrics->>Metrics: TPR = 1/4 = 0.25<br/>FPR = 0/4 = 0.00
        Metrics->>ROC: Point (0.00, 0.25)
    end
    
    par Threshold = 0.50
        Threshold->>Metrics: Classify: >0.50 = Fraud
        Metrics->>Metrics: TP=3, FP=1, FN=1, TN=3
        Metrics->>Metrics: TPR = 3/4 = 0.75<br/>FPR = 1/4 = 0.25
        Metrics->>ROC: Point (0.25, 0.75)
    end
    
    par Threshold = 0.30
        Threshold->>Metrics: Classify: >0.30 = Fraud
        Metrics->>Metrics: TP=4, FP=4, FN=0, TN=0
        Metrics->>Metrics: TPR = 4/4 = 1.00<br/>FPR = 4/4 = 1.00
        Metrics->>ROC: Point (1.00, 1.00)
    end
    
    ROC->>ROC: Calculate AUC<br/>Area under curve = 0.875
```

**AUC-ROC = 0.875** — Good ranking quality. The model successfully ranks 3 out of 4 fraudsters above legitimate customers.

**Interpretation**: 
- **AUC-ROC = 1.0**: Perfect ranking (all fraudsters ranked above all legitimate)
- **AUC-ROC = 0.5**: Random ranking (no better than coin flip)
- **AUC-ROC = 0.875**: Good ranking (87.5% of the time, a random fraudster has a higher score than a random legitimate customer)

### When AUC-ROC Matters

**Use AUC-ROC for:**
1. **Model Selection**: Comparing different algorithms (XGBoost vs. LightGBM vs. GraphSAGE)
2. **Feature Engineering**: Measuring improvement from new features
3. **Hyperparameter Tuning**: Optimizing model architecture

**AUC-ROC Limitations:**
- **Class Imbalance Blindness**: With 1% fraud rate, AUC-ROC can be high (0.95) even if precision is low
- **Threshold Agnostic**: Doesn't tell you which threshold to use in production
- **Business Context Missing**: Doesn't account for cost of false positives vs. false negatives

---

## AUC-PR: Performance on Rare Positives

### What It Measures

**AUC-PR** (Area Under the Precision-Recall Curve) measures model performance specifically on the **rare positive class** (fraud). Unlike AUC-ROC, it focuses on precision and recall, making it more informative for imbalanced datasets.

**Key Insight**: AUC-PR penalizes models that achieve high recall by flagging everything (which would give high TPR but terrible precision).

### The Precision-Recall Curve

The PR curve plots **Precision** vs **Recall** as the decision threshold varies:

```mermaid
flowchart TB
    subgraph "Threshold Variation"
        direction LR
        T1[Threshold = 0.95<br/>Very Strict]
        T2[Threshold = 0.80<br/>Moderate]
        T3[Threshold = 0.50<br/>Balanced]
        T4[Threshold = 0.20<br/>Lenient]
    end
    
    subgraph "PR Curve Points"
        direction TB
        P1[Point 1: Precision=0.90, Recall=0.10<br/>90% of flagged are fraud<br/>Catch 10% of fraud]
        P2[Point 2: Precision=0.75, Recall=0.60<br/>75% of flagged are fraud<br/>Catch 60% of fraud]
        P3[Point 3: Precision=0.50, Recall=0.85<br/>50% of flagged are fraud<br/>Catch 85% of fraud]
        P4[Point 4: Precision=0.25, Recall=0.95<br/>25% of flagged are fraud<br/>Catch 95% of fraud]
    end
    
    subgraph "AUC-PR Calculation"
        direction TB
        AUC[Area Under Curve<br/>AUC-PR = 0.65<br/>Moderate performance]
        Baseline[Baseline = Fraud Rate<br/>0.01 = 1% fraud rate]
    end
    
    T1 --> P1
    T2 --> P2
    T3 --> P3
    T4 --> P4
    
    P1 --> AUC
    P2 --> AUC
    P3 --> AUC
    P4 --> AUC
    
    Baseline --> AUC
    
    style P1 fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style P2 fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style P3 fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
    style P4 fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style AUC fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#1a1a1a
    style Baseline fill:#e3f2fd,stroke:#1976d2,stroke-width:2px,color:#1a1a1a
```

### Real-World BOPIS Example: Gift Card Return Ring (BORIS)

**Scenario**: Multiple accounts systematically return items for gift cards (cash-out pattern).

**Transaction Dataset**:
- **Total transactions**: 10,000
- **Fraud transactions**: 100 (1% fraud rate)
- **Legitimate transactions**: 9,900

**Model Performance**:

| Threshold | TP | FP | FN | TN | Precision | Recall | FPR |
|-----------|----|----|----|----|-----------|--------|-----|
| 0.95 | 10 | 1 | 90 | 9,899 | 0.91 | 0.10 | 0.0001 |
| 0.80 | 60 | 20 | 40 | 9,880 | 0.75 | 0.60 | 0.002 |
| 0.50 | 85 | 200 | 15 | 9,700 | 0.30 | 0.85 | 0.020 |
| 0.20 | 95 | 1,000 | 5 | 8,900 | 0.09 | 0.95 | 0.101 |

**PR Curve Analysis**:

```mermaid
flowchart LR
    subgraph "Precision-Recall Trade-off"
        direction TB
        HighPrec[High Precision<br/>Threshold = 0.95<br/>Precision = 0.91<br/>Recall = 0.10]
        Balanced[Balanced<br/>Threshold = 0.80<br/>Precision = 0.75<br/>Recall = 0.60]
        HighRec[High Recall<br/>Threshold = 0.50<br/>Precision = 0.30<br/>Recall = 0.85]
        LowPrec[Low Precision<br/>Threshold = 0.20<br/>Precision = 0.09<br/>Recall = 0.95]
    end
    
    subgraph "Business Impact"
        direction TB
        Impact1[Analyst reviews 11 transactions<br/>Finds 10 fraudsters<br/>Misses 90 fraudsters]
        Impact2[Analyst reviews 80 transactions<br/>Finds 60 fraudsters<br/>Misses 40 fraudsters]
        Impact3[Analyst reviews 285 transactions<br/>Finds 85 fraudsters<br/>Misses 15 fraudsters]
        Impact4[Analyst reviews 1,095 transactions<br/>Finds 95 fraudsters<br/>Misses 5 fraudsters]
    end
    
    HighPrec --> Impact1
    Balanced --> Impact2
    HighRec --> Impact3
    LowPrec --> Impact4
    
    style HighPrec fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style Balanced fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
    style HighRec fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style LowPrec fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
```

**AUC-PR Calculation**:

```python
# Simplified AUC-PR calculation
from sklearn.metrics import auc, precision_recall_curve

# Model predictions and true labels
y_scores = [0.95, 0.89, 0.82, ..., 0.22]  # Fraud scores
y_true = [1, 1, 1, 0, 0, 1, 0, 0, ...]    # 1 = fraud, 0 = legitimate

precision, recall, thresholds = precision_recall_curve(y_true, y_scores)
auc_pr = auc(recall, precision)

print(f"AUC-PR: {auc_pr:.3f}")  # Output: AUC-PR: 0.650
print(f"Baseline (fraud rate): 0.010")  # 1% fraud rate
```

**AUC-PR = 0.650** — Moderate performance. Better than baseline (0.01), but room for improvement.

**Interpretation**:
- **AUC-PR = 1.0**: Perfect precision and recall at all thresholds
- **AUC-PR = Baseline (0.01)**: No better than random (1% fraud rate)
- **AUC-PR = 0.650**: 65% of the area between baseline and perfect

### When AUC-PR Matters

**Use AUC-PR for:**
1. **Class Imbalance Scenarios**: Fraud detection (1% fraud rate), medical diagnosis (rare diseases)
2. **Precision-Critical Applications**: When false positives are costly (blocking legitimate customers)
3. **Model Comparison**: More informative than AUC-ROC when classes are imbalanced

**AUC-PR vs. AUC-ROC**:

| Scenario | AUC-ROC | AUC-PR | Which to Use? |
|----------|---------|-------|---------------|
| Balanced classes (50/50) | 0.95 | 0.95 | Either (similar) |
| Imbalanced (1% fraud) | 0.95 | 0.50 | **AUC-PR** (more informative) |
| Imbalanced (1% fraud) | 0.85 | 0.65 | **AUC-PR** (reveals precision issues) |

---

## Precision@k: Accuracy in Top-K Riskiest

### What It Measures

**Precision@k** answers: *"Of the k riskiest transactions we review, how many are actually fraud?"*

This metric is **operationally critical** for fraud teams with limited analyst capacity.

**Key Insight**: Instead of using a fixed threshold, we review the top-k highest-scoring transactions. Precision@k tells us how accurate our ranking is at the top.

### Real-World BOPIS Example: Analyst Workload Optimization

**Scenario**: A fraud team can review 100 transactions per day. The model scores 10,000 BOPIS transactions. Which 100 should analysts review?

**Transaction Scores** (top 100):

| Rank | Transaction | Score | Actual Label | Cumulative Precision |
|------|-------------|-------|---------------|----------------------|
| 1 | TX-001 | 0.98 | Fraud | 1.00 (1/1) |
| 2 | TX-002 | 0.96 | Fraud | 1.00 (2/2) |
| 3 | TX-003 | 0.94 | Fraud | 1.00 (3/3) |
| ... | ... | ... | ... | ... |
| 50 | TX-050 | 0.75 | Fraud | 0.98 (49/50) |
| 51 | TX-051 | 0.74 | Legitimate | 0.96 (49/51) |
| 52 | TX-052 | 0.73 | Fraud | 0.96 (50/52) |
| ... | ... | ... | ... | ... |
| 100 | TX-100 | 0.65 | Legitimate | 0.85 (85/100) |

**Precision@k Analysis**:

```mermaid
flowchart TB
    subgraph "Top-K Selection"
        direction LR
        K10[Top 10 Transactions<br/>Precision@10 = 1.00<br/>10 fraud / 10 reviewed]
        K50[Top 50 Transactions<br/>Precision@50 = 0.98<br/>49 fraud / 50 reviewed]
        K100[Top 100 Transactions<br/>Precision@100 = 0.85<br/>85 fraud / 100 reviewed]
    end
    
    subgraph "Analyst Capacity"
        direction TB
        Capacity[Daily Review Capacity<br/>100 transactions/day]
    end
    
    subgraph "Business Decision"
        direction TB
        Decision1[Review Top 10<br/>Catch 10 fraudsters<br/>100% precision<br/>Low recall]
        Decision2[Review Top 50<br/>Catch 49 fraudsters<br/>98% precision<br/>Moderate recall]
        Decision3[Review Top 100<br/>Catch 85 fraudsters<br/>85% precision<br/>High recall]
    end
    
    K10 --> Decision1
    K50 --> Decision2
    K100 --> Decision3
    
    Capacity --> Decision3
    
    style K10 fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style K50 fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
    style K100 fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style Decision3 fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#1a1a1a
```

**Precision@k Calculation**:

```python
def precision_at_k(y_true, y_scores, k):
    """
    Calculate precision@k for fraud detection.
    
    Args:
        y_true: List of true labels (1 = fraud, 0 = legitimate)
        y_scores: List of fraud scores
        k: Number of top transactions to review
    
    Returns:
        Precision@k: Fraction of top-k that are fraud
    """
    # Sort by score (descending)
    sorted_indices = sorted(range(len(y_scores)), 
                           key=lambda i: y_scores[i], 
                           reverse=True)
    
    # Get top-k indices
    top_k_indices = sorted_indices[:k]
    
    # Count fraud in top-k
    fraud_count = sum(y_true[i] for i in top_k_indices)
    
    # Precision@k = fraud_count / k
    return fraud_count / k

# Example
y_true = [1, 1, 1, 0, 0, 1, 0, 0, ...]  # 100 fraud, 9,900 legitimate
y_scores = [0.98, 0.96, 0.94, ..., 0.22]  # Fraud scores

precision_at_10 = precision_at_k(y_true, y_scores, k=10)   # 1.00
precision_at_50 = precision_at_k(y_true, y_scores, k=50)   # 0.98
precision_at_100 = precision_at_k(y_true, y_scores, k=100)  # 0.85
```

**Interpretation**:
- **Precision@10 = 1.00**: All top 10 transactions are fraud (perfect precision at top)
- **Precision@50 = 0.98**: 98% of top 50 are fraud (excellent precision)
- **Precision@100 = 0.85**: 85% of top 100 are fraud (good precision, but 15 false positives)

### When Precision@k Matters

**Use Precision@k for:**
1. **Analyst Workload Optimization**: Limited review capacity (e.g., 100 transactions/day)
2. **Cost-Benefit Analysis**: Each review costs analyst time; precision@k measures ROI
3. **Threshold Selection**: Instead of fixed threshold, use top-k approach

**Real-World Decision**:

```mermaid
flowchart TD
    start([10,000 BOPIS Transactions]) --> model[Fraud Model Scores<br/>All transactions]
    
    model --> rank[Rank by Fraud Score<br/>Highest to Lowest]
    
    rank --> k10{Review Top 10?}
    rank --> k50{Review Top 50?}
    rank --> k100{Review Top 100?}
    
    k10 -->|"Precision@10 = 1.00"| outcome1[10 Fraudsters Caught<br/>0 False Positives<br/>Low Recall]
    k50 -->|"Precision@50 = 0.98"| outcome2[49 Fraudsters Caught<br/>1 False Positive<br/>Moderate Recall]
    k100 -->|"Precision@100 = 0.85"| outcome3[85 Fraudsters Caught<br/>15 False Positives<br/>High Recall]
    
    outcome1 --> decision{Analyst Capacity?}
    outcome2 --> decision
    outcome3 --> decision
    
    decision -->|100 reviews/day| choose100[Choose Top 100<br/>Balance precision and recall]
    decision -->|50 reviews/day| choose50[Choose Top 50<br/>Maximize precision]
    
    style outcome3 fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style choose100 fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#1a1a1a
```

---

## Recall@FPR@k: Catch Rate at Fixed False Positive Rate

### What It Measures

**Recall@FPR@k** answers: *"At a fixed false positive rate (FPR), how many fraudsters do we catch?"*

This metric is **critical for regulatory compliance** and **customer experience**—it ensures we don't block too many legitimate customers while maximizing fraud detection.

**Key Insight**: Instead of optimizing for a single threshold, we set a maximum acceptable false positive rate (e.g., 1% of legitimate customers can be blocked) and measure recall at that constraint.

### Real-World BOPIS Example: Customer Experience Constraint

**Scenario**: A retailer sets a policy: "We will block at most 1% of legitimate BOPIS customers to maintain customer satisfaction."

**Business Constraint**: FPR ≤ 0.01 (1% false positive rate)

**Model Performance at FPR = 0.01**:

| Threshold | TPR (Recall) | FPR | Precision | TP | FP | FN | TN |
|-----------|--------------|-----|-----------|----|----|----|----|
| 0.95 | 0.10 | 0.001 | 0.91 | 10 | 10 | 90 | 9,890 |
| 0.92 | 0.25 | 0.005 | 0.83 | 25 | 50 | 75 | 9,850 |
| 0.88 | 0.45 | 0.010 | 0.82 | 45 | 99 | 55 | 9,801 |
| 0.85 | 0.60 | 0.015 | 0.80 | 60 | 149 | 40 | 9,751 |

**Recall@FPR=0.01 Analysis**:

```mermaid
flowchart TB
    subgraph "FPR Constraint"
        direction LR
        Constraint[Business Policy<br/>FPR ≤ 0.01<br/>Block ≤ 1% legitimate customers]
    end
    
    subgraph "Threshold Selection"
        direction TB
        T1[Threshold = 0.95<br/>FPR = 0.001<br/>Recall = 0.10]
        T2[Threshold = 0.92<br/>FPR = 0.005<br/>Recall = 0.25]
        T3[Threshold = 0.88<br/>FPR = 0.010<br/>Recall = 0.45]
        T4[Threshold = 0.85<br/>FPR = 0.015<br/>Recall = 0.60<br/>❌ Exceeds FPR limit]
    end
    
    subgraph "Business Outcome"
        direction TB
        Outcome1[Catch 10% of fraudsters<br/>Block 0.1% legitimate<br/>Very conservative]
        Outcome2[Catch 25% of fraudsters<br/>Block 0.5% legitimate<br/>Conservative]
        Outcome3[Catch 45% of fraudsters<br/>Block 1.0% legitimate<br/>✅ Meets constraint]
    end
    
    Constraint --> T1
    Constraint --> T2
    Constraint --> T3
    Constraint -.->|Exceeds| T4
    
    T1 --> Outcome1
    T2 --> Outcome2
    T3 --> Outcome3
    
    style T3 fill:#c8e6c9,stroke:#388e3c,stroke-width:3px,color:#1a1a1a
    style Outcome3 fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#1a1a1a
    style T4 fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
```

**Recall@FPR=0.01 Calculation**:

```python
def recall_at_fpr(y_true, y_scores, target_fpr=0.01):
    """
    Calculate recall at a fixed false positive rate.

    Args:
        y_true: List of true labels (1 = fraud, 0 = legitimate)
        y_scores: List of fraud scores
        target_fpr: Target false positive rate (e.g., 0.01 = 1%)

    Returns:
        recall: Recall (TPR) at target FPR
        threshold: Threshold that achieves target FPR

    Note:
        Uses linear interpolation to find exact recall at target FPR,
        avoiding the overshoot problem with argmin(abs(fpr - target)).
    """
    import numpy as np
    from sklearn.metrics import roc_curve

    # Calculate ROC curve
    fpr, tpr, thresholds = roc_curve(y_true, y_scores)

    # Handle edge cases
    if target_fpr <= fpr[0]:
        return tpr[0], thresholds[0] if len(thresholds) > 0 else 1.0
    if target_fpr >= fpr[-1]:
        return tpr[-1], thresholds[-1] if len(thresholds) > len(fpr) - 1 else 0.0

    # Find the largest FPR that doesn't exceed target (conservative approach)
    # This ensures we don't exceed the FPR constraint
    valid_indices = np.where(fpr <= target_fpr)[0]
    if len(valid_indices) == 0:
        return 0.0, 1.0

    # Get the best index that doesn't exceed target FPR
    idx = valid_indices[-1]

    # Linear interpolation for more accurate recall estimate
    if idx < len(fpr) - 1:
        # Interpolate between idx and idx+1
        fpr_low, fpr_high = fpr[idx], fpr[idx + 1]
        tpr_low, tpr_high = tpr[idx], tpr[idx + 1]

        if fpr_high > fpr_low:  # Avoid division by zero
            alpha = (target_fpr - fpr_low) / (fpr_high - fpr_low)
            recall = tpr_low + alpha * (tpr_high - tpr_low)
        else:
            recall = tpr[idx]

        # Interpolate threshold
        if idx < len(thresholds) - 1:
            thresh_low, thresh_high = thresholds[idx], thresholds[idx + 1]
            threshold = thresh_low + alpha * (thresh_high - thresh_low)
        else:
            threshold = thresholds[idx]
    else:
        recall = tpr[idx]
        threshold = thresholds[idx] if idx < len(thresholds) else 0.0

    return recall, threshold

# Example
y_true = [1, 1, 1, 0, 0, 1, 0, 0, ...]  # 100 fraud, 9,900 legitimate
y_scores = [0.98, 0.96, 0.94, ..., 0.22]  # Fraud scores

recall, threshold = recall_at_fpr(y_true, y_scores, target_fpr=0.01)
print(f"Recall@FPR=0.01: {recall:.2f}")      # Output: 0.45
print(f"Threshold: {threshold:.2f}")          # Output: 0.88
```

**Recall@FPR=0.01 = 0.45** — At a 1% false positive rate, we catch 45% of fraudsters.

### When Recall@FPR@k Matters

**Use Recall@FPR@k for:**
1. **Regulatory Compliance**: GDPR, EU AI Act require explanations for blocked transactions
2. **Customer Experience**: Maintaining low false positive rates to avoid customer churn
3. **Cost-Benefit Analysis**: Balancing fraud prevention with customer satisfaction

**Real-World Decision Framework**:

```mermaid
flowchart TD
    start([Business Constraints]) --> fpr[Set Maximum FPR<br/>e.g., FPR ≤ 0.01<br/>Block ≤ 1% legitimate]
    
    fpr --> model[Fraud Model<br/>Score all transactions]
    
    model --> roc[Calculate ROC Curve<br/>TPR vs FPR]
    
    roc --> find[Find Threshold<br/>Where FPR = 0.01]
    
    find --> recall[Measure Recall<br/>At FPR = 0.01]
    
    recall --> decision{Recall Acceptable?}
    
    decision -->|Yes: Recall ≥ 0.60| approve[Approve Model<br/>Deploy to Production]
    decision -->|No: Recall < 0.60| improve[Improve Model<br/>Add features, retrain]
    
    improve --> model
    
    style fpr fill:#e3f2fd,stroke:#1976d2,stroke-width:2px,color:#1a1a1a
    style recall fill:#fce4ec,stroke:#c2185b,stroke-width:2px,color:#1a1a1a
    style approve fill:#c8e6c9,stroke:#388e3c,stroke-width:3px,color:#1a1a1a
```

---

## BORIS-Specific Evaluation

While BOPIS fraud requires real-time detection before pickup, **BORIS (Buy Online, Return In Store) fraud** has distinct evaluation requirements due to its longer detection window and different fraud patterns.

### BORIS Fraud Pattern 1: Wardrobing Detection

**Scenario**: Customers buy items, use them briefly (wear clothing to events, use tools for projects), then return for full refund.

**Dataset Characteristics**:
- **Total returns**: 50,000/month
- **Wardrobing returns**: 2,500 (5% wardrobing rate)
- **Detection features**: Item condition notes, return timing, customer history, item category

**Model Performance for Wardrobing Detection**:

| Threshold | TP | FP | FN | TN | Precision | Recall | F1 |
|-----------|----|----|----|----|-----------|--------|-----|
| 0.90 | 250 | 50 | 2,250 | 47,450 | 0.83 | 0.10 | 0.18 |
| 0.70 | 1,500 | 500 | 1,000 | 47,000 | 0.75 | 0.60 | 0.67 |
| 0.50 | 2,000 | 2,000 | 500 | 45,500 | 0.50 | 0.80 | 0.62 |
| 0.30 | 2,375 | 5,000 | 125 | 42,500 | 0.32 | 0.95 | 0.48 |

**Key Insight**: For wardrobing, **Precision@k is critical** because:
1. Each flagged return requires manual inspection (analyst time)
2. Blocking legitimate returns damages customer relationships
3. Wardrobing loss per item is often lower ($100-500) than BOPIS fraud

**Recommended Operating Point**: Threshold = 0.70 (Precision = 0.75, Recall = 0.60)
- Review 2,000 returns/month
- Catch 1,500 wardrobing cases
- 500 false positives (acceptable for manual review)

```python
# Wardrobing detection evaluation
def evaluate_wardrobing_model(y_true, y_scores, review_capacity=2000):
    """
    Evaluate wardrobing model with review capacity constraint.

    Args:
        y_true: True labels (1 = wardrobing, 0 = legitimate)
        y_scores: Model fraud scores
        review_capacity: Max returns analysts can review per month

    Returns:
        Dictionary with metrics and business impact
    """
    # Sort by score descending
    sorted_indices = sorted(range(len(y_scores)),
                           key=lambda i: y_scores[i],
                           reverse=True)

    # Take top k (review capacity)
    top_k = sorted_indices[:review_capacity]

    # Calculate precision@k
    fraud_in_top_k = sum(y_true[i] for i in top_k)
    precision_at_k = fraud_in_top_k / review_capacity

    # Calculate recall@k
    total_fraud = sum(y_true)
    recall_at_k = fraud_in_top_k / total_fraud if total_fraud > 0 else 0

    # Business impact (assuming $200 avg wardrobing loss)
    avg_loss = 200
    fraud_caught_value = fraud_in_top_k * avg_loss
    fraud_missed_value = (total_fraud - fraud_in_top_k) * avg_loss

    return {
        "precision_at_k": precision_at_k,
        "recall_at_k": recall_at_k,
        "fraud_caught": fraud_in_top_k,
        "fraud_missed": total_fraud - fraud_in_top_k,
        "value_recovered": fraud_caught_value,
        "value_lost": fraud_missed_value,
        "review_capacity": review_capacity
    }
```

### BORIS Fraud Pattern 2: Return Fraud Rings

**Scenario**: Organized groups steal merchandise, then use multiple accomplices to return items across different store locations for gift cards, which are resold.

**Detection Challenge**: Individual returns appear legitimate; fraud emerges from **network patterns**.

**Graph-Based Evaluation**:

```mermaid
flowchart TB
    subgraph "Return Fraud Ring Pattern"
        direction TB
        Thief[Shoplifter<br/>Steals 50 items]
        Mule1[Mule 1<br/>Returns 10 items<br/>Store A]
        Mule2[Mule 2<br/>Returns 15 items<br/>Store B]
        Mule3[Mule 3<br/>Returns 12 items<br/>Store C]
        Mule4[Mule 4<br/>Returns 13 items<br/>Store D]
        GC[Gift Cards<br/>$2,500 total]
        Reseller[Gift Card Reseller<br/>$2,000 cash]
    end

    Thief --> Mule1
    Thief --> Mule2
    Thief --> Mule3
    Thief --> Mule4

    Mule1 --> GC
    Mule2 --> GC
    Mule3 --> GC
    Mule4 --> GC

    GC --> Reseller

    style Thief fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style GC fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
    style Reseller fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
```

**Ring Detection Metrics**:

| Metric | Individual Model | Graph Model | Improvement |
|--------|-----------------|-------------|-------------|
| AUC-ROC | 0.78 | 0.92 | +18% |
| AUC-PR | 0.35 | 0.68 | +94% |
| Precision@100 | 0.45 | 0.82 | +82% |
| Rings Detected | 2/10 | 8/10 | +300% |

**Key Insight**: For fraud rings, **AUC-PR and ring-level recall** matter more than individual transaction metrics.

```python
def evaluate_ring_detection(rings_true, rings_predicted, threshold=0.5):
    """
    Evaluate fraud ring detection at the ring level (not individual transactions).

    Args:
        rings_true: List of true ring labels (1 = fraud ring, 0 = legitimate cluster)
        rings_predicted: List of ring fraud scores
        threshold: Decision threshold for ring classification

    Returns:
        Ring-level precision, recall, F1
    """
    # Classify rings
    ring_predictions = [1 if score >= threshold else 0 for score in rings_predicted]

    # Ring-level metrics
    tp = sum(1 for t, p in zip(rings_true, ring_predictions) if t == 1 and p == 1)
    fp = sum(1 for t, p in zip(rings_true, ring_predictions) if t == 0 and p == 1)
    fn = sum(1 for t, p in zip(rings_true, ring_predictions) if t == 1 and p == 0)

    precision = tp / (tp + fp) if (tp + fp) > 0 else 0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0
    f1 = 2 * precision * recall / (precision + recall) if (precision + recall) > 0 else 0

    return {
        "ring_precision": precision,
        "ring_recall": recall,
        "ring_f1": f1,
        "rings_caught": tp,
        "rings_missed": fn,
        "false_alarms": fp
    }
```

### BORIS Fraud Pattern 3: Refund Method Exploitation

**Scenario**: Fraudsters exploit return policies to convert merchandise → store credit → gift cards → cash (money laundering through returns).

**Model Evaluation Focus**: **Recall@FPR** is critical because:
1. Each successful exploitation enables further fraud
2. Regulatory (AML) implications require high catch rates
3. Customer friction (blocking legitimate returns) must be minimized

**Refund Method Exploitation Detection**:

| Refund Method | Fraud Rate | Model Recall@FPR=0.02 | Target |
|---------------|------------|----------------------|--------|
| Original Payment | 1.5% | 0.72 | ≥0.70 |
| Store Credit | 4.2% | 0.65 | ≥0.60 |
| Gift Card | 8.5% | 0.58 | ≥0.70 |
| Cash (no receipt) | 15.0% | 0.45 | ≥0.80 |

**Key Insight**: Different refund methods require **different recall targets** based on fraud risk.

```mermaid
flowchart LR
    subgraph "Refund Method Risk Tiers"
        direction TB
        Low[Low Risk<br/>Original Payment<br/>FPR target: 2%<br/>Recall target: 70%]
        Medium[Medium Risk<br/>Store Credit<br/>FPR target: 3%<br/>Recall target: 60%]
        High[High Risk<br/>Gift Card<br/>FPR target: 5%<br/>Recall target: 70%]
        VeryHigh[Very High Risk<br/>Cash/No Receipt<br/>FPR target: 10%<br/>Recall target: 80%]
    end

    Low --> Medium --> High --> VeryHigh

    style Low fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style Medium fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
    style High fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style VeryHigh fill:#ffcdd2,stroke:#d32f2f,stroke-width:3px,color:#1a1a1a
```

### BORIS vs. BOPIS: Metric Selection Summary

| Fraud Type | Primary Metric | Secondary Metric | Rationale |
|------------|---------------|------------------|-----------|
| **BOPIS: Stolen Card** | Recall@FPR=0.01 | Precision@50 | Must catch before pickup; tight time window |
| **BOPIS: Account Takeover** | Recall@FPR=0.005 | AUC-PR | High-value accounts; low FPR tolerance |
| **BOPIS: Mule Network** | Ring-level Recall | AUC-ROC | Network detection; ranking across accounts |
| **BORIS: Wardrobing** | Precision@k | Recall@FPR=0.05 | Manual review; moderate FPR acceptable |
| **BORIS: Return Rings** | Ring-level Recall | AUC-PR | Network detection; rare positive class |
| **BORIS: Refund Exploit** | Recall@FPR (tiered) | Precision@k | Risk-based FPR; regulatory compliance |

---

## Cost-Sensitive Evaluation

Traditional metrics (AUC, precision, recall) treat all errors equally. In fraud detection, **false negatives (missed fraud) and false positives (blocked legitimate customers) have very different costs**.

### The Cost Matrix

```mermaid
flowchart TB
    subgraph "Cost Matrix for BOPIS/BORIS Fraud"
        direction TB

        subgraph "Prediction: Fraud"
            TP_Cost[True Positive<br/>Fraud Blocked<br/>Cost: $0<br/>Benefit: Avg fraud loss saved]
            FP_Cost[False Positive<br/>Legitimate Blocked<br/>Cost: Customer friction<br/>+ Review time<br/>+ Potential churn]
        end

        subgraph "Prediction: Legitimate"
            FN_Cost[False Negative<br/>Fraud Approved<br/>Cost: Full fraud loss<br/>+ Chargeback fees<br/>+ Reputation damage]
            TN_Cost[True Negative<br/>Legitimate Approved<br/>Cost: $0<br/>Benefit: Customer satisfaction]
        end
    end

    style TP_Cost fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style TN_Cost fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style FP_Cost fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
    style FN_Cost fill:#ffcdd2,stroke:#d32f2f,stroke-width:3px,color:#1a1a1a
```

### Expected Loss Calculation

**Formula**:
```
Expected Loss = (FN × C_FN) + (FP × C_FP)
```

Where:
- **C_FN** = Cost of false negative (missed fraud) = Avg fraud loss + chargeback fee
- **C_FP** = Cost of false positive (blocked legitimate) = Review cost + customer friction cost

**BOPIS Cost Example**:

| Cost Component | BOPIS Value | BORIS Value |
|----------------|-------------|-------------|
| Avg Fraud Loss (C_FN base) | $400 | $200 |
| Chargeback Fee | $25 | N/A |
| Review Cost per Transaction | $5 | $5 |
| Customer Friction Cost | $50 | $20 |
| **Total C_FN** | **$425** | **$200** |
| **Total C_FP** | **$55** | **$25** |
| **C_FN / C_FP Ratio** | **7.7x** | **8x** |

**Key Insight**: False negatives are **7-8x more costly** than false positives. This justifies accepting higher FPR to improve recall.

### Cost-Weighted Metric: Expected Loss at Threshold

```python
def expected_loss_at_threshold(y_true, y_scores, threshold, c_fn=425, c_fp=55):
    """
    Calculate expected loss at a given threshold.

    Args:
        y_true: True labels (1 = fraud, 0 = legitimate)
        y_scores: Model fraud scores
        threshold: Decision threshold
        c_fn: Cost of false negative (missed fraud)
        c_fp: Cost of false positive (blocked legitimate)

    Returns:
        Expected loss and component breakdown
    """
    # Classify at threshold
    predictions = [1 if score >= threshold else 0 for score in y_scores]

    # Count outcomes
    fn = sum(1 for t, p in zip(y_true, predictions) if t == 1 and p == 0)
    fp = sum(1 for t, p in zip(y_true, predictions) if t == 0 and p == 1)

    # Calculate expected loss
    loss_fn = fn * c_fn
    loss_fp = fp * c_fp
    total_loss = loss_fn + loss_fp

    return {
        "threshold": threshold,
        "false_negatives": fn,
        "false_positives": fp,
        "loss_from_fn": loss_fn,
        "loss_from_fp": loss_fp,
        "total_expected_loss": total_loss,
        "cost_ratio": c_fn / c_fp
    }

# Example: Find optimal threshold by minimizing expected loss
def find_optimal_threshold(y_true, y_scores, c_fn=425, c_fp=55, thresholds=None):
    """
    Find threshold that minimizes expected loss.
    """
    if thresholds is None:
        thresholds = [i/100 for i in range(5, 96, 5)]

    results = []
    for t in thresholds:
        loss = expected_loss_at_threshold(y_true, y_scores, t, c_fn, c_fp)
        results.append(loss)

    # Find minimum loss threshold
    optimal = min(results, key=lambda x: x["total_expected_loss"])
    return optimal, results
```

### Cost-Sensitive Model Comparison

**Scenario**: Comparing two BOPIS fraud models

| Model | AUC-ROC | AUC-PR | Expected Loss/Month |
|-------|---------|--------|---------------------|
| Model A (XGBoost) | 0.94 | 0.58 | $127,000 |
| Model B (GraphSAGE) | 0.92 | 0.65 | $98,000 |

**Key Insight**: Model B has **lower AUC-ROC** but **lower expected loss** due to better precision on the fraud class. **Always evaluate with cost-weighted metrics for production decisions**.

---

## Threshold Selection Workflow

Metrics like AUC-ROC and AUC-PR are threshold-agnostic. In production, you must **select a specific operating threshold**. Here's a systematic workflow.

### Step 1: Define Business Constraints

```mermaid
flowchart TD
    start([Business Requirements]) --> q1{FPR Constraint?}

    q1 -->|Yes: Max FPR| constraint1[Set FPR ≤ X%<br/>e.g., Block ≤ 1% legitimate]
    q1 -->|No| q2{Review Capacity?}

    q2 -->|Yes: Limited analysts| constraint2[Set top-k<br/>e.g., Review top 100/day]
    q2 -->|No| q3{Cost Ratio Known?}

    q3 -->|Yes| constraint3[Minimize Expected Loss<br/>Use cost-weighted optimization]
    q3 -->|No| constraint4[Use F1-optimal threshold<br/>Balance precision/recall]

    constraint1 --> select[Select Threshold]
    constraint2 --> select
    constraint3 --> select
    constraint4 --> select

    style constraint1 fill:#e3f2fd,stroke:#1976d2,stroke-width:2px,color:#1a1a1a
    style constraint2 fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#1a1a1a
    style constraint3 fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style constraint4 fill:#fce4ec,stroke:#c2185b,stroke-width:2px,color:#1a1a1a
```

### Step 2: Generate Threshold Candidates

```python
from sklearn.metrics import precision_recall_curve, roc_curve

def generate_threshold_analysis(y_true, y_scores, c_fn=425, c_fp=55):
    """
    Generate comprehensive threshold analysis for decision-making.
    """
    # Get unique thresholds from ROC and PR curves
    fpr, tpr, roc_thresholds = roc_curve(y_true, y_scores)
    precision, recall, pr_thresholds = precision_recall_curve(y_true, y_scores)

    results = []
    for threshold in sorted(set(roc_thresholds) | set(pr_thresholds)):
        if threshold < 0.05 or threshold > 0.95:
            continue

        # Calculate all metrics at this threshold
        predictions = [1 if s >= threshold else 0 for s in y_scores]

        tp = sum(1 for t, p in zip(y_true, predictions) if t == 1 and p == 1)
        fp = sum(1 for t, p in zip(y_true, predictions) if t == 0 and p == 1)
        fn = sum(1 for t, p in zip(y_true, predictions) if t == 1 and p == 0)
        tn = sum(1 for t, p in zip(y_true, predictions) if t == 0 and p == 0)

        prec = tp / (tp + fp) if (tp + fp) > 0 else 0
        rec = tp / (tp + fn) if (tp + fn) > 0 else 0
        fpr_val = fp / (fp + tn) if (fp + tn) > 0 else 0
        f1 = 2 * prec * rec / (prec + rec) if (prec + rec) > 0 else 0
        expected_loss = fn * c_fn + fp * c_fp

        results.append({
            "threshold": round(threshold, 3),
            "precision": round(prec, 3),
            "recall": round(rec, 3),
            "fpr": round(fpr_val, 4),
            "f1": round(f1, 3),
            "expected_loss": expected_loss,
            "flagged_count": tp + fp,
            "fraud_caught": tp,
            "fraud_missed": fn
        })

    return sorted(results, key=lambda x: x["threshold"])
```

### Step 3: Select Operating Point

**Decision Table for BOPIS**:

| Constraint | Threshold Selection Method | Example |
|------------|---------------------------|---------|
| **FPR ≤ 1%** | Find threshold where FPR = 0.01 | t = 0.88, Recall = 0.45 |
| **Review ≤ 100/day** | Find threshold giving top-100 | t = 0.75, Precision@100 = 0.82 |
| **Minimize Loss** | Find threshold minimizing expected loss | t = 0.65, Loss = $98K |
| **Balance (no constraint)** | Find F1-optimal threshold | t = 0.70, F1 = 0.72 |

### Step 4: Implement Multi-Threshold Strategy (Advanced)

In production, many fraud systems use **multiple thresholds** for different actions:

```mermaid
flowchart LR
    Score[Transaction Score] --> t1{Score ≥ 0.90?}

    t1 -->|Yes| block[🛑 AUTO-BLOCK<br/>High confidence fraud<br/>No review needed]
    t1 -->|No| t2{Score ≥ 0.60?}

    t2 -->|Yes| review[🔍 MANUAL REVIEW<br/>Queue for analyst<br/>Hold transaction]
    t2 -->|No| t3{Score ≥ 0.30?}

    t3 -->|Yes| monitor[👁️ MONITOR<br/>Approve but flag<br/>Post-hoc review]
    t3 -->|No| approve[✅ AUTO-APPROVE<br/>Low risk<br/>No action]

    style block fill:#ffcdd2,stroke:#d32f2f,stroke-width:3px,color:#1a1a1a
    style review fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
    style monitor fill:#e3f2fd,stroke:#1976d2,stroke-width:2px,color:#1a1a1a
    style approve fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
```

**Multi-Threshold Configuration**:

| Action | Threshold Range | Expected Precision | Volume |
|--------|----------------|-------------------|--------|
| Auto-Block | ≥ 0.90 | >95% | 0.5% of transactions |
| Manual Review | 0.60 - 0.90 | 70-95% | 3% of transactions |
| Monitor | 0.30 - 0.60 | 30-70% | 10% of transactions |
| Auto-Approve | < 0.30 | <30% | 86.5% of transactions |

---

## Operational Constraints

### BOPIS: Time-Critical Detection

**The Pickup Window Problem**:

```mermaid
flowchart LR
    subgraph "BOPIS Timeline"
        direction LR
        Order[Order Placed<br/>t = 0] --> Ready[Order Ready<br/>t = 30min]
        Ready --> Pickup[Customer Pickup<br/>t = 2-4 hours]
        Pickup --> Loss[If Fraud:<br/>Merchandise Lost]
    end

    subgraph "Detection Window"
        direction TB
        RealTime[Real-time Scoring<br/>t < 1 second<br/>Block high-risk orders]
        Batch[Batch Review<br/>t = 15-30 min<br/>Flag for manual review]
        PostHoc[Post-hoc Analysis<br/>t > 4 hours<br/>Too late for BOPIS]
    end

    Order --> RealTime
    Ready --> Batch

    style RealTime fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style Batch fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
    style PostHoc fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style Loss fill:#ffcdd2,stroke:#d32f2f,stroke-width:3px,color:#1a1a1a
```

**Operational Metrics for BOPIS**:

| Metric | Target | Rationale |
|--------|--------|-----------|
| **Scoring Latency (p99)** | < 200ms | Real-time checkout experience |
| **Review Queue Processing** | < 30 min | Before order ready |
| **Analyst Capacity** | 50-100 reviews/hour | Peak demand coverage |
| **False Positive Resolution** | < 15 min | Customer waiting at store |

### BORIS: Review-Centric Operations

**The Return Window Advantage**:

BORIS fraud has a longer detection window (days to weeks), allowing:
1. **Batch processing**: Score returns overnight, review next day
2. **Multi-stage review**: Automated → Analyst → Manager escalation
3. **Post-refund recovery**: Flag suspicious patterns for investigation

**Operational Metrics for BORIS**:

| Metric | Target | Rationale |
|--------|--------|-----------|
| **Batch Scoring Completion** | < 4 hours | Overnight processing |
| **Review Queue Age** | < 24 hours | Timely investigation |
| **Analyst Reviews/Day** | 100-200 | Return volume typically lower than BOPIS |
| **Investigation Close Rate** | < 7 days | Regulatory compliance |

### Capacity Planning Formula

```python
def calculate_review_capacity_needed(
    daily_transactions: int,
    fraud_rate: float,
    target_recall: float,
    target_precision_at_k: float
) -> dict:
    """
    Calculate analyst capacity needed to achieve target metrics.

    Args:
        daily_transactions: Number of transactions per day
        fraud_rate: Expected fraud rate (e.g., 0.01 for 1%)
        target_recall: Target recall (e.g., 0.70 for 70%)
        target_precision_at_k: Expected precision at review capacity

    Returns:
        Capacity requirements and expected outcomes
    """
    # Calculate fraud volume
    daily_fraud = daily_transactions * fraud_rate

    # Fraud to catch at target recall
    fraud_to_catch = daily_fraud * target_recall

    # Reviews needed (given precision@k)
    reviews_needed = fraud_to_catch / target_precision_at_k

    # Analyst capacity (assuming 10 reviews/hour, 8 hours/day)
    reviews_per_analyst_per_day = 10 * 8
    analysts_needed = reviews_needed / reviews_per_analyst_per_day

    return {
        "daily_transactions": daily_transactions,
        "daily_fraud_expected": round(daily_fraud),
        "fraud_to_catch": round(fraud_to_catch),
        "reviews_needed": round(reviews_needed),
        "analysts_needed": round(analysts_needed, 1),
        "reviews_per_analyst": reviews_per_analyst_per_day
    }

# Example: BOPIS capacity planning
bopis_capacity = calculate_review_capacity_needed(
    daily_transactions=10000,
    fraud_rate=0.015,
    target_recall=0.70,
    target_precision_at_k=0.75
)
# Output: {'daily_fraud_expected': 150, 'fraud_to_catch': 105,
#          'reviews_needed': 140, 'analysts_needed': 1.8}
```

---

## Real-World Decision Framework

### Combining All Metrics

In production, you need to consider all metrics together:

```mermaid
flowchart TB
    subgraph "Model Evaluation"
        direction TB
        AUCROC["AUC-ROC<br/>Ranking Quality<br/>Target: &gt;0.95"]
        AUCPR["AUC-PR<br/>Rare Class Performance<br/>Target: &gt;0.50"]
        PrecK["Precision@100<br/>Analyst Accuracy<br/>Target: &gt;0.70"]
        RecFPR["Recall@FPR=0.01<br/>Catch Rate at 1% FPR<br/>Target: &gt;0.60"]
    end
    
    subgraph "Business Metrics"
        direction TB
        Cost[Cost Analysis<br/>False Positive Cost<br/>False Negative Cost]
        Capacity[Analyst Capacity<br/>Reviews per day]
        Compliance[Regulatory Compliance<br/>FPR constraints]
    end
    
    subgraph "Decision"
        direction TB
        Deploy{All Metrics Pass?}
        Deploy -->|Yes| Production[Deploy to Production]
        Deploy -->|No| Retrain[Retrain Model<br/>Add Features]
    end
    
    AUCROC --> Deploy
    AUCPR --> Deploy
    PrecK --> Deploy
    RecFPR --> Deploy
    
    Cost --> Deploy
    Capacity --> Deploy
    Compliance --> Deploy
    
    Retrain --> AUCROC
    
    style Deploy fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#1a1a1a
    style Production fill:#c8e6c9,stroke:#388e3c,stroke-width:3px,color:#1a1a1a
```

### BOPIS/BORIS Fraud Detection Checklist

**Model Selection Phase**:
- [ ] **AUC-ROC > 0.95**: Model ranks fraudsters above legitimate customers
- [ ] **AUC-PR > 0.50**: Model performs well on rare fraud class (better than baseline 0.01)

**Production Deployment Phase**:
- [ ] **Precision@100 > 0.70**: Of top 100 reviewed, at least 70 are fraud (analyst efficiency)
- [ ] **Recall@FPR=0.01 > 0.60**: At 1% false positive rate, catch at least 60% of fraudsters

**Ongoing Monitoring**:
- [ ] Monitor precision@k weekly (analyst feedback)
- [ ] Monitor recall@FPR=0.01 monthly (customer satisfaction)
- [ ] Retrain if metrics degrade (concept drift)

---

## Visual Comparison Guide

### Metric Comparison Matrix

| Metric | What It Answers | BOPIS Use Case | Target Value |
|--------|----------------|----------------|--------------|
| **AUC-ROC** | "Can we rank fraudsters above legitimate?" | Model selection, comparing algorithms | >0.95 |
| **AUC-PR** | "How well do we detect rare fraud?" | Class imbalance scenarios | >0.50 |
| **Precision@k** | "Of k reviewed, how many are fraud?" | Analyst workload optimization | >0.70 (k=100) |
| **Recall@FPR@k** | "At fixed FPR, how many do we catch?" | Customer experience, compliance | >0.60 (FPR=0.01) |

### Decision Tree: Which Metric to Use?

```mermaid
flowchart TD
    start([Evaluating Fraud Model]) --> question1{Comparing Models?}
    
    question1 -->|Yes| aucroc[Use AUC-ROC<br/>Ranking quality]
    question1 -->|No| question2{Class Imbalanced?}
    
    question2 -->|Yes: 1% fraud| aucpr[Use AUC-PR<br/>Rare class performance]
    question2 -->|No: 50/50| aucroc
    
    aucroc --> question3{Analyst Capacity Limited?}
    aucpr --> question3
    
    question3 -->|Yes: 100 reviews/day| preck["Use Precision@100<br/>Analyst efficiency"]
    question3 -->|No| question4{FPR Constraint?}
    
    question4 -->|Yes: FPR ≤ 1%| recfpr["Use Recall@FPR=0.01<br/>Compliance, customer experience"]
    question4 -->|No| question5{Production Deployment?}
    
    question5 -->|Yes| all[Use All Metrics<br/>Comprehensive evaluation]
    question5 -->|No| aucpr
    
    style aucroc fill:#e3f2fd,stroke:#1976d2,stroke-width:2px,color:#1a1a1a
    style aucpr fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#1a1a1a
    style preck fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style recfpr fill:#fce4ec,stroke:#c2185b,stroke-width:2px,color:#1a1a1a
    style all fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#1a1a1a
```

### Real-World Example: Complete Evaluation

**Scenario**: Evaluating a new GraphSAGE model for BOPIS fraud detection.

**Dataset**: 100,000 BOPIS transactions, 1,000 fraud (1% fraud rate)

**Results**:

| Metric | Value | Target | Status |
|--------|-------|--------|--------|
| AUC-ROC | 0.96 | >0.95 | ✅ Pass |
| AUC-PR | 0.68 | >0.50 | ✅ Pass |
| Precision@100 | 0.82 | >0.70 | ✅ Pass |
| Recall@FPR=0.01 | 0.55 | >0.60 | ⚠️ Below Target |

**Analysis**:

```mermaid
flowchart LR
    subgraph "Model Strengths"
        direction TB
        S1[Excellent Ranking<br/>AUC-ROC = 0.96]
        S2[Good Rare Class Performance<br/>AUC-PR = 0.68]
        S3["High Analyst Efficiency<br/>Precision@100 = 0.82"]
    end
    
    subgraph "Model Weakness"
        direction TB
        W1["Low Recall at 1% FPR<br/>Recall@FPR=0.01 = 0.55<br/>Target: &gt;0.60"]
    end
    
    subgraph "Recommendation"
        direction TB
        R1["Deploy with Monitoring<br/>Track Recall@FPR=0.01<br/>Consider feature engineering"]
    end
    
    S1 --> R1
    S2 --> R1
    S3 --> R1
    W1 --> R1
    
    style S1 fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style S2 fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style S3 fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style W1 fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
    style R1 fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#1a1a1a
```

**Decision**: Deploy model, but monitor Recall@FPR=0.01 closely. Consider adding graph features to improve recall at low false positive rates.

---

## Summary

### Key Takeaways

1. **AUC-ROC**: Measures ranking quality—use for model selection and algorithm comparison
2. **AUC-PR**: Measures rare class performance—use for imbalanced datasets (fraud detection)
3. **Precision@k**: Measures analyst efficiency—use when review capacity is limited
4. **Recall@FPR@k**: Measures catch rate at fixed false positive rate—use for compliance and customer experience

### BOPIS/BORIS Fraud Detection Targets

| Metric | Target | Rationale | Industry Benchmark |
|--------|--------|-----------|-------------------|
| **AUC-ROC** | >0.95 | Excellent ranking quality ensures fraudsters consistently score higher than legitimate customers | Top-tier fraud systems: 0.95-0.99 (Stripe, PayPal benchmarks) |
| **AUC-PR** | >0.50 | Must significantly outperform random baseline (0.01 for 1% fraud rate); 0.50 = 50x improvement | Industry average: 0.40-0.65 depending on fraud type |
| **Precision@100** | >0.70 | Analyst efficiency: reviewing 100 cases/day, 70+ should be true fraud to justify cost | Manual review cost: $5-15/case; 70% precision = $7-21 cost per fraud caught |
| **Recall@FPR=0.01** | >0.60 | Customer experience: blocking >1% legitimate creates unacceptable churn (est. 2-5% customers lost per blocked transaction) | Regulatory guidance: CFPB suggests <2% legitimate block rate for payment systems |

**Why These Specific Targets?**

1. **AUC-ROC > 0.95**: Based on competitive benchmarking with leading fraud detection vendors. Models below 0.90 AUC-ROC typically fail to provide meaningful lift over rule-based systems.

2. **AUC-PR > 0.50**: For a 1% fraud rate, baseline AUC-PR = 0.01. A target of 0.50 means the model concentrates fraud cases 50x more effectively than random selection. This is the minimum viable performance for production deployment.

3. **Precision@100 > 0.70**: Derived from analyst cost economics:
   - Average analyst salary: $60K/year → $0.50/minute
   - Average review time: 5-10 minutes/case
   - Review cost: $2.50-5.00/case
   - At 70% precision: Cost per fraud caught = $3.50-7.00
   - At 50% precision: Cost per fraud caught = $5.00-10.00 (often exceeds fraud loss recovery)

4. **Recall@FPR=0.01 > 0.60**: Based on customer lifetime value analysis:
   - Average customer LTV: $500-2000
   - Blocking legitimate customer: 10-30% chance of permanent churn
   - Expected loss per false positive: $50-600
   - At 1% FPR with 10K daily transactions: 99 false positives = $5K-60K daily friction cost
   - 60% recall at 1% FPR balances fraud prevention with customer retention

**BOPIS-Specific Adjustments**:

| Scenario | Metric Adjustment | Rationale |
|----------|------------------|-----------|
| High-value electronics (>$500) | Recall@FPR=0.005 > 0.50 | Lower FPR tolerance for expensive items |
| Holiday rush (Black Friday) | Precision@k > 0.80 | Reduced analyst capacity; prioritize accuracy |
| New customer segments | AUC-PR > 0.40 (relaxed) | Less training data; accept lower initial performance |

**BORIS-Specific Adjustments**:

| Scenario | Metric Adjustment | Rationale |
|----------|------------------|-----------|
| High-return categories (apparel) | Recall@FPR=0.05 > 0.70 | Higher FPR acceptable; wardrobing is prevalent |
| Gift card returns | Recall@FPR=0.02 > 0.80 | AML compliance requires high catch rate |
| No-receipt returns | Precision@50 > 0.85 | Low volume, high risk; manual review all flagged |

### Next Steps

1. **Implement Metrics**: Add evaluation metrics to your fraud detection pipeline
2. **Set Baselines**: Measure current model performance
3. **Define Targets**: Set business-aligned targets for each metric
4. **Monitor Continuously**: Track metrics in production to detect model drift

---

*This guide provides a comprehensive understanding of evaluation metrics for BOPIS/BORIS fraud detection, with real-world examples and visual diagrams to aid comprehension.*
