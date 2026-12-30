"""Run a saved trained model on new, unlabeled network-event rows."""

from collections import Counter
from pathlib import Path

import joblib
import pandas as pd

MODEL_PATH = Path(__file__).resolve().parent / "saved_model.pkl"


def predict_frame(frame: pd.DataFrame, model_path: Path = MODEL_PATH) -> dict:
    if not model_path.is_file():
        raise FileNotFoundError(model_path)
    artifact = joblib.load(model_path)
    feature_columns = artifact["features"]
    data = frame.copy()
    data.columns = [str(column).strip() for column in data.columns]
    missing = [column for column in feature_columns if column not in data.columns]
    if missing:
        raise ValueError(f"The CSV is missing required feature columns: {', '.join(missing)}")
    model = artifact["pipeline"]
    predictions = model.predict(data[feature_columns]).astype(str).tolist()
    confidence = None
    if hasattr(model, "predict_proba"):
        probabilities = model.predict_proba(data[feature_columns])
        confidence = [round(float(row.max()), 4) for row in probabilities]
    counts = Counter(predictions)
    rows = [
        {"row": index + 1, "prediction": label, "confidence": confidence[index] if confidence else None}
        for index, label in enumerate(predictions)
    ]
    return {
        "total_rows": len(rows),
        "class_counts": dict(counts),
        "predictions": rows,
        "model_target": artifact.get("target", "label"),
    }

