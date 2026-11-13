# Spenloft — Personal Finance, With Intentional Clarity

A mobile-first React Native / Expo SDK 57 / TypeScript frontend for personal financial intelligence. Spenloft balances minimalist fintech design aesthetics with real financial intelligence: dynamic multi-currency management (defaulting to INR `₹`), the **PacePilot** Safe-to-Spend calculator, the **SpendLab** purchase simulator, and deep category budgeting analytics.

---

## Key Features

### 1. Dashboard & Financial Overview
- **Real-Time Financial Position**: Liquid cash balance, monthly income, monthly expenses, and net saved amounts.
- **PacePilot Hero Card**: Displays the live recommended daily safe-to-spend allowance, with guardrails for *Days to Income*, *Bills Reserved*, and *Safety Buffer*.
- **Spending Allocation & Horizons**: Category breakdowns, goal previews, and upcoming bill reminders.

### 2. Multi-Currency Engine
- **INR (`₹`) Default**: Built with Indian Rupee as the primary default currency using `en-IN` Lakh/Crore grouping.
- **Global Currency Switcher**: Instant switching between 50+ world currencies including USD (`$`), EUR (`€`), GBP (`£`), AED (`د.إ`), SGD (`S$`), AUD (`A$`), CAD (`C$`), and zero-decimal JPY (`¥`).
- **Data Integrity**: Changing display currency dynamically formats presentation without altering or converting underlying recorded transaction ledger values.

### 3. PacePilot — Safe-to-Spend Calculator
- Computes safe daily spending from liquid balance minus committed upcoming bills and emergency safety cushions, divided across remaining days until next scheduled income.
- Automatically adjusts pacing status: *Comfortable Pace*, *Steady Pace*, *Tight Pace*, and *Pace Exhausted*.

### 4. SpendLab — Purchase Simulator
- Safe, hypothetical purchase sandbox allowing users to test potential purchases against their daily pace, monthly budget, and cash reserves.
- **Strict Data Isolation**: Simulations remain completely isolated from account records and analytics charts until explicitly committed to the ledger.

### 5. Insights & Financial Intelligence
- **Spending Rhythm**: Bar chart visualizing period expenses and income across selectable time periods (*This Month*, *Last Month*, *Quarter*, *Year*, *All Time*).
- **Month-over-Month Comparisons**: Expense, income, net cashflow, and category variances with zero-baseline mathematical guards.
- **Budget Intelligence**: Progress indicators and explainable warnings for categories approaching (80–100%) or exceeding (>100%) limits.
- **Savings Pacing**: Target completion trajectories and required monthly pacing recommendations.

### 6. Activity & Goals
- Searchable and filterable transaction timeline with expense/income entry, custom dates, payment methods, notes, and image receipt attachments.
- CSV transaction export.
- Savings goal tracking with target dates and fund allocation.

---

## Architecture Overview

```
finX - phone/
├── assets/                 # Brand assets, goal photography, and icons
├── components/
│   ├── ui.tsx             # Design system: Card, Button, Pill, Row, Progress, T
│   ├── Navigation.tsx     # Responsive navigation (bottom tabs < 650px, top bar >= 650px)
│   ├── Overlays.tsx       # Modals: Add/Edit Txn, SpendLab, PacePilot, Settings, Goals
│   └── PacePilotCard.tsx  # Responsive PacePilot dashboard card
├── lib/
│   ├── FinanceContext.tsx # Central application state, persistence & responsiveness
│   ├── currencies.ts      # Multi-currency definitions, locale formatting, search
│   ├── data.ts            # Type definitions, category metadata, money() formatter
│   ├── pacepilot.ts       # PacePilot safe-to-spend algorithms & status rules
│   ├── spendlab.ts        # SpendLab simulation engine & affordability verdicts
│   └── insights.ts        # Financial intelligence: trends, comparisons & budgeting
├── screens/
│   ├── OverviewScreen.tsx # Main dashboard
│   ├── ActivityScreen.tsx # Searchable transaction history & CSV export
│   ├── InsightsScreen.tsx # Spending rhythm, category breakdown & budget analytics
│   ├── GoalsScreen.tsx    # Savings targets and fund allocations
│   └── AssistantScreen.tsx# Contextual fintech companion
└── tests/                 # Automated unit, integration, responsive & QA suites
```

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation
```bash
npm install
```

### Running Locally
```bash
# Start the Expo development server (offline mode supported)
npx expo start --offline
```

Open `http://localhost:8081` in your browser.

---

## Technical Validation & Testing

Run the automated test suites:

```bash
# 1. Type Safety Check
npx tsc --noEmit

# 2. Production Web Bundle Export
npx expo export -p web

# 3. Unit Calculation Tests (Phase 4 & Zero-Baseline Math)
node tests/insights-calculations.test.cjs

# 4. Spenloft Signature Core Suite
node tests/spenloft.cjs

# 5. Application Flows Suite
node tests/flows.cjs

# 6. Extended Suite (Receipts, CSV Export, Reminders, Data Reset)
node tests/extended.cjs

# 7. Insights & Dynamic Currency Switching Suite
node tests/insights.cjs

# 8. Responsive Viewport Suite (360px to 1440px)
node tests/phase5-responsive.cjs

# 9. Phase 6 Comprehensive Final Quality Audit
node tests/phase6-qa-final.cjs
```

---

## Security & Persistence Architecture

1. **Local-Only Storage**: All financial records, preferences, and simulation states are persisted locally in `AsyncStorage` (`spenloft-experience-v1` and `finx-experience-v1`).
2. **No Bank-Grade Security Claim**: This application operates as a client-side frontend demo and companion. It does not connect to live banking APIs, does not store credentials or bank secrets, and does not claim to provide bank-grade encryption or centralized automated backups.
3. **Input Sanitization**: User-entered amounts and dates undergo strict numeric boundaries and calendar format validation before state commits. All text nodes render safely through React Native components with no `dangerouslySetInnerHTML`.
4. **Environment Variables**: No external third-party API keys or runtime secret environment variables are required for standard local operation.
