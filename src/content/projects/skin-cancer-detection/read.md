# AI-Powered Skin Cancer Detection Mobile App

> **Overview:** Award-winning Flutter mobile app classifying skin lesions offline using 8 custom-trained TensorFlow Lite CNN models and a published 6,000-image Kaggle dataset.<br>
> **Role:** Solo Researcher & Mobile/ML Engineer (dataset curation, CNN training, TFLite export & Flutter app; 2nd Place National AI Research Competition).<br>
> **Stack:** Flutter, Dart, TensorFlow Lite, Python, TensorFlow / Keras, Kaggle.

> ★ **Award:** **2nd Place — All-Ukrainian Research Paper Competition, Stage III (National), Section of Artificial Intelligence** _(Junior Academy of Sciences of Ukraine, 2024)_
>
> ▸ **Published Dataset:** [Skin Images Dataset (6,000 non-cancerous skin images) on Kaggle](https://www.kaggle.com/datasets/dentef/skinimages)

A cross-platform **Flutter + TensorFlow Lite** mobile application designed to classify skin lesions from photographs directly on-device using an ensemble of **8 specialized binary CNN vision models** — one trained per skin cancer category.

---

## Overview

Early visual screening of skin lesions can encourage timely medical consultation. This research project explored whether lightweight, on-device computer vision models can classify multiple types of skin oncological diseases without requiring cloud inference:

1. **Custom Dataset Creation:** Collected, cleaned, and published a **6,000-image dataset** of healthy (non-cancerous) skin on [Kaggle](https://www.kaggle.com/datasets/dentef/skinimages) to balance negative examples against existing dermatology cancer datasets.
2. **Multi-Model Training:** Trained **8 separate binary image classification CNN models** (one per target skin cancer class) and exported them to **TensorFlow Lite (`.tflite`)** for offline mobile execution.
3. **On-Device Mobile App:** Built a Flutter application (`tflite_flutter` + `image_picker`) that captures or selects a photo, preprocesses the image tensor in Dart (`utils/binary_classifie.dart`), runs on-device inference, and displays per-class probability scores.

> _Disclaimer: This project was created for academic research and competition defense purposes only and is not a certified medical diagnostic tool._

---

## Dataset, Evaluation & Limitations

- **Custom Healthy-Skin Dataset (6,000 Images):** Curated, cleaned, and published [Skin Images Dataset (`dentef/skinimages`)](https://www.kaggle.com/datasets/dentef/skinimages) on Kaggle containing **6,000 non-cancerous skin images** to supply balanced negative examples against public dermatology lesion datasets.
- **8 Binary TensorFlow Lite CNNs:** Trained **8 independent binary CNN classifiers** (one per target lesion category) in TensorFlow/Keras and exported them as `.tflite` models for offline, on-device execution via `tflite_flutter`.
- **Evaluation Status:** Standardized held-out malignant-class **Recall (Sensitivity), Specificity, and F1-score benchmarks** across unified, deduplicated test splits are **pending formal re-evaluation**; only verified dataset size (6,000 healthy images) and deployed model count (8 binary TFLite CNNs) are reported until standardized evaluation metrics are recorded.
- **Non-Diagnostic Research Disclaimer:** Built strictly as an academic research prototype for the 2024 All-Ukrainian Research Paper Competition; it is **not** clinically validated or certified for medical diagnosis and must not replace examination by a qualified dermatologist.

---

## Architecture & Project Structure

```text
lib/
├── main.dart                     # Application entry point
├── screens/
│   └── home_screen.dart          # Image capture/selection & inference results view
├── utils/
│   ├── binary_classifie.dart     # TFLite interpreter wrapper & image preprocessing
│   └── utils.dart                # Image & tensor helper utilities
└── widgets/
    ├── photo_frame.dart          # Selected skin image preview frame
    ├── my_check_button.dart      # Trigger on-device classification
    ├── list_of_values.dart       # Probability breakdown list
    └── card.dart                 # Individual class result card
```

---

## Tech Stack

- **Mobile Framework:** Flutter, Dart
- **On-Device ML:** TensorFlow Lite (`tflite_flutter`, `tflite_flutter_helper_plus`)
- **Image Processing:** `image_picker`, `image`, `matrix2d`
- **ML Research & Training:** Python, TensorFlow / Keras, Kaggle ([kaggle.com/dentef](https://www.kaggle.com/dentef))

---

## Getting Started

### Prerequisites

- [Flutter SDK](https://docs.flutter.dev/get-started/install) (Dart 3.1+)
- Android Studio / Xcode or a physical mobile device

### Run Locally

```bash
git clone https://github.com/Denys1209/Cancer-Detection.git
cd Cancer-Detection
flutter pub get
flutter run
```
