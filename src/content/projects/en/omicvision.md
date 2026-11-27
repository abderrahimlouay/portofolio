---
# TODO: review — the case-study text below is a draft written from the project brief.
title: "OmicVision: LUAD biomarker discovery"
summary: Hierarchical multi-omics integration for lung adenocarcinoma biomarker discovery, with interpretable predictions and an interactive dashboard.
date: 2026-09-15 # TODO: confirm (thesis defence date?)
translationKey: omicvision
featured: true
status: completed # TODO: confirm
icon: dna
tech: [Python, PyTorch, XGBoost, scikit-learn, SHAP, Flask, JavaScript]
role: M.Sc. thesis, sole developer
features:
  - Integrates 9 omics layers for 97 CPTAC-LUAD patients.
  - Predicts 8 clinical and molecular targets.
  - One specialist autoencoder per omic layer, fused into a shared latent space.
  - Compares XGBoost, Random Forest and Logistic Regression on the fused features.
  - SHAP explanations trace each prediction back to candidate biomarkers.
  - A Flask + vanilla JS dashboard to explore cohorts, models and explanations.
challenge: >-
  Nine omics layers for fewer than a hundred patients: thousands of features per layer, very few
  samples, and layers that differ in scale, noise and missing values. Simply concatenating them
  lets the largest layer dominate, and the models overfit quickly.
solution: >-
  Compress each layer on its own with a specialist autoencoder, then fuse the compact latent
  representations into one shared space. Well-understood classifiers sit on top, and SHAP maps
  their decisions back to the original features so the results can be checked biologically.
architecture: >-
  Per-omic preprocessing → specialist autoencoders (PyTorch) → latent fusion → classifiers
  (XGBoost, Random Forest, Logistic Regression) → SHAP attribution. A Flask API serves the results
  to a dependency-free JavaScript dashboard.
learned:
  - With so few samples, the validation strategy matters more than the choice of model.
  - Interpretability has to be designed in from the start, not added at the end.
  - How to turn research code into a tool that other people can actually use.
---

My M.Sc. thesis in bioinformatics. OmicVision integrates nine omics layers from the CPTAC-LUAD
cohort (97 patients) to predict eight clinical and molecular targets, and explains which features
drive each prediction.
