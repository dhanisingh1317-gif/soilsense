"""
train_model.py
----------------
Run this TOMORROW once your team's (Kaggle-sourced) soil data is ready.

Expected input: crop_data.csv in this same folder, with columns similar to
Kaggle's "Crop Recommendation Dataset":
    N, P, K, temperature, humidity, ph, rainfall, label

If your team's refined dataset only has your 5 sensors (N, P, K, ph, moisture),
that's fine too — just update FEATURES below to match your actual columns.

Install requirements first:
    pip install pandas scikit-learn joblib --break-system-packages
"""

import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, accuracy_score
import joblib

# ---- 1. Load data ----
df = pd.read_csv("crop_data.csv")
print("Columns found:", list(df.columns))
print("Rows:", len(df))

# ---- 2. Pick the features that match YOUR sensors ----
# Edit this list to match your actual CSV columns exactly.
FEATURES = ["N", "P", "K", "ph", "humidity"]  # <-- adjust: e.g. swap "humidity" for "moisture"
LABEL = "label"                                # <-- the crop name column

X = df[FEATURES]
y = df[LABEL]

# ---- 3. Split + scale ----
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# ---- 4. Train ----
model = RandomForestClassifier(n_estimators=200, random_state=42)
model.fit(X_train_scaled, y_train)

# ---- 5. Evaluate ----
preds = model.predict(X_test_scaled)
print(f"\nAccuracy: {accuracy_score(y_test, preds):.3f}\n")
print(classification_report(y_test, preds))

# ---- 6. Save for your Flask/FastAPI backend ----
joblib.dump(model, "model.pkl")
joblib.dump(scaler, "scaler.pkl")
joblib.dump(FEATURES, "features.pkl")
print("\nSaved model.pkl, scaler.pkl, features.pkl — load these in your backend.")

# ---- Minimal backend sketch (put in a separate app.py once this works) ----
#
# from flask import Flask, request, jsonify
# import joblib
#
# app = Flask(__name__)
# model = joblib.load("model.pkl")
# scaler = joblib.load("scaler.pkl")
# features = joblib.load("features.pkl")
#
# @app.route("/predict", methods=["POST"])
# def predict():
#     data = request.json
#     row = [[data[f] for f in features]]
#     row_scaled = scaler.transform(row)
#     crop = model.predict(row_scaled)[0]
#     confidence = max(model.predict_proba(row_scaled)[0])
#     return jsonify({"crop": crop, "confidence": round(float(confidence), 3)})
#
# if __name__ == "__main__":
#     app.run(port=5000)
