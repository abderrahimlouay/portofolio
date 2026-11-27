---
title: "OmicVision: LUAD biomarker discovery"
summary: Hierarchical multi-omics integration for lung adenocarcinoma biomarker discovery, with interpretable predictions and an interactive dashboard.
date: 2026-09-15 # TODO: confirm (thesis defence date?)
translationKey: omicvision
featured: true
status: completed # TODO: confirm
icon: dna
tech: [Python, PyTorch, XGBoost, scikit-learn, SHAP, Flask, JavaScript]
role: M.Sc. thesis, sole developer
---

My M.Sc. thesis in bioinformatics. OmicVision integrates nine omics layers from the CPTAC-LUAD
cohort (97 patients) to predict eight clinical and molecular targets, and explains which features
drive each prediction.

- One specialist autoencoder per omic layer compresses it into a latent representation.
- The latents are fused into a shared space and classified with XGBoost, Random Forest and
  Logistic Regression.
- SHAP values trace predictions back to candidate biomarkers.
- A Flask + vanilla JS dashboard lets you explore cohorts, models and explanations.
