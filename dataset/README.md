# Network data

`network_data.csv` is an empty column template. Replace it with real, authorized, labeled examples before training. Do not treat this header-only file as a trained dataset.

Each row should describe one network event. `label` is the answer the model should learn, for example `normal`, `suspicious`, or a named attack class. Keep the same feature columns in the CSV uploaded for prediction, but leave out the `label` column.

The feature names above are examples only. You may use different columns; the training code learns the available feature names from your CSV. Use enough examples for every label class, and do not include private credentials or personal data.
