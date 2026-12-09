# Help Veteranam — Civic Veteran Support Platform

> **Overview:** Civic Laravel 12 web platform connecting veterans with volunteers through moderated account approval queues, geospatial help requests, and task completion tracking.<br>
> **Role:** Full-Stack PHP Engineer (Laravel controllers, Blade/Tailwind UI, Filament 3.3 admin panel, approval middleware & Mailjet notifications).<br>
> **Stack:** PHP 8.2, Laravel 12, Filament 3.3, Laravel Breeze, Tailwind CSS, Alpine.js, Mailjet, SQL.<br>
> **Period:** May 2025

A civic assistance platform built with **Laravel 12 (PHP 8.2)** and **Filament 3.3** to coordinate practical support between veterans (`veteran`), verified volunteers (`volunteer`), and moderators (`admin`). Accounts pass through an explicit moderation queue before gaining access to request creation, map-pinned coordination, and volunteer fulfillment workflows.

> **Source Repository:** [Denys1209/diplom-project-help-veteranam](https://github.com/Denys1209/diplom-project-help-veteranam)

---

## Key Features

- **Moderated Role & Approval Gate (`CheckApprovalStatus`):** Newly registered users start in an `ApprovalStatus::WAITING` state enforced by custom `check.approval` middleware, directing unverified accounts to `/approval/status` while administrators approve or reject them with written feedback.
- **Filament 3.3 Admin Console:** Manages `UserResource`, `VeteranProfileResource`, `HelpRequestResource`, `HelpCategoryResource`, `RequestCommentResource`, and `RequestPhotoResource`, alongside overview widgets (`UserStatsWidget`, `PendingUsersWidget`, `HelpRequestsOverview`, `LatestHelpRequests`).
- **Interactive Geolocation Requests:** Integrates `dotswan/filament-map-picker` (`latitude` / `longitude` coordinates) with categorized help requests, urgency tiers (`low`, `medium`, `high`, `critical`), optional deadlines, and multi-photo attachments (`request-photos`).
- **Veteran & Volunteer Workflows:** Veterans manage dedicated `VeteranProfile` records (`military_unit`, `service_period`, `needs_description`, visibility toggle) and create/edit help requests; volunteers claim open `pending` requests (`in_progress`), coordinate via request comments (`RequestCommentController`), and mark requests `completed` with a required completion note and optional completion proof photo.
- **Transactional Email Notifications:** Dispatches `UserApprovedNotification` and `UserRejectedNotification` via **Mailjet** (`mailjet/laravel-mailjet`) when moderators update account approval status.

---

## Architecture

```mermaid
flowchart LR
    User["Veteran / Volunteer\n(Laravel Breeze + Blade / Alpine.js)"] -- "HTTPS + check.approval" --> Ctrl["Laravel 12 Controllers\n(HelpRequest · VeteranProfile · Comments)"]
    Admin["Moderator\n(Filament 3.3 Panel)"] --> Res["Filament Resources\n& Dashboard Widgets"]
    Res --> DB[("SQL Database\n(Users · Profiles · Requests · Photos)")]
    Ctrl --> DB
    Res -- "Map Picker" --> Geo["Dotswan Map Picker\n(Lat / Lng Coordinates)"]
    Res -- "UserApproved / Rejected" --> Mail["Mailjet Email\nNotifications"]
```

| Layer                     | Key Files                                                                                   | Purpose                                                                                                      |
| :------------------------ | :------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------- |
| **Auth & Moderation**     | `routes/web.php`, `CheckApprovalStatus.php`, `ApprovalController.php`                       | Laravel Breeze authentication paired with `check.approval` middleware gating all core routes until approved. |
| **Domain & Enums**        | `UserRole`, `ApprovalStatus`, `HelpRequestStatus`, `HelpRequestUrgency`, `PhotoType`        | Strongly typed PHP 8.2 backed enums for role access, moderation states, and request urgency/lifecycle.       |
| **Core Workflows**        | `HelpRequestController.php`, `VeteranProfileController.php`, `RequestCommentController.php` | Request CRUD, photo uploads, volunteer claiming (`volunteer`), completion proof (`complete`), and comments.  |
| **Admin Panel**           | `app/Filament/Resources/*`, `app/Filament/Widgets/*`                                        | Filament 3.3 moderation tables, map-picker location forms, rejection reason prompts, and overview metrics.   |
| **Notifications & Tests** | `UserApprovedNotification.php`, `UserRejectedNotification.php`, `Pest 3.8`                  | Mailjet transactional emails on account review and Pest PHP test suite configuration.                        |

---

## Tech Stack

- **Backend:** PHP 8.2+, Laravel 12, Laravel Breeze 2.3
- **Admin & Maps:** Filament 3.3, Dotswan Filament Map Picker 1.8
- **Frontend:** Blade templates, Tailwind CSS, Alpine.js, Axios, Vite
- **Email & Testing:** Mailjet (`mailjet/laravel-mailjet`), Pest 3.8 (`pest-plugin-laravel`)

---

## Getting Started

### Prerequisites

- PHP 8.2+ & [Composer](https://getcomposer.org/)
- Node.js 18+ & npm
- SQL database (SQLite / MySQL / PostgreSQL)

### Run Locally

```bash
git clone https://github.com/Denys1209/diplom-project-help-veteranam.git
cd diplom-project-help-veteranam
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate
composer run dev
```
