"""Train a random-forest model from dataset/network_data.csv.

Run from the project root: python -m ml.train_model
The CSV must contain feature columns and a `label` column with at least two classes.
"""

import argparse
from pathlib import Path

import joblib
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from ml.preprocess import read_training_csv

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_DATASET = ROOT / "dataset" / "network_data.csv"
MODEL_PATH = Path(__file__).resolve().parent / "saved_model.pkl"


def build_pipeline(features):
    numeric_columns = features.select_dtypes(include="number").columns.tolist()
    categorical_columns = [column for column in features.columns if column not in numeric_columns]
    transformers = []
    if numeric_columns:
        numeric = Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())])
        transformers.append(("numeric", numeric, numeric_columns))
    if categorical_columns:
        categorical = Pipeline([("impute", SimpleImputer(strategy="most_frequent")), ("encode", OneHotEncoder(handle_unknown="ignore"))])
        transformers.append(("categorical", categorical, categorical_columns))
    preprocessor = ColumnTransformer(transformers=transformers, remainder="drop")
    return Pipeline([
        ("prepare", preprocessor),
        ("classifier", RandomForestClassifier(n_estimators=200, class_weight="balanced", random_state=42, n_jobs=-1)),
    ])


def train(dataset: Path = DEFAULT_DATASET, target: str = "label", output: Path = MODEL_PATH) -> dict:
    features, labels = read_training_csv(dataset, target)
    counts = labels.value_counts()
    if counts.min() < 2:
        raise ValueError("Each label needs at least two examples so training and evaluation can both include it.")
    test_count = max(labels.nunique(), round(len(labels) * 0.2))
    if len(labels) - test_count < labels.nunique():
        raise ValueError("Add more labeled examples before training so each class can appear in both data splits.")
    train_x, test_x, train_y, test_y = train_test_split(
        features, labels, test_size=test_count, random_state=42, stratify=labels
    )
    pipeline = build_pipeline(features)
    pipeline.fit(train_x, train_y)
    predicted = pipeline.predict(test_x)
    output.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump({"pipeline": pipeline, "features": features.columns.tolist(), "target": target}, output)
    metrics = {
        "rows": int(len(labels)),
        "features": int(features.shape[1]),
        "classes": sorted(labels.unique().tolist()),
        "accuracy": round(float(accuracy_score(test_y, predicted)), 4),
        "weighted_f1": round(float(f1_score(test_y, predicted, average="weighted", zero_division=0)), 4),
        "report": classification_report(test_y, predicted, zero_division=0),
        "model_path": str(output),
    }
    return metrics


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=DEFAULT_DATASET, help="Path to a labeled CSV file")
    parser.add_argument("--target", default="label", help="Name of the label column (default: label)")
    parser.add_argument("--output", type=Path, default=MODEL_PATH, help="Where to save the trained model")
    args = parser.parse_args()
    metrics = train(args.data, args.target, args.output)
    print(f"Training rows: {metrics['rows']}")
    print(f"Features: {metrics['features']} | Classes: {', '.join(metrics['classes'])}")
    print(f"Test accuracy: {metrics['accuracy']:.1%} | Weighted F1: {metrics['weighted_f1']:.3f}")
    print(metrics["report"])
    print(f"Saved model: {metrics['model_path']}")


if __name__ == "__main__":
    main()

