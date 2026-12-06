# EcoInstagram — Crowdsourced Pollution Mapping & Cleanup Mobile App

> **Overview:** Award-winning crowdsourced environmental app for pinning local pollution hotspots on a live map, organizing community cleanups, and tracking verified restorations.<br>
> **Role:** Solo Mobile & Cloud Developer (Flutter UI, Firebase backend, geolocation mapping & cleanup workflows; Infomatrix Silver & Genius Olympiad Bronze).<br>
> **Stack:** Flutter, Dart, Firebase (Auth, Firestore, Storage, Messaging), Google Maps, Provider.

> 🏆 **Awards (2023–2024):**
> - 🥈 **Silver Medal (National Level)** — Infomatrix National Computer Projects Competition (INFO Matrix Ukraine, 2024)
> - 🏅 **4th Place (National Level)** — All-Ukrainian Eco-Techno Competition (ISEF Ukraine, 2024)
> - 🥉 **Bronze Medal** — Genius Olympiad Ukraine (Junior Academy of Sciences of Ukraine, 2023)
> - 🥈 **2nd Place (Regional Stage II)** — All-Ukrainian Research Paper Competition (Junior Academy of Sciences of Ukraine, 2023)

**EcoInstagram** is a **Flutter + Firebase** mobile application that empowers citizens and municipal services to report, map, and organize cleanups of unauthorized landfills and environmental pollution points in real time.

---

## How It Works

1. **Report Pollution on the Map:** Users photograph an illegal landfill or polluted area and pin its GPS coordinates (`geolocator` + `google_maps_flutter` / `flutter_map`) directly onto a shared dynamic map.
2. **Coordinate Cleanups:** Citizens and municipal teams can inspect polluted hotspots, create public **Cleanup Events** (`create_clean_event_screen.dart`), and track cleanup progress.
3. **Verify & Clear:** Once a site is cleaned, the pollution marker is resolved and updated on the map so the community sees the area has been restored.
4. **Community & Gamification:** Includes a social feed of eco-posts, comments, user profiles, and achievement **Medals** (`classes/Medal.dart`) to encourage ongoing participation.

---

## Key Features

- **Interactive Pollution Map:** Real-time geolocation pinning and browsing of reported pollution points and cleanup events.
- **Cloud-Backed Media & Data:** Built on **Firebase Authentication**, **Cloud Firestore**, **Firebase Storage** (photo uploads), and **Firebase Cloud Messaging** (notifications).
- **Cleanup Event Management:** Dedicated flows to schedule, discover, and join community cleanup events with map routing.
- **Social Feed & Comments:** Share before/after cleanup stories, post updates, and discuss local environmental initiatives.
- **Responsive Layout:** Adaptive mobile & web layouts (`responsive/mobile_screen_layout.dart`, `web_screen_layout.dart`).

---

## Tech Stack

- **Framework:** Flutter, Dart (59 Dart source files)
- **Backend / Cloud:** Firebase Auth, Cloud Firestore, Firebase Storage, Firebase Cloud Messaging
- **Maps & Location:** Google Maps Flutter, `flutter_map`, `geolocator`, `permission_handler`
- **State & UI:** `provider`, `image_picker`, `carousel_slider`, `flutter_svg`

---

## Getting Started

### Prerequisites

- [Flutter SDK](https://docs.flutter.dev/get-started/install)
- A configured [Firebase](https://firebase.google.com/) project (Auth, Firestore, Storage) and Google Maps API key

### Run Locally

```bash
git clone https://github.com/Denys1209/EcoInstagram.git
cd EcoInstagram
flutter pub get
flutter run
```
