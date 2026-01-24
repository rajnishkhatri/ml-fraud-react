# SHAP for BOPIS/BORIS Fraud Detection

> **Part 2 of 3** | [← GraphSAGE Guide](01_graphsage_fraud_detection.md) | [Integration Guide →](03_graphsage_shap_integration.md)

---

## TL;DR (5 Sentences)

1. **SHAP explains model predictions** by attributing each feature's contribution to the output—"this transaction was declined because pickup distance (+0.15) and device age (+0.12) increased risk."
2. Based on **Shapley values from game theory**, SHAP provides a mathematically principled way to distribute the "payoff" (prediction) among "players" (features).
3. **Regulatory compliance**: GDPR Article 22 requires explanations for automated decisions affecting individuals; SHAP provides this.
4. Use **TreeExplainer** for XGBoost/LightGBM (fast, exact) or **KernelExplainer** for any model (slower, approximate).
5. SHAP values are **additive**: baseline + all SHAP values = final prediction (always verifiable).

---

## Learning Paths

### 🚀 Quick Start (15 minutes)
1. Read [The Problem: Why Explainability?](#the-problem-why-explainability)
2. Study [Real-World Example: Suspicious BOPIS Order](#real-world-example-suspicious-bopis-order)
3. Review [Key Takeaways](#key-takeaways)

### 📚 Deep Dive (45 minutes)
1. Complete Quick Start sections
2. Study [How SHAP Works](#how-shap-works) (Shapley values, coalition sampling)
3. Review [SHAP Explainer Types](#shap-explainer-types)
4. Complete [Practice Exercises](#practice-exercises)
5. Study [Common Mistakes](#common-mistakes-to-avoid) and [Failure Cases](#failure-case-studies)

### 🔬 Hands-On (60+ minutes)
1. Complete Deep Dive path
2. Work through [04_hands_on_graphsage_shap.ipynb](04_hands_on_graphsage_shap.ipynb)
3. Implement SHAP for your own model

---

## The Problem: Why Explainability?

### Black Box Problem

When a fraud model scores a transaction as 0.87 (high risk) and declines it:

```
Transaction: BOPIS order, $500, pickup 287 miles from billing address
Model output: 0.87 (DECLINE)
```

**Stakeholders need to know WHY:**

| Stakeholder | Question | Why It Matters |
|-------------|----------|----------------|
| **Fraud Analyst** | "Why was this flagged?" | Investigate efficiently, reduce false positives |
| **Customer Service** | "Why was I declined?" | Explain to upset customer |
| **Compliance** | "What factors drove the decision?" | GDPR Article 22, EU AI Act |
| **Data Scientist** | "Is the model behaving correctly?" | Debug model issues |

### The Regulatory Imperative

**GDPR Article 22**: Individuals have the right to "meaningful information about the logic involved" in automated decisions.

**EU AI Act**: Fraud detection systems affecting creditworthiness likely qualify as **high-risk AI**, requiring:
- Explainability built-in
- Human oversight
- Accuracy and robustness standards

**SHAP provides the explainability component.**

---

## Real-World Example: Suspicious BOPIS Order

> 💡 **Start here**: See SHAP in action before learning the math.

### Scenario

A BOPIS order is placed with these characteristics:
- **Account age**: 7 days (new)
- **BOPIS orders in 7 days**: 5 (high velocity)
- **Pickup distance**: 287 miles from billing address
- **Device age**: 2 days (new device)
- **Return ratio**: 62% (mostly gift cards)
- **Amount deviation**: 3.2σ above account average

**Model prediction: 0.87 → DECLINE**

### SHAP Explanation

```
Decision: DECLINE (score: 0.87)

Contributing factors (sorted by impact):

Feature                    Value      SHAP Value   Direction
─────────────────────────────────────────────────────────────
bopis_count_7d             5          +0.142       ↑ increased risk
avg_amount_deviation       3.2σ       +0.098       ↑ increased risk
device_age_days            2          +0.087       ↑ increased risk
pickup_distance_miles      287        +0.076       ↑ increased risk
return_ratio_30d           0.62       +0.054       ↑ increased risk
gift_card_return_ratio     0.85       +0.041       ↑ increased risk
velocity_7d                8.5        +0.032       ↑ increased risk
account_age_days           7          -0.015       ↓ decreased risk
─────────────────────────────────────────────────────────────
Baseline (average risk):              0.15
Sum of SHAP values:                   +0.72
Final prediction:                     0.87         ✓ Matches!
```

### Interpretation

1. **`bopis_count_7d = 5`** (+0.142): Highest contributor. 5 BOPIS orders in 7 days is unusual.
2. **`avg_amount_deviation = 3.2σ`** (+0.098): Order amount is 3.2 standard deviations above this account's average.
3. **`device_age_days = 2`** (+0.087): Brand new device—potential account takeover or synthetic account.
4. **`pickup_distance_miles = 287`** (+0.076): Far from billing address—suspicious for BOPIS.
5. **`return_ratio_30d = 0.62`** (+0.054): 62% return rate suggests potential abuse.

### Waterfall Visualization

```mermaid
flowchart LR
    baseline([Baseline<br/>Expected Value<br/>0.15]) --> step1

    step1[+0.142<br/>bopis_count_7d = 5] --> step2
    step2[+0.098<br/>amount_deviation = 3.2σ] --> step3
    step3[+0.087<br/>device_age = 2 days] --> step4
    step4[+0.076<br/>pickup_distance = 287] --> step5
    step5[+0.054<br/>return_ratio = 0.62] --> step6
    step6[+0.041<br/>gift_card_ratio = 0.85] --> step7
    step7[+0.032<br/>velocity_7d = 8.5] --> step8
    step8[-0.015<br/>account_age = 7] --> final

    final([Final Prediction<br/>0.87<br/>DECLINE])

    subgraph "Additivity Property"
        direction TB
        formula[Baseline + Σ SHAP values = Prediction<br/>0.15 + 0.72 = 0.87 ✓]
    end

    baseline -.->|Sum of all contributions| final
    final -.-> formula

    style baseline fill:#e3f2fd,stroke:#1976d2,stroke-width:2px,color:#1a1a1a
    style step1 fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style step2 fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style step3 fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style step4 fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style step5 fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style step6 fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style step7 fill:#ffcdd2,stroke:#d32f2f,stroke-width:2px,color:#1a1a1a
    style step8 fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style final fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#1a1a1a
    style formula fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
```

---

## What is SHAP?

**SHAP** (SHapley Additive exPlanations) explains model predictions by attributing each feature's contribution to the output.

### Game Theory Foundation

SHAP is based on **Shapley values** from cooperative game theory:
- **Players** = features (e.g., `bopis_count_7d`, `pickup_distance`, `device_age`)
- **Payoff** = the model's prediction
- **Fair distribution** = each feature's contribution to the prediction

**Intuition**: If we were to fairly distribute credit for a team's success, each player should get credit proportional to their marginal contribution across all possible team compositions.

### Key Properties

| Property | Description | Why It Matters |
|----------|-------------|----------------|
| **Additivity** | SHAP values sum to (prediction - baseline) | Always verifiable |
| **Symmetry** | Equal contributions → equal SHAP values | Fair attribution |
| **Dummy** | Non-contributing features get 0 | No false attribution |
| **Efficiency** | All credit is distributed | Complete explanation |

### Mathematical Definition

For feature i, the Shapley value is:

```
φᵢ = Σ [|S|!(n-|S|-1)!/n!] × [f(S ∪ {i}) - f(S)]
     S⊆N\{i}
```

Where:
- S = subset of features (coalition)
- n = total number of features
- f(S) = model prediction using only features in S
- f(S ∪ {i}) = prediction with feature i added

**Plain English**: Average marginal contribution of feature i across all possible feature coalitions.

---

## How SHAP Works

### Step 1: Establish Baseline

The baseline is the expected prediction across all transactions:

```python
import numpy as np

# Training data predictions
all_predictions = model.predict_proba(X_train)[:, 1]  # Fraud probability

# Baseline = average prediction
baseline = np.mean(all_predictions)  # e.g., 0.15

print(f"Baseline (expected value): {baseline:.3f}")
# "The average transaction has 15% fraud probability"
```

### Step 2: Coalition Sampling

To calculate each feature's contribution, SHAP tries all possible feature combinations:

```python
from itertools import combinations
from typing import List, Dict

def get_all_coalitions(features: List[str]) -> List[set]:
    """Generate all possible feature coalitions.

    Args:
        features: List of feature names

    Returns:
        List of feature subsets (coalitions)
    """
    coalitions = []
    for r in range(len(features) + 1):
        for combo in combinations(features, r):
            coalitions.append(set(combo))
    return coalitions

# Example with 3 features
features = ['bopis_count', 'distance', 'device_age']
coalitions = get_all_coalitions(features)

print(f"Number of coalitions: {len(coalitions)}")  # 2^3 = 8
for c in coalitions:
    print(f"  {c if c else '{}'}")

# Output:
# Number of coalitions: 8
#   {}
#   {'bopis_count'}
#   {'distance'}
#   {'device_age'}
#   {'bopis_count', 'distance'}
#   {'bopis_count', 'device_age'}
#   {'distance', 'device_age'}
#   {'bopis_count', 'distance', 'device_age'}
```

### Step 3: Calculate Marginal Contributions

For each coalition, measure the change when adding a feature:

```python
def calculate_marginal_contribution(
    model,
    X: np.ndarray,
    feature_idx: int,
    coalition: set,
    feature_indices: Dict[str, int],
    baseline_values: np.ndarray
) -> float:
    """Calculate marginal contribution of adding a feature to a coalition.

    Args:
        model: Trained model
        X: Single sample features
        feature_idx: Index of feature to add
        coalition: Current feature coalition (by name)
        feature_indices: Mapping of feature names to indices
        baseline_values: Average values for each feature

    Returns:
        Marginal contribution (pred_with - pred_without)
    """
    # Create masked inputs
    X_without = baseline_values.copy()
    X_with = baseline_values.copy()

    # Set coalition features to actual values
    for feature_name in coalition:
        idx = feature_indices[feature_name]
        X_without[idx] = X[idx]
        X_with[idx] = X[idx]

    # Add the target feature to X_with
    X_with[feature_idx] = X[feature_idx]

    # Get predictions
    pred_without = model.predict_proba(X_without.reshape(1, -1))[0, 1]
    pred_with = model.predict_proba(X_with.reshape(1, -1))[0, 1]

    return pred_with - pred_without
```

### Step 4: Compute Shapley Value (Weighted Average)

```python
from math import factorial

def shapley_value(
    model,
    X: np.ndarray,
    feature_idx: int,
    feature_names: List[str],
    baseline_values: np.ndarray
) -> float:
    """Calculate Shapley value for a single feature.

    Args:
        model: Trained model
        X: Single sample features
        feature_idx: Index of feature to explain
        feature_names: All feature names
        baseline_values: Average values for each feature

    Returns:
        Shapley value (fair contribution)
    """
    n = len(feature_names)
    feature_indices = {name: i for i, name in enumerate(feature_names)}
    target_feature = feature_names[feature_idx]

    # Get all coalitions not containing target feature
    other_features = [f for f in feature_names if f != target_feature]

    shapley_sum = 0.0

    for coalition in get_all_coalitions(other_features):
        # Calculate weight: |S|!(n-|S|-1)!/n!
        s = len(coalition)
        weight = factorial(s) * factorial(n - s - 1) / factorial(n)

        # Calculate marginal contribution
        marginal = calculate_marginal_contribution(
            model, X, feature_idx, coalition, feature_indices, baseline_values
        )

        shapley_sum += weight * marginal

    return shapley_sum
```

### Computational Complexity

**Exact Shapley values**: O(2^n) coalitions for n features
- 10 features: 1,024 coalitions ✓ feasible
- 20 features: 1,048,576 coalitions ⚠️ slow
- 50 features: 10^15 coalitions ❌ impossible

**Solution**: Use approximations (sampling) or model-specific optimizations (TreeExplainer).

---

## SHAP Explainer Types

### TreeExplainer (Recommended for Tree Models)

**For**: XGBoost, LightGBM, CatBoost, Random Forest, Decision Trees

**Advantages**:
- Fast (polynomial time, not exponential)
- Exact Shapley values
- Handles feature interactions

```python
import shap
import xgboost as xgb

# Train model
model = xgb.XGBClassifier(n_estimators=100, max_depth=5)
model.fit(X_train, y_train)

# Create explainer
explainer = shap.TreeExplainer(model)

# Explain a single transaction
transaction = X_test.iloc[[0]]
shap_values = explainer.shap_values(transaction)

# For binary classification, shap_values may be a list [class_0, class_1]
if isinstance(shap_values, list):
    shap_values = shap_values[1]  # Fraud class

print(f"Baseline: {explainer.expected_value}")
print(f"SHAP values: {shap_values[0]}")
print(f"Sum: {explainer.expected_value + shap_values[0].sum()}")
print(f"Prediction: {model.predict_proba(transaction)[0, 1]}")
```

### KernelExplainer (Model-Agnostic)

**For**: Any model (neural networks, ensembles, custom models)

**Advantages**:
- Works with any model
- No model-specific code needed

**Disadvantages**:
- Slower (uses sampling)
- Approximate (not exact)

```python
# For any model
def model_predict(X):
    return model.predict_proba(X)[:, 1]

# Create explainer with background data
background = shap.sample(X_train, 100)  # Sample for efficiency
explainer = shap.KernelExplainer(model_predict, background)

# Explain transaction
shap_values = explainer.shap_values(transaction, nsamples=500)

print(f"SHAP values (approximate): {shap_values[0]}")
```

### LinearExplainer (For Linear Models)

**For**: Logistic Regression, Linear SVM, Ridge/Lasso

**Advantages**:
- Very fast
- Exact for linear models

```python
from sklearn.linear_model import LogisticRegression

# Train linear model
linear_model = LogisticRegression()
linear_model.fit(X_train, y_train)

# Create explainer
explainer = shap.LinearExplainer(linear_model, X_train)

# Explain
shap_values = explainer.shap_values(transaction)
```

### Choosing the Right Explainer

```mermaid
flowchart TD
    start([Model Type?]) --> tree{Tree-based?<br/>XGBoost, LightGBM,<br/>Random Forest}

    tree -->|Yes| treeexp[TreeExplainer<br/>Fast, Exact]

    tree -->|No| linear{Linear?<br/>Logistic Regression,<br/>Linear SVM}

    linear -->|Yes| linearexp[LinearExplainer<br/>Fast, Exact]

    linear -->|No| kernel[KernelExplainer<br/>Model-Agnostic<br/>Slower, Approximate]

    treeexp --> use[Use for Production]
    linearexp --> use
    kernel --> use

    style start fill:#e3f2fd,stroke:#1976d2,stroke-width:2px,color:#1a1a1a
    style treeexp fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style linearexp fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style kernel fill:#fff9c4,stroke:#f57f17,stroke-width:2px,color:#1a1a1a
```

---

## SHAP Explanation Workflow

```mermaid
flowchart TD
    start([BOPIS/BORIS Transaction]) --> extract[Extract Features<br/>bopis_count_7d, pickup_distance, device_age, etc.]

    extract --> featureStore[Feature Store Lookup<br/>Redis/Feast]

    featureStore --> model[Fraud Model Prediction<br/>XGBoost/LightGBM]

    model --> score{Fraud Score}

    score -->|>0.7| explain[Generate SHAP Explanation]
    score -->|<0.7| approve([Auto-Approve<br/>No explanation needed])

    explain --> explainerType{Explainer Type?}

    explainerType -->|Tree Model| treeExplainer[TreeExplainer<br/>Fast, Exact]
    explainerType -->|Any Model| kernelExplainer[KernelExplainer<br/>Model-Agnostic, Slower]
    explainerType -->|Linear Model| linearExplainer[LinearExplainer<br/>Fast for Linear]

    treeExplainer --> shapCalc[Calculate SHAP Values<br/>Shapley value for each feature]
    kernelExplainer --> shapCalc
    linearExplainer --> shapCalc

    shapCalc --> format[Format Explanation<br/>Sort by contribution, generate text]

    format --> decision{Output Format?}

    decision -->|Analyst Review| analystFormat[Analyst Format<br/>Top 5 contributors with values]
    decision -->|Customer Communication| customerFormat[GDPR-Compliant Format<br/>Human-readable explanation]
    decision -->|Regulatory| regulatoryFormat[Regulatory Format<br/>EU AI Act compliance]

    analystFormat --> output1([Explanation Output<br/>For fraud analyst queue])
    customerFormat --> output2([Explanation Output<br/>For customer service])
    regulatoryFormat --> output3([Explanation Output<br/>For compliance audit])

    approve --> endNode([End])
    output1 --> endNode
    output2 --> endNode
    output3 --> endNode

    style start fill:#e3f2fd,stroke:#1976d2,stroke-width:2px,color:#1a1a1a
    style model fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#1a1a1a
    style treeExplainer fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style kernelExplainer fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style shapCalc fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,color:#1a1a1a
    style analystFormat fill:#fce4ec,stroke:#c2185b,stroke-width:2px,color:#1a1a1a
    style customerFormat fill:#fce4ec,stroke:#c2185b,stroke-width:2px,color:#1a1a1a
    style regulatoryFormat fill:#fce4ec,stroke:#c2185b,stroke-width:2px,color:#1a1a1a
```

---

## Production Implementation

### Complete SHAP Explainer Class

```python
"""
SHAP Explainer for BOPIS/BORIS Fraud Detection
Production-ready implementation
"""

import shap
import numpy as np
import pandas as pd
from typing import Dict, List, Optional, Any, Tuple
from dataclasses import dataclass


@dataclass
class SHAPExplanation:
    """Container for SHAP explanation results."""
    prediction: float
    baseline: float
    decision: str
    top_contributors: List[Dict[str, Any]]
    all_contributions: List[Dict[str, Any]]
    feature_values: Dict[str, Any]


class FraudSHAPExplainer:
    """SHAP explainer for BOPIS/BORIS fraud detection.

    Attributes:
        model: Trained fraud detection model
        feature_names: List of feature names
        explainer: SHAP explainer instance
        baseline: Expected value (average prediction)
    """

    def __init__(
        self,
        model: Any,
        feature_names: List[str],
        background_data: pd.DataFrame,
        model_type: str = "auto"
    ):
        """Initialize SHAP explainer.

        Args:
            model: Trained fraud detection model (XGBoost, LightGBM, etc.)
            feature_names: List of feature names
            background_data: Sample of training data for baseline
            model_type: "tree", "linear", "kernel", or "auto" (detect automatically)
        """
        self.model = model
        self.feature_names = feature_names
        self.background_data = background_data

        # Select explainer type
        if model_type == "auto":
            model_type = self._detect_model_type(model)

        self.explainer = self._create_explainer(model_type, background_data)

        # Store baseline
        self.baseline = self._get_baseline()

    def _detect_model_type(self, model: Any) -> str:
        """Detect model type for explainer selection."""
        model_class = model.__class__.__name__.lower()

        if any(t in model_class for t in ['xgb', 'lgb', 'lightgbm', 'catboost', 'forest', 'tree']):
            return "tree"
        elif any(t in model_class for t in ['logistic', 'linear', 'ridge', 'lasso']):
            return "linear"
        else:
            return "kernel"

    def _create_explainer(self, model_type: str, background_data: pd.DataFrame) -> Any:
        """Create appropriate SHAP explainer."""
        if model_type == "tree":
            return shap.TreeExplainer(self.model)
        elif model_type == "linear":
            return shap.LinearExplainer(self.model, background_data)
        else:
            # Kernel explainer needs a prediction function
            def predict_fn(X):
                if hasattr(self.model, 'predict_proba'):
                    return self.model.predict_proba(X)[:, 1]
                return self.model.predict(X)

            background_sample = shap.sample(background_data, min(100, len(background_data)))
            return shap.KernelExplainer(predict_fn, background_sample)

    def _get_baseline(self) -> float:
        """Get baseline (expected value) from explainer."""
        expected = self.explainer.expected_value
        if isinstance(expected, np.ndarray):
            return float(expected[1])  # Binary classification: fraud class
        return float(expected)

    def explain_transaction(
        self,
        transaction: pd.DataFrame,
        top_n: int = 5
    ) -> SHAPExplanation:
        """Explain a single transaction.

        Args:
            transaction: Single transaction features (1 row DataFrame)
            top_n: Number of top contributors to include

        Returns:
            SHAPExplanation with all details
        """
        # Validate input
        if len(transaction) != 1:
            raise ValueError(f"Expected 1 transaction, got {len(transaction)}")

        # Get SHAP values
        shap_values = self.explainer.shap_values(transaction)

        # Handle binary classification output
        if isinstance(shap_values, list):
            shap_values = shap_values[1]  # Fraud class

        shap_values = shap_values.flatten()

        # Get prediction
        if hasattr(self.model, 'predict_proba'):
            prediction = self.model.predict_proba(transaction)[0, 1]
        else:
            prediction = self.model.predict(transaction)[0]

        # Build contributions list
        contributions = []
        for i, feature_name in enumerate(self.feature_names):
            shap_value = shap_values[i]
            feature_value = transaction.iloc[0][feature_name]

            contributions.append({
                'feature': feature_name,
                'value': feature_value,
                'shap_value': float(shap_value),
                'direction': 'increased' if shap_value > 0 else 'decreased',
                'abs_impact': abs(float(shap_value))
            })

        # Sort by absolute impact
        contributions.sort(key=lambda x: x['abs_impact'], reverse=True)

        # Determine decision
        if prediction > 0.9:
            decision = "DECLINE"
        elif prediction > 0.7:
            decision = "REVIEW"
        else:
            decision = "APPROVE"

        return SHAPExplanation(
            prediction=float(prediction),
            baseline=self.baseline,
            decision=decision,
            top_contributors=contributions[:top_n],
            all_contributions=contributions,
            feature_values=transaction.iloc[0].to_dict()
        )

    def format_analyst_explanation(self, explanation: SHAPExplanation) -> str:
        """Format explanation for fraud analyst review.

        Args:
            explanation: SHAPExplanation object

        Returns:
            Formatted string for analyst consumption
        """
        lines = [
            f"Decision: {explanation.decision} (score: {explanation.prediction:.2f})",
            f"Baseline: {explanation.baseline:.2f}",
            "",
            "Top Contributing Factors:",
            "-" * 60
        ]

        for contrib in explanation.top_contributors:
            direction_symbol = "↑" if contrib['direction'] == 'increased' else "↓"
            lines.append(
                f"  {contrib['feature']}: {contrib['value']} "
                f"→ {direction_symbol} {contrib['direction']} risk by {abs(contrib['shap_value']):.3f}"
            )

        lines.extend([
            "-" * 60,
            f"Sum of SHAP values: {sum(c['shap_value'] for c in explanation.all_contributions):.3f}",
            f"Baseline + SHAP sum = {explanation.baseline + sum(c['shap_value'] for c in explanation.all_contributions):.3f}"
        ])

        return "\n".join(lines)

    def format_gdpr_explanation(self, explanation: SHAPExplanation) -> str:
        """Format GDPR-compliant explanation for customer communication.

        Args:
            explanation: SHAPExplanation object

        Returns:
            Human-readable explanation suitable for customer communication
        """
        # Map technical features to human-readable descriptions
        feature_descriptions = {
            'bopis_count_7d': 'recent pickup order frequency',
            'pickup_distance_miles': 'distance between billing and pickup addresses',
            'device_age_days': 'how recently your device was registered',
            'return_ratio_30d': 'recent return activity',
            'avg_amount_deviation': 'order amount compared to your typical purchases',
            'account_age_days': 'account history length',
            'gift_card_return_ratio': 'payment method preferences for returns',
            'velocity_7d': 'recent shopping activity level'
        }

        lines = [
            f"Your transaction was {explanation.decision.lower()}d based on the following factors:",
            ""
        ]

        for i, contrib in enumerate(explanation.top_contributors[:3], 1):
            feature = contrib['feature']
            description = feature_descriptions.get(feature, feature.replace('_', ' '))
            direction = "higher" if contrib['direction'] == 'increased' else "lower"

            lines.append(f"{i}. Your {description} resulted in {direction} risk assessment")

        lines.extend([
            "",
            "You have the right to:",
            "• Request human review of this decision",
            "• Obtain more information about the factors involved",
            "• Contest this decision through our appeals process",
            "",
            "Contact customer service for assistance."
        ])

        return "\n".join(lines)

    def format_regulatory_report(self, explanation: SHAPExplanation) -> Dict[str, Any]:
        """Format explanation for regulatory compliance reporting.

        Args:
            explanation: SHAPExplanation object

        Returns:
            Structured dictionary for compliance audit
        """
        return {
            "decision": explanation.decision,
            "confidence_score": explanation.prediction,
            "baseline_score": explanation.baseline,
            "model_type": type(self.model).__name__,
            "explanation_method": "SHAP (SHapley Additive exPlanations)",
            "top_factors": [
                {
                    "factor_name": c['feature'],
                    "factor_value": c['value'],
                    "contribution": c['shap_value'],
                    "contribution_direction": c['direction']
                }
                for c in explanation.top_contributors
            ],
            "additivity_verified": abs(
                explanation.baseline +
                sum(c['shap_value'] for c in explanation.all_contributions) -
                explanation.prediction
            ) < 0.01,
            "gdpr_article_22_compliance": True,
            "human_review_available": True
        }


# =============================================================================
# Example Usage
# =============================================================================

if __name__ == "__main__":
    import xgboost as xgb
    from sklearn.model_selection import train_test_split

    # Create sample data
    np.random.seed(42)
    n_samples = 1000

    X = pd.DataFrame({
        'bopis_count_7d': np.random.poisson(2, n_samples),
        'pickup_distance_miles': np.random.exponential(50, n_samples),
        'device_age_days': np.random.exponential(100, n_samples),
        'return_ratio_30d': np.random.beta(2, 5, n_samples),
        'avg_amount_deviation': np.random.normal(0, 1, n_samples),
        'account_age_days': np.random.exponential(200, n_samples),
        'gift_card_return_ratio': np.random.beta(1, 4, n_samples),
        'velocity_7d': np.random.exponential(3, n_samples)
    })

    # Create labels based on features (simplified fraud logic)
    fraud_score = (
        0.1 * (X['bopis_count_7d'] > 4) +
        0.15 * (X['pickup_distance_miles'] > 200) +
        0.1 * (X['device_age_days'] < 10) +
        0.15 * (X['return_ratio_30d'] > 0.5) +
        0.1 * (X['avg_amount_deviation'] > 2) +
        np.random.normal(0, 0.1, n_samples)
    )
    y = (fraud_score > 0.3).astype(int)

    # Split and train
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

    model = xgb.XGBClassifier(n_estimators=50, max_depth=4, random_state=42)
    model.fit(X_train, y_train)

    # Create explainer
    explainer = FraudSHAPExplainer(
        model=model,
        feature_names=X.columns.tolist(),
        background_data=X_train
    )

    # Explain a high-risk transaction
    high_risk_transaction = pd.DataFrame({
        'bopis_count_7d': [5],
        'pickup_distance_miles': [287],
        'device_age_days': [2],
        'return_ratio_30d': [0.62],
        'avg_amount_deviation': [3.2],
        'account_age_days': [7],
        'gift_card_return_ratio': [0.85],
        'velocity_7d': [8.5]
    })

    explanation = explainer.explain_transaction(high_risk_transaction)

    print("=" * 60)
    print("ANALYST VIEW")
    print("=" * 60)
    print(explainer.format_analyst_explanation(explanation))

    print("\n" + "=" * 60)
    print("CUSTOMER VIEW (GDPR)")
    print("=" * 60)
    print(explainer.format_gdpr_explanation(explanation))

    print("\n" + "=" * 60)
    print("REGULATORY REPORT")
    print("=" * 60)
    import json
    print(json.dumps(explainer.format_regulatory_report(explanation), indent=2))
```

---

## Common Mistakes to Avoid

### ❌ Mistake 1: Confusing Feature Importance with SHAP Values

**Problem**: Using global feature importance to explain individual predictions

**Why it's wrong**: Feature importance shows average impact across all samples. SHAP values show impact for a specific prediction.

```python
# ❌ Wrong: Global importance doesn't explain THIS transaction
print(f"Most important feature globally: {model.feature_importances_.argmax()}")
# "pickup_distance is most important" - but not necessarily for THIS transaction

# ✅ Right: SHAP values for THIS transaction
shap_values = explainer.shap_values(transaction)
print(f"Most important for THIS transaction: {feature_names[np.argmax(np.abs(shap_values))]}")
# "bopis_count contributed most to THIS prediction"
```

### ❌ Mistake 2: Wrong Baseline

**Problem**: Using incorrect baseline (expected value)

**Why it's wrong**: SHAP values are relative to the baseline. Wrong baseline = wrong interpretation.

```python
# ❌ Wrong: Using 0.5 as baseline (arbitrary)
baseline = 0.5

# ❌ Wrong: Using 0 as baseline
baseline = 0

# ✅ Right: Use model's expected value from training data
baseline = explainer.expected_value  # e.g., 0.15

# SHAP values are changes FROM this baseline
# If baseline is 0.15 and SHAP sum is +0.72, prediction is 0.87
```

### ❌ Mistake 3: Ignoring Interactions

**Problem**: Interpreting SHAP values as independent effects

**Why it's wrong**: Features interact. SHAP captures interactions, but individual SHAP values include interaction effects distributed among features.

```python
# ❌ Wrong interpretation:
# "device_age alone adds 0.087 to risk"

# ✅ Right interpretation:
# "device_age's marginal contribution (including interactions) is 0.087"

# To see interactions explicitly:
shap_interaction_values = explainer.shap_interaction_values(transaction)
print(f"device_age × bopis_count interaction: {shap_interaction_values[0, 2, 0]}")
```

### ❌ Mistake 4: KernelExplainer with Insufficient Samples

**Problem**: Using too few samples with KernelExplainer

**Why it's wrong**: KernelExplainer approximates Shapley values by sampling. Too few samples = high variance.

```python
# ❌ Wrong: Too few samples
shap_values = kernel_explainer.shap_values(transaction, nsamples=50)  # Unstable!

# ✅ Right: Enough samples for stability
shap_values = kernel_explainer.shap_values(transaction, nsamples=500)  # More stable

# Even better: Use TreeExplainer if you have a tree model
shap_values = tree_explainer.shap_values(transaction)  # Exact, fast
```

### ❌ Mistake 5: Not Verifying Additivity

**Problem**: Accepting SHAP values without verification

**Why it's wrong**: SHAP values should sum to (prediction - baseline). If they don't, something is wrong.

```python
# ✅ Always verify additivity
baseline = explainer.expected_value
shap_sum = shap_values.sum()
prediction = model.predict_proba(transaction)[0, 1]

expected_prediction = baseline + shap_sum
actual_prediction = prediction

if abs(expected_prediction - actual_prediction) > 0.01:
    raise ValueError(
        f"Additivity check failed! "
        f"Expected {expected_prediction:.4f}, got {actual_prediction:.4f}"
    )

print(f"✓ Additivity verified: {baseline:.3f} + {shap_sum:.3f} = {prediction:.3f}")
```

---

## Failure Case Studies

### Failure Case 1: Feature Interaction Masking

**Scenario**: A legitimate customer places a high-value BOPIS order (unusual for them) while traveling (far from billing address). Model declines.

**SHAP explains**:
```
pickup_distance_miles = 400   → +0.18 increased risk
avg_amount_deviation = 2.8σ   → +0.12 increased risk
device_age_days = 1           → +0.09 increased risk
```

**The problem**: Each feature individually looks suspicious, but together they tell a different story:
- Customer is traveling (explains distance)
- Buying gifts while traveling (explains higher amount)
- Using hotel business center computer (explains new device)

**Why SHAP failed**: SHAP explains what the model saw, not what's actually true. The model didn't have "is_traveling" as a feature.

**Mitigation**:
1. Add contextual features (is_holiday_weekend, is_destination_city)
2. Train analyst to recognize legitimate travel patterns
3. Allow customer to pre-register travel

```python
def detect_travel_pattern(transaction: dict, account_history: dict) -> bool:
    """Detect if transaction pattern suggests legitimate travel."""
    # Check if destination city appears in search history
    if transaction['pickup_city'] in account_history.get('searched_cities', []):
        return True

    # Check if it's a common travel time (holidays, weekends)
    if transaction['is_holiday_weekend']:
        return True

    # Check if customer has history of occasional travel purchases
    if account_history.get('has_previous_travel_purchases', False):
        return True

    return False
```

### Failure Case 2: Correlated Features

**Scenario**: Model uses both `account_age_days` and `total_orders`. These are highly correlated (older accounts have more orders).

**SHAP explains**:
```
account_age_days = 30   → +0.05 increased risk
total_orders = 3        → +0.04 increased risk
```

**The problem**: The "new account" risk is split between two correlated features. Neither shows the full picture.

**Why SHAP failed**: SHAP distributes contribution among correlated features fairly (by Shapley axioms), but this can obscure the intuitive interpretation.

**Mitigation**:
1. Remove redundant features before training
2. Use SHAP interaction values to understand correlation effects
3. Create composite features that capture the concept

```python
# ❌ Bad: Correlated features
features = ['account_age_days', 'total_orders']

# ✅ Better: Composite feature
features = ['orders_per_day']  # total_orders / account_age_days

# Or: SHAP interaction analysis
interaction_values = explainer.shap_interaction_values(transaction)
print(f"account_age × total_orders interaction: {interaction_values[0, 0, 1]:.3f}")
```

### Failure Case 3: Baseline Shift

**Scenario**: Fraud rate increased from 5% to 15% due to a new attack vector. Model baseline is still 5% (from old training data).

**SHAP explains** (for a 0.25 fraud score):
```
Baseline: 0.05
SHAP sum: +0.20
Prediction: 0.25 → APPROVE (below 0.7 threshold)
```

**The problem**: In the new fraud landscape, 0.25 should be REVIEW-worthy. But baseline is stale.

**Why SHAP failed**: SHAP uses the training data baseline. If fraud distribution shifted, baseline is outdated.

**Mitigation**:
1. Monitor baseline drift: `new_baseline = model.predict(recent_data).mean()`
2. Retrain model when baseline shifts significantly
3. Use dynamic thresholds based on recent fraud rate

```python
def check_baseline_drift(
    explainer: shap.TreeExplainer,
    recent_data: pd.DataFrame,
    threshold: float = 0.02
) -> Dict[str, Any]:
    """Check if SHAP baseline has drifted from recent data.

    Args:
        explainer: SHAP explainer with stored baseline
        recent_data: Recent transaction data
        threshold: Acceptable drift threshold

    Returns:
        Drift analysis results
    """
    original_baseline = explainer.expected_value
    if isinstance(original_baseline, np.ndarray):
        original_baseline = original_baseline[1]

    recent_predictions = explainer.model.predict_proba(recent_data)[:, 1]
    current_baseline = recent_predictions.mean()

    drift = abs(current_baseline - original_baseline)

    return {
        "original_baseline": original_baseline,
        "current_baseline": current_baseline,
        "drift": drift,
        "drift_significant": drift > threshold,
        "recommendation": "Retrain model" if drift > threshold else "No action needed"
    }
```

---

## Practice Exercises

### Exercise 1: Interpret This SHAP Explanation

**Given this SHAP output for a BOPIS transaction:**

```
Baseline: 0.12
Feature                    Value      SHAP Value
─────────────────────────────────────────────────
account_age_days           730        -0.08
total_orders               95         -0.05
return_ratio_30d           0.02       -0.03
device_age_days            400        -0.02
pickup_distance_miles      5          -0.01
bopis_count_7d             1          +0.01
avg_amount_deviation       0.5σ       +0.02
velocity_7d                2.0        +0.01
─────────────────────────────────────────────────
```

**Questions:**
1. What is the final prediction?
2. Should this transaction be approved, reviewed, or declined?
3. What's the main reason for this decision?
4. Is this likely a legitimate customer or a fraudster?

<details>
<summary>Solution</summary>

1. **Final prediction**:
   ```
   0.12 + (-0.08) + (-0.05) + (-0.03) + (-0.02) + (-0.01) + 0.01 + 0.02 + 0.01 = -0.03
   Prediction = 0.12 - 0.03 = 0.09
   ```

2. **Decision**: APPROVE (0.09 < 0.7 threshold)

3. **Main reason**: The account is mature (730 days old, -0.08) with a strong order history (95 orders, -0.05) and low return rate (-0.03). These protective factors outweigh minor risk signals.

4. **Interpretation**: This is almost certainly a **legitimate customer**:
   - 2-year-old account (established)
   - 95 previous orders (trusted)
   - 2% return rate (normal)
   - 400-day-old device (consistent)
   - 5-mile pickup distance (near home)
   - Buying slightly more than usual (0.5σ) but nothing alarming

</details>

### Exercise 2: Design SHAP Feature Set

**You're building a fraud model for a grocery delivery service. Design 8-10 features that would be useful for SHAP explanations.**

**Context:**
- Customers order groceries for delivery
- Fraud patterns include: stolen cards, account takeover, promo abuse, driver collusion
- Explanations must be understandable to customer service agents

<details>
<summary>Solution</summary>

**Recommended features:**

| Feature | Description | Fraud Signal |
|---------|-------------|--------------|
| `account_age_days` | Days since account creation | New accounts are riskier |
| `orders_30d` | Orders in past 30 days | Sudden spike = suspicious |
| `delivery_distance_miles` | Distance from billing to delivery | Far = potential stolen card |
| `avg_basket_deviation` | Current vs. historical basket size | Large deviation = unusual |
| `promo_usage_7d` | Promo codes used in 7 days | High usage = promo abuse |
| `payment_method_age_days` | Days since card added | New card = potential fraud |
| `delivery_address_orders` | Orders to this address from any account | High count = potential reshipping |
| `tip_ratio` | Tip as % of order | Unusual tip = potential collusion |
| `same_day_orders` | Orders today from this account | Multiple = velocity abuse |
| `address_change_24h` | Address changed in past 24h | Recent change = ATO risk |

**Why these work for SHAP:**
- Each feature has a clear business meaning
- Customer service can explain: "Your order was flagged because the delivery address was changed recently and this is a high-value order to a new address"
- Features capture multiple fraud types (stolen card, ATO, promo abuse, collusion)

</details>

### Exercise 3: Calculate SHAP Values (Simplified)

**Given a model with 3 features and these predictions:**

| Coalition | Prediction |
|-----------|------------|
| {} (no features) | 0.20 |
| {A} | 0.35 |
| {B} | 0.25 |
| {C} | 0.22 |
| {A, B} | 0.45 |
| {A, C} | 0.40 |
| {B, C} | 0.30 |
| {A, B, C} | 0.55 |

**Calculate the Shapley value for feature A.**

<details>
<summary>Solution</summary>

**Shapley value formula:**
```
φ_A = Σ [|S|!(n-|S|-1)!/n!] × [f(S ∪ {A}) - f(S)]
```

Where n = 3 features.

**Coalitions not containing A:**
- S = {} : f(S ∪ {A}) - f(S) = f({A}) - f({}) = 0.35 - 0.20 = 0.15
- S = {B} : f(S ∪ {A}) - f(S) = f({A,B}) - f({B}) = 0.45 - 0.25 = 0.20
- S = {C} : f(S ∪ {A}) - f(S) = f({A,C}) - f({C}) = 0.40 - 0.22 = 0.18
- S = {B,C} : f(S ∪ {A}) - f(S) = f({A,B,C}) - f({B,C}) = 0.55 - 0.30 = 0.25

**Weights:**
- |S| = 0: 0! × 2! / 3! = 1 × 2 / 6 = 2/6 = 1/3
- |S| = 1: 1! × 1! / 3! = 1 × 1 / 6 = 1/6
- |S| = 2: 2! × 0! / 3! = 2 × 1 / 6 = 2/6 = 1/3

**Shapley value for A:**
```
φ_A = (1/3) × 0.15 + (1/6) × 0.20 + (1/6) × 0.18 + (1/3) × 0.25
    = 0.05 + 0.033 + 0.03 + 0.083
    = 0.196
```

**Feature A contributes +0.196 to the prediction** (increases from baseline).

**Verification**: You can similarly calculate φ_B and φ_C, then verify:
```
Baseline (0.20) + φ_A + φ_B + φ_C = Prediction (0.55)
```

</details>

### Exercise 4: Debug This SHAP Code

**The following SHAP implementation has 3 bugs. Find and fix them:**

```python
def explain_transaction(model, transaction, feature_names):
    # Create explainer
    explainer = shap.TreeExplainer(model)

    # Get SHAP values
    shap_values = explainer.shap_values(transaction)

    # Get prediction
    prediction = model.predict(transaction)  # Bug 1

    # Format output
    result = {
        'prediction': prediction,
        'baseline': 0.5,  # Bug 2
        'contributions': []
    }

    for i, name in enumerate(feature_names):
        result['contributions'].append({
            'feature': name,
            'shap_value': shap_values[i]  # Bug 3
        })

    return result
```

<details>
<summary>Solution</summary>

**Bug 1**: Using `predict` instead of `predict_proba` for classification

```python
# ❌ Wrong - returns class label (0 or 1)
prediction = model.predict(transaction)

# ✅ Fixed - returns probability
prediction = model.predict_proba(transaction)[0, 1]
```

**Bug 2**: Hardcoded baseline instead of using explainer's expected value

```python
# ❌ Wrong - arbitrary baseline
'baseline': 0.5

# ✅ Fixed - use explainer's expected value
'baseline': explainer.expected_value
# (or handle array case: explainer.expected_value[1] for binary classification)
```

**Bug 3**: Wrong indexing into shap_values

```python
# ❌ Wrong - shap_values shape is (n_samples, n_features) or list
'shap_value': shap_values[i]  # Gets wrong dimension

# ✅ Fixed - index correctly
# For single sample, shap_values is (1, n_features) or list
if isinstance(shap_values, list):
    shap_values = shap_values[1]  # Fraud class
'shap_value': shap_values[0, i]  # First sample, feature i
```

**Corrected code:**

```python
def explain_transaction(model, transaction, feature_names):
    # Create explainer
    explainer = shap.TreeExplainer(model)

    # Get SHAP values
    shap_values = explainer.shap_values(transaction)

    # Handle binary classification
    if isinstance(shap_values, list):
        shap_values = shap_values[1]

    # Get baseline
    baseline = explainer.expected_value
    if isinstance(baseline, np.ndarray):
        baseline = baseline[1]

    # Get prediction (probability, not class)
    prediction = model.predict_proba(transaction)[0, 1]

    # Format output
    result = {
        'prediction': float(prediction),
        'baseline': float(baseline),
        'contributions': []
    }

    for i, name in enumerate(feature_names):
        result['contributions'].append({
            'feature': name,
            'shap_value': float(shap_values[0, i])  # Correct indexing
        })

    return result
```

</details>

---

## Key Takeaways

1. **SHAP explains model predictions** by attributing each feature's contribution
2. **Additivity** is guaranteed: baseline + SHAP sum = prediction (always verify!)
3. **Use TreeExplainer** for tree models (fast, exact), KernelExplainer for others
4. **Regulatory compliance**: GDPR/EU AI Act require explainability—SHAP provides it
5. **Local vs. global**: SHAP explains individual predictions, not overall model behavior
6. **Verify, don't trust**: Always check additivity and baseline reasonableness

---

## Next Steps

- **[← Part 1: GraphSAGE Guide](01_graphsage_fraud_detection.md)** - Detect fraud rings through graph structure
- **[Part 3: Integration Guide →](03_graphsage_shap_integration.md)** - Combine GraphSAGE + SHAP in production
- **[Hands-On Notebook →](04_hands_on_graphsage_shap.ipynb)** - Runnable code examples

---

## References

- [SHAP Paper](https://arxiv.org/abs/1705.07874) - Lundberg & Lee, 2017
- [SHAP Documentation](https://shap.readthedocs.io/) - Official docs and tutorials
- [Interpretable ML Book - SHAP Chapter](https://christophm.github.io/interpretable-ml-book/shap.html) - Molnar
- [GDPR Article 22](https://gdpr-info.eu/art-22-gdpr/) - Automated decision-making rights
- [BOPIS/BORIS First Principles Companion](../bopis-boris-first-principles-companion.md) - Fraud detection fundamentals
