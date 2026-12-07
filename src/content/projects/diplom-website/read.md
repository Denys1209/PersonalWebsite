# Anytour Travel Agency — Customer Website (`diplom-website`)

> **Overview:** Customer-facing Next.js 14 travel agency storefront for searching tours, browsing country hotels and reviews, managing bookings, and saving favorites.<br>
> **Role:** Team Lead & Full-Stack Engineer (led 5-person team, built Next.js App Router UI, NextAuth JWT flows & typed API integration).<br>
> **Stack:** Next.js 14, React, TypeScript, NextUI v2, Tailwind CSS, NextAuth, Axios, Zod, Framer Motion.

The customer-facing **Next.js 14 + TypeScript** web application for our full-stack travel & tour agency platform, built as the final cross-functional capstone project at **Step Academy**.

Users can search and filter tours by destination, dates, and traveler count, explore hotels and activities by country, leave reviews, save favorites, and manage bookings in their personal profile — all backed by our ASP.NET Core 8 REST API and shared TypeScript DTOs.

> **Related Repositories**
> - **Backend REST API (.NET 8 + PostgreSQL):** [Diplom-2024-step/DiplomWebApi](https://github.com/Diplom-2024-step/DiplomWebApi)
> - **Admin Panel (Next.js 14):** [Diplom-2024-step/admin-panel-diplom](https://github.com/Diplom-2024-step/admin-panel-diplom)
> - **Shared TypeScript DTOs:** [Diplom-2024-step/AppDtos](https://github.com/Diplom-2024-step/AppDtos)

---

## Screenshots

> _Note: Screenshots show the live Ukrainian-language UI with placeholder travel branding created by the student design team._

### 1. Discovery & Interactive Search

![Homepage and Tour Search](projects/diplom-website/homepage.webp)

_Landing page with full-bleed hero slider, country navigation dropdown (`Країни`), and live API-backed tour search widget (departure city, destination, date range, and traveler selector)._

|                        Hot Deals Bento Grid                        |                      Filtered Search Results (`Київ → Барселона`)                       |
| :----------------------------------------------------------------: | :-------------------------------------------------------------------------------------: |
|  ![Hot Deals Bento Grid](projects/diplom-website/hot-deals.webp)   |         ![Filtered Search Results](projects/diplom-website/search-results.webp)         |
| _Featured destinations & live pricing pulled from `DiplomWebApi`._ | _Dynamic search & filter results on `/tours` with duration badges and filter controls._ |

### 2. Tours, Country Hotels, Gallery & Reviews

|                            Tours Catalog                             |                       Country Hotels Catalog (`Іспанія`)                        |
| :------------------------------------------------------------------: | :-----------------------------------------------------------------------------: |
|     ![Tours Catalog](projects/diplom-website/tours-catalog.webp)     |     ![Country Hotels Catalog](projects/diplom-website/country-hotels.webp)      |
| _Tour cards with photography, star ratings, durations, and pricing._ | _Country-scoped hotel recommendations & nightly pricing (`/[country]/hotels`)._ |

|                         Tour Detail & Booking                          |                  Hotel Detail & Custom Pricing                   |
| :--------------------------------------------------------------------: | :--------------------------------------------------------------: |
|     ![Tour Detail Page](projects/diplom-website/tour-detail.webp)      | ![Hotel Detail Page](projects/diplom-website/hotel-detail.webp)  |
| _`Tour / Hotel / Reviews` tabs, flight schedule, and booking summary._ | _Configurable guest & date pickers with live total calculation._ |

|                        Hotel Photo Gallery                         |                   Guest Reviews Carousel (`Відгуки`)                    |
| :----------------------------------------------------------------: | :---------------------------------------------------------------------: |
| ![Hotel Photo Gallery](projects/diplom-website/hotel-gallery.webp) |   ![Hotel Guest Reviews](projects/diplom-website/hotel-reviews.webp)    |
|           _Full-size interactive hotel photo carousel._            | _Verified traveler reviews with avatars, star ratings, and timestamps._ |

### 3. Authentication, Bookmarks & User Cabinet

![Bookmarked Tours](projects/diplom-website/bookmarked-tours.webp)

_Authenticated `/tours` view with active user avatar and persisted gold bookmark toggles on tour cards._

|                           Sign-In (`NextAuth + JWT`)                           |                              User Cabinet (`/profile`)                               |
| :----------------------------------------------------------------------------: | :----------------------------------------------------------------------------------: |
|            ![Sign-In Page](projects/diplom-website/auth-login.webp)            |              ![User Profile](projects/diplom-website/user-profile.webp)              |
| _Login flow supporting email/username, password toggle, and account recovery._ | _User cabinet with tabs for Booked Tours, Completed Tours, Favorites, and Comments._ |

|                       Recently Viewed History & Favorites                        |                              About Us                               |
| :------------------------------------------------------------------------------: | :-----------------------------------------------------------------: |
|  ![Profile History and Favorites](projects/diplom-website/profile-history.webp)  |       ![About Us Page](projects/diplom-website/about-us.webp)       |
| _Browsing history (`Історія переглядів`) and saved favorites inside `/profile`._ | _Custom geometric brand grid highlighting agency metrics and team._ |

---

## Key Features

- **Interactive Tour Search & Discovery:** Search and filter tours by departure city, destination country, travel dates, and number of adults/children.
- **Country Hotels & Activities:** Browse hotels grouped by country (`/[country]/hotels`), view detailed hotel pages, amenities, photos, and explore available activities (`/[country]/hotels/[id]/activities`).
- **Full Authentication & Account Flows:** Registration, login, email confirmation, and password recovery powered by **NextAuth** + JWT integration with `DiplomWebApi`.
- **User Cabinet (`/profile`):** Manage personal details, view booking/order history, reviews, and favorite tours & hotels.
- **Responsive Modern UI:** Built with **NextUI v2 (HeroUI)**, **Tailwind CSS**, **Framer Motion** animations, and **Swiper** carousels.
- **End-to-End Type Safety:** Shares auto-generated TypeScript contracts (`AppDtos` git submodule) directly with the C# backend and validates payloads with **Zod**.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router, Turbopack), React, TypeScript
- **UI & Styling:** NextUI v2 (`@nextui-org/react`), Tailwind CSS, Tailwind Variants, Framer Motion, Swiper, Lucide Icons, Iconify
- **Authentication & API:** NextAuth, Axios, JSON Web Tokens (`jsonwebtoken`), Zod
- **Shared Contracts:** `AppDtos` (git submodule generated from `DiplomWebApi` via TypeGen)
- **Tooling:** ESLint, Prettier

---

## Pages & Routes

| Route                                                                    | Description                                                           |
| :----------------------------------------------------------------------- | :-------------------------------------------------------------------- |
| `/`                                                                      | Landing page with hero banner, tour search bar, and featured sections |
| `/tours` & `/tours/[id]`                                                 | Tour catalog with dynamic filtering, sorting, and detailed tour view  |
| `/[country]/hotels`                                                      | Country-specific hotel catalog                                        |
| `/[country]/hotels/[id]`                                                 | Hotel detail page with amenities, gallery, and reviews                |
| `/[country]/hotels/[id]/activities`                                      | Activities available for a specific hotel                             |
| `/profile`                                                               | Authenticated user cabinet (bookings, profile, favorites, comments)   |
| `/AboutUs`                                                               | Agency story, statistics, and team overview                           |
| `/auth/login`, `/auth/registrate`                                        | User sign-in and registration                                         |
| `/auth/confirm-email`                                                    | Email verification flow                                               |
| `/auth/forgot-password`, `/auth/recovery-password`, `/auth/new-password` | Full password reset flow                                              |

---

## Project Structure

```text
diplom-website/
├── app/                # Next.js App Router pages, layouts, and API routes (NextAuth, login, register)
├── AppDtos/            # Shared TypeScript DTOs (git submodule synced with DiplomWebApi)
├── components/         # Feature-organized UI components (tours, hotels, activities, reviews, profile, layouts, shared)
├── service/            # Typed Axios CRUD, relation, and user service clients
├── hooks/              # Custom React hooks
├── types/              # Session, JWT token, and component TypeScript types
├── utils/              # Axios instance, image helpers, and text formatting utilities
├── config/             # Site & navigation configuration
└── projects/diplom-website/   # README screenshots
```

---

## Getting Started

### Prerequisites

- [Node.js 18+](https://nodejs.org/)
- Running instance of **[DiplomWebApi](https://github.com/Diplom-2024-step/DiplomWebApi)** (default: `http://localhost:5227`)

### 1. Clone with submodules

```bash
git clone --recurse-submodules https://github.com/Diplom-2024-step/diplom-website.git
cd diplom-website
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your local values:

```env
NEXT_PUBLIC_BASE_URL=http://localhost:5227
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
SECRET_KEY=your_jwt_secret_key
```

### 4. Start the development server

```bash
npm run dev
```

Open **`http://localhost:3000`** in your browser.

### Available Scripts

- `npm run dev` — Start the Next.js development server with Turbopack
- `npm run build` — Build the production bundle
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint with auto-fix

---

## Team & Context

Built as the final graduation project at **Step Academy** by a cross-functional team of **3 web designers** and **2 software engineers**, coordinated using **Azure DevOps** and **GitHub**.

- **Team Lead & Full-Stack Engineer:** [Denys Ilchenko](https://github.com/Denys1209)
- **Collaborators:** [MariykoVladislav](https://github.com/MariykoVladislav), [ArtemSharaievskyi](https://github.com/ArtemSharaievskyi)
