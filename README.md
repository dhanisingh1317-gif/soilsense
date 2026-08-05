# Terrastrata — AI Soil Monitoring (CBSE Class XII Capstone)

## What's in this folder

```
soilsense/
├── index.html      → page structure
├── styles.css       → design system (soil-horizon theme)
├── script.js         → sensor simulation + rule-based AI engine + charts
├── train_model.py     → tomorrow: train a real model on your Kaggle data
└── README.md
```

## Run it right now

No install needed. In VS Code:
1. Open this folder (`File > Open Folder`).
2. Install the **Live Server** extension (if you don't have it).
3. Right-click `index.html` → **Open with Live Server**.

That's it — the site is fully self-contained and runs with simulated live sensor data
(pH, moisture, N, P, K) updating every 4 seconds, feeding a rule-based "AI" scoring
engine that gives a Soil Health Index, a verdict, and crop recommendations.

## Why it's not fake, even without hardware

`script.js` is deliberately split into two halves:

- **Data layer** — `readCurrentSensors()` currently *simulates* plausible sensor
  values. This is the only function you'll swap out.
- **AI layer** — `scoreSoil()`, `recommendCrops()`, and `nutrientNotes()` are a real,
  working rule-based recommender system: it compares live readings against known
  ideal ranges (pH, moisture %, N/P/K in mg/kg) for 8 crops and produces a weighted
  fit score. This is a legitimate expert-system approach to explain in your project
  report, and you can describe it as your v1 model, upgradeable to a trained
  classifier once you have real data.

## Tomorrow, once your Kaggle data is ready

The dataset you most likely want is the **Crop Recommendation Dataset** on Kaggle
(features: N, P, K, temperature, humidity, pH, rainfall → label: recommended crop).
It maps almost exactly onto your 5 sensors (temperature/humidity/rainfall can be
defaulted or dropped for a soil-only variant).

Steps:
1. Download the CSV into this folder as `crop_data.csv`.
2. Run `train_model.py` (see comments inside — it trains a small classifier with
   scikit-learn and saves `model.pkl`).
3. Stand up a tiny Flask/FastAPI backend that loads `model.pkl` and exposes
   `POST /predict` taking `{ph, moisture, n, p, k}` and returning
   `{crop, confidence}`.
4. In `script.js`, replace the body of `readCurrentSensors()` and `scoreSoil()`
   with `fetch('http://localhost:5000/predict', {...})` calls to your real
   hardware readings and trained model. Every other function (rendering, chart,
   ticker) needs zero changes — they just consume whatever `readings` and `score`
   you give them.

## For your project report

Worth stating explicitly (examiners like this):
- **v1 (today):** rule-based expert system using domain-known ideal ranges —
  transparent, explainable, works with zero training data.
- **v2 (once data arrives):** supervised classifier trained on real/Kaggle soil
  data — the "AI" component proper, benchmarked against v1's rule-based baseline.

Having both versions, and being able to say *why* you built it that way, is a
stronger CBSE AI submission than a single black-box model with no baseline.
