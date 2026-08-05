# Tesseract — AI-Based Soil Monitoring System

### CBSE Class XII AI Capstone Project

## Overview
Tesseract is a smart soil monitoring system that combines hardware sensors 
with an AI-based analysis engine to help farmers understand soil health in 
real time — instead of waiting days for a lab report.

## Problem Statement
Farmers often lack quick, affordable access to soil testing. This leads to 
poor crop selection, wasted fertilizer, and reduced yield. Our system reads 
key soil parameters live and instantly tells the user whether the soil is 
healthy and which crops it best supports.

## How It Works
**Hardware:** Five sensors placed in the soil measure:
- Soil pH
- Moisture (%)
- Nitrogen (N)
- Phosphorus (P)
- Potassium (K)

**Software (AI Layer):** The readings are analyzed by a rule-based 
recommendation engine that:
- Compares each reading against known ideal ranges
- Calculates an overall **Soil Health Index (0–100)**
- Suggests the best-fit crops for the current soil profile
- Flags nutrients that are too high or too low

## Current Version
This is **Version 1** of the AI model — a transparent, rule-based system 
built while hardware and dataset collection are still in progress. It uses 
scientifically accepted ideal ranges for pH, moisture, and NPK levels.

**Version 2 (in progress)** will replace this with a machine learning model 
trained on real sensor data and a refined dataset, using the same interface.

## Tech Stack
- HTML, CSS, JavaScript (frontend + AI logic)
- Chart.js (data visualization)
- Python + scikit-learn (planned for Version 2 model training)

## About Us
We're a five-member Class XII team, each owning a different part of the system:

| Member | Class | Role |
|---|---|---|
| Param Kharbanda | 12th A | Project Leader, Documentation |
| Ansh Chaudhary | 12th B | Prototype Maker |
| Dhani Singh | 12th A | Designer, Coder |
| Kashvi Rao | 12th B | Data Expert, Information Researcher |
| Garvit Garg | 12th A | Prototype Tester, Video Editor |

## Live Demo
[Add your GitHub Pages link here]
