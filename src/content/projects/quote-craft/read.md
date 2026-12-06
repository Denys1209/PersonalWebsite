# QuoteCraft

> **Overview:** Web study platform helping Irish Leaving Certificate English students search literature quotes by speaker or theme, attach study notes, and bookmark favorites.<br>
> **Role:** Solo Full-Stack Engineer (Next.js App Router frontend, HeroUI components, NextAuth JWT integration & .NET 9 REST API).<br>
> **Stack:** Next.js, React, TypeScript, HeroUI v2, Tailwind CSS, NextAuth, Zod, .NET 9 / PostgreSQL.

A **Next.js + HeroUI** study platform built for **Irish Leaving Certificate English** students to quickly search literature quotes by speaker, text, or theme tags, attach personal study notes, and save favorites.

> **Live Frontend:** [quote-craft-omega.vercel.app](https://quote-craft-omega.vercel.app) · **Backend API (.NET 9 + PostgreSQL):** [Denys1209/projectQuotesWebApi](https://github.com/Denys1209/projectQuotesWebApi)

---

## Key Features

- **Fast Quote Discovery (Guest & Authenticated):** Search and filter literature quotes by speaker (`Who said`), tags, text, or keywords, with sorting and quick filter reset.
- **Create & Organize Quotes:** Authenticated users can create quotes tied to literary texts, authors, acts, scenes, and characters, tag them by theme, and choose whether to share them publicly.
- **Personal Study Notes & Favorites:** Attach personal analysis notes (`NoteOnQuote`) and bookmark key quotes for exam revision.
- **Modern Responsive UI:** Built with **Next.js App Router (Turbopack)**, **HeroUI v2**, **Tailwind CSS**, **Framer Motion**, and **Lucide Icons**.
- **Type-Safe API Integration:** Consumes shared TypeScript DTOs (`appDtos/`) generated from **[projectQuotesWebApi](https://github.com/Denys1209/projectQuotesWebApi)** via TypeGen, with **NextAuth** + JWT authentication and **Zod** validation.

---

## Architecture

```mermaid
flowchart LR
    UI["QuoteCraft\n(Next.js + HeroUI + TypeScript)"] -- "REST / JSON + JWT" --> API["projectQuotesWebApi\n(.NET 9 Clean Architecture)"]
    API -- "EF Core 9 / Npgsql" --> DB[("PostgreSQL")]
    API -- "Mailjet" --> Mail["Email Verification\n& Password Reset"]
```

---

## Tech Stack

- **Framework:** Next.js (App Router, Turbopack), React, TypeScript
- **UI & Styling:** HeroUI v2 (`@heroui/*`), Tailwind CSS, Framer Motion, `next-themes`, Lucide Icons
- **Auth & Data:** NextAuth, Axios, Zod, shared `appDtos`

---

## Getting Started

### Prerequisites

- [Node.js 18+](https://nodejs.org/)
- Running instance of **[projectQuotesWebApi](https://github.com/Denys1209/projectQuotesWebApi)**

### 1. Clone & install dependencies

```bash
git clone https://github.com/Denys1209/QuoteCraft.git
cd QuoteCraft
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and set your local API URL and secrets:

```env
NEXT_PUBLIC_BASE_URL=http://localhost:5000/api/v1/
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
SECRET_KEY=your_jwt_secret_key
```

### 3. Run the development server

```bash
npm run dev
```

Open **`http://localhost:3000`** in your browser.
