"""Read and validate labeled network-event data for model training."""

from pathlib import Path

import pandas as pd


def read_training_csv(path: str | Path, target: str = "label") -> tuple[pd.DataFrame, pd.Series]:
    csv_path = Path(path)
    if not csv_path.is_file():
        raise FileNotFoundError(f"Dataset not found: {csv_path}")
    frame = pd.read_csv(csv_path)
    if frame.empty:
        raise ValueError("The dataset has a header but no data rows. Add labeled network examples first.")
    frame.columns = [str(column).strip() for column in frame.columns]
    if len(set(frame.columns)) != len(frame.columns):
        raise ValueError("Column names must be unique.")
    if target not in frame.columns:
        raise ValueError(f"Target column '{target}' was not found. Add a column that labels each row.")
    if len(frame.columns) < 2:
        raise ValueError("The dataset needs at least one feature column and one label column.")
    labels = frame[target]
    valid_rows = labels.notna()
    frame = frame.loc[valid_rows].reset_index(drop=True)
    labels = labels.loc[valid_rows].astype(str).str.strip().reset_index(drop=True)
    if labels.nunique() < 2:
        raise ValueError("The label column needs at least two different classes, such as normal and suspicious.")
    features = frame.drop(columns=[target])
    if features.isna().all(axis=0).any():
        empty = features.columns[features.isna().all(axis=0)].tolist()
        raise ValueError(f"These feature columns are completely empty: {', '.join(empty)}")
    if features.shape[1] == 0:
        raise ValueError("Add at least one network feature column besides the label.")
    return features, labels

