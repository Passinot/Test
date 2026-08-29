# Amrutam Ayurvedic Super App 🌿

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![React Native](https://img.shields.io/badge/React%20Native-0.87-61DAFB.svg)](https://reactnative.dev/)
[![React Navigation](https://img.shields.io/badge/React%20Navigation-7.x-purple.svg)](https://reactnavigation.org/)
[![TanStack Query](https://img.shields.io/badge/TanStack%20Query-5.x-FF4154.svg)](https://tanstack.com/query)
[![Zustand](https://img.shields.io/badge/Zustand-5.x-brown.svg)](https://github.com/pmndrs/zustand)
[![Shopify FlashList](https://img.shields.io/badge/Shopify-FlashList%20v2-brightgreen.svg)](https://shopify.github.io/flash-list/)
[![Tests](https://img.shields.io/badge/Tests-38%20Passing-success.svg)](#testing)

A production-ready, offline-first Ayurvedic Super App architected for extreme scale, reliability, and developer maintainability. Built with **React Native CLI**, **TypeScript**, **Shopify FlashList**, **Zustand**, and **TanStack Query**.

---

## 🌟 Executive Summary & Module Overview

The application is structured into three independent, decoupled domain modules and cross-cutting core infrastructure:

```mermaid
graph TD
    App[App Entry & Providers] --> Nav[Root Navigation Container]
    Nav --> Tab1[Module 1: Consultations]
    Nav --> Tab2[Module 2: Ayurvedic Shop]
    Nav --> Tab3[Module 3: Health Records]
    Nav --> Tab4[Settings & Security]

    subgraph Data Layer
        Repo1[ConsultationRepository]
        Repo2[ShopRepository]
        Repo3[HealthRecordsRepository]
        Gen[Deterministic Seeded Generators]
    end

    subgraph Core Infrastructure
        NetMgr[NetworkManager & Cache]
        SyncQ[Persistent SyncQueue]
        Store[Zustand Client Store + Persist]
        Theme[Theme Context: Light/Dark]
        Toast[Global Animated Toast System]
        Perf[Performance Monitor]
        Crash[Crash Reporter Abstraction]
        Bio[Biometrics Service]
    end

    Tab1 --> Repo1
    Tab2 --> Repo2
    Tab3 --> Repo3
    Repo1 --> Gen
    Repo2 --> Gen
    Repo3 --> Gen
    Repo1 --> NetMgr
    Repo2 --> NetMgr
    Repo3 --> NetMgr
    Repo1 --> SyncQ
    Tab2 --> Store
```

### Module 1: Consultations 🩺
- **Doctor Directory**: Virtualized list supporting **5,000 doctors** with pagination.
- **Search & Multi-Filtering**: Real-time debounced search by name, specialization, city, rating (★ 4.5+), and "Available Today" status.
- **Doctor Profile**: Experience, ratings, consultation fee, languages, and biography.
- **7-Day Slot Picker**: Day-wise tabbed navigation with morning, afternoon, and evening time slots.
- **Edge Case Validation**:
  - Double booking attempt prevention.
  - Expired slot disabling and rejection.
  - Slot conflict detection with real-time UI warnings.
- **Upcoming Consultations & Cancellations**: View bookings, cancel with confirmation modal, and track `pending_sync` status for offline appointments.

### Module 2: Shop 🛒
- **Product Catalog**: Virtualized catalog supporting **20,000 Ayurvedic items**.
- **Infinite Scrolling & Pull-to-Refresh**: Seamless chunked loading without memory bloat.
- **Multi-Filter & Sorting**: Filter by Category (Supplements, Oils, Teas, Skincare, Hair Care, Immunity), Brand (Amrutam, Dabur, Himalaya, Patanjali, etc.), Price Range, and In-Stock status. Sort by Rating, Price Ascending/Descending, or Name.
- **Product Details**: Quantity counter selector, tag explorer, real-time stock indicator, and instant "Add to Cart" / "Buy Now".
- **Cart & Wishlist**:
  - Quantity controls with auto-removal on zero.
  - 10% Ayurvedic Wellness discount on orders over ₹999.
  - Free delivery calculation (orders >= ₹500).
  - Move to cart / remove from wishlist actions.
  - Persisted locally with `AsyncStorage`.
- **Checkout Summary**: Delivery address review, payment method selection (UPI, Card, Cash on Delivery), itemized billing breakdown, and offline-persisted order simulation.

### Module 3: Health Records 📋
- **Patient Timeline**: Chronological patient health history supporting **10,000 records**.
- **5 Clinical Types**:
  1. 🧪 Lab Report
  2. 💊 Prescription
  3. 🩺 Consultation Note
  4. 💉 Vaccination
  5. ⚠️ Allergy Record
- **Group by Month & Year**: Distinct timeline section headers with visual record count badges.
- **Tagging & Search**: Fast filtering across title, description, medical provider, and tags (e.g. `#immunity`, `#diabetes`, `#skin`, `#digestion`).
- **Attachment Viewer Modal**: Full-screen inspection modal for PDF reports and diagnostic image scans with download simulation.
- **Biometric Security**: Option to lock medical records with FaceID / Biometric authentication.

---

## 🏗️ Folder Structure & Architecture Taxonomy

Built following **Clean Layered Architecture** with strict boundary isolation:

```
src/
├── app/                        # Application bootstrap & routing
│   ├── navigation/             # Navigation stacks, tab bar, typed param lists, deep linking
│   │   ├── ConsultationNavigator.tsx
│   │   ├── ShopNavigator.tsx
│   │   ├── RootNavigator.tsx
│   │   ├── RootTabs.tsx
│   │   └── types.ts            # Strict React Navigation type declarations
│   └── providers/              # Root Provider Composer (QueryClient, Theme, Toast, ErrorBoundary)
│       └── AppProviders.tsx
├── core/                       # Cross-cutting platform concerns
│   ├── api/                    # ApiError classes and ApiResult response models
│   ├── auth/                   # Biometric authentication service
│   │   └── biometrics.ts
│   ├── config/                 # Environment configuration (timeouts, failure toggles, dataset sizes)
│   │   └── env.ts
│   ├── errors/                 # Global Error Boundary with custom illustration and reset hook
│   │   └── ErrorBoundary.tsx
│   ├── featureFlags/           # Runtime feature flags and Remote Config mock
│   │   └── featureFlags.ts
│   ├── i18n/                   # Internationalization engine (English + Hindi)
│   │   ├── index.ts
│   │   └── locales/            # Translation dictionary JSONs (en.json, hi.json)
│   ├── logging/                # Logger utility + Pluggable CrashReporter interface
│   │   ├── logger.ts
│   │   └── crashReporter.ts
│   ├── monitoring/             # Performance tracking utility (latency, render times, traces)
│   │   └── performance.ts
│   ├── offline/                # Network manager, API cache, and persistent SyncQueue
│   │   ├── networkManager.ts
│   │   └── syncQueue.ts
│   ├── storage/                # Type-safe AsyncStorage wrapper with key registry
│   │   └── storage.ts
│   ├── theme/                  # Design tokens (Colors, Typography, Spacing, Radius, Dark Mode)
│   │   ├── theme.ts
│   │   └── ThemeContext.tsx
│   └── toast/                  # Animated Toast notification provider
│       └── ToastContext.tsx
├── data/                       # Data access and domain models
│   ├── generators/             # Deterministic indexed mock generators (5k, 20k, 10k datasets)
│   │   ├── doctors.ts
│   │   ├── products.ts
│   │   ├── healthRecords.ts
│   │   └── slots.ts
│   └── repositories/           # Repositories abstracting remote API and caching
│       ├── consultationRepository.ts
│       ├── shopRepository.ts
│       └── healthRecordsRepository.ts
├── modules/                    # Feature modules (independent vertical slices)
│   ├── consultation/           # Doctor listing, details, slot selection, bookings
│   ├── shop/                   # Products, cart, wishlist, checkout, shopStore
│   ├── healthRecords/          # Timeline, record cards, attachment viewer
│   └── settings/               # Dark mode, biometric lock, language toggle, feature flags
└── shared/                     # Reusable design system & utilities
    ├── components/             # Button, Card, Badge, Modal, SearchBar, FilterChip, EmptyState
    ├── hooks/                  # useDebouncedValue, useNetworkStatus
    └── utils/                  # helpers (currency formatting, date formatting, pagination, search)
```

---

## ⚡ Performance Challenge & Scalability Strategy

The assignment requires supporting large datasets (**5,000 Doctors**, **20,000 Products**, **10,000 Health Records**) without UI lag.

### 1. Deterministic Seeded Index Generation (Lazy Virtualization)
Instead of instantiating 20,000 objects in JavaScript memory at launch, all data generators are **pure, seeded mathematical functions**:
```ts
export function generateDoctor(index: number): Doctor {
  const seed = index + 1;
  return {
    id: `doc-${index}`,
    name: `Dr. ${pickFrom(FIRST_NAMES, seed)} ${pickFrom(LAST_NAMES, seed * 2)}`,
    specialization: pickFrom(SPECIALIZATIONS, seed * 3),
    experienceYears: 3 + Math.floor(seededRandom(seed * 4) * 28),
    consultationFee: 299 + Math.floor(seededRandom(seed * 6) * 1200),
    ...
  };
}
```
**Benefits:**
- **Zero Startup Lag**: Initial app boot takes < 50ms with 0MB data overhead.
- **Predictable**: `generateDoctor(42)` produces the exact same record across app launches and tests.
- **Slice on Demand**: Only the requested page (`page * pageSize`) is materialized.

### 2. High-Performance Virtualization with Shopify FlashList
- FlatList in React Native suffers from blank areas and excessive memory during rapid scrolling. FlashList recycles native views (RecyclerView on Android / UICollectionView pattern on iOS).
- All list rows (`DoctorListItem`, `ProductListItem`, `RecordListItem`) are wrapped in `React.memo` with stable `keyExtractor` and `useCallback` press handlers.

### 3. Debounced Search & Memoized Selectors
- Search inputs use `useDebouncedValue(query, 300)` to prevent re-filtering on every keystroke.
- Fine-grained Zustand selectors (`useShopStore(state => state.cartCount())`) ensure components only re-render when their specific slice of state changes.

---

## 🌐 Offline-First & Reliability Architecture

### 1. Cached API Responses
- `mockRequest()` intercepts every repository query. If offline, it immediately serves the cached response from persistent storage with TTL validation.
- TanStack Query is configured with `networkMode: 'offlineFirst'`, `staleTime: 5 mins`, and `gcTime: 30 mins`.

### 2. Persistent Offline SyncQueue
When booking or canceling an appointment offline:
1. The repository creates the booking locally with status `pending_sync` and marks the slot as booked immediately to prevent local slot conflicts.
2. An action is enqueued into `syncQueue` and persisted to `AsyncStorage`.
3. `NetInfo` listens for network connectivity. When internet returns, `syncQueue.process()` automatically dispatches queued actions sequentially with retry tracking (up to 5 retries with backoff).
4. Status changes to `confirmed` once synced.

```mermaid
sequenceDiagram
    participant User
    participant App as Consultation UI
    participant Repo as Repository
    participant Queue as SyncQueue (Persisted)
    participant Net as NetInfo

    User->>App: Book Slot (Offline)
    App->>Repo: createBooking()
    Repo->>Repo: Mark slot booked locally
    Repo->>Queue: enqueue("CREATE_BOOKING", booking)
    Repo-->>App: Return Booking (status: pending_sync)
    App-->>User: Toast: "Booking saved offline. Will sync when back online."

    Note over Net,Queue: Internet Reconnects
    Net->>Queue: Event: isConnected = true
    Queue->>Queue: process()
    Queue->>Repo: Execute handler (status -> confirmed)
    Queue-->>User: Toast / Query Invalidation: Confirmed
```

### 3. Reliability & Chaos Handling Matrix

| Scenario | Handled By | Behavior |
|----------|------------|----------|
| **Slow Network** | `env.slowNetworkMs` | Loading spinners & cached data displayed immediately. |
| **API Timeout** | `Promise.race` with 8s timer | Graceful `ApiError('TIMEOUT')` with retry button. |
| **Random 500 Failures** | `ApiError('RANDOM_FAILURE')` | TanStack Query auto-retries 2x; Toast notifies user. |
| **Invalid JSON / Malformed** | `parseJsonSafely()` | Catches parse errors cleanly and raises `INVALID_JSON`. |
| **Empty / Partial Responses** | Repository guards | Sanitizes undefined fields before reaching UI. |
| **Expired Slots** | `consultationRepository` | Validates `slot.startTime > Date.now()`, rejects with `SLOT_EXPIRED`. |
| **Double Booking / Conflict** | `bookedSlotIds` set | Throws `SLOT_CONFLICT` error with user-friendly toast. |
| **Session Expiration** | 401 Session Interceptor | Catches `SESSION_EXPIRED` and displays re-authentication prompt. |

---

## 🎨 Production Engineering & Design System

1. **Design System**: Shared primitives (`Button`, `Card`, `Badge`, `Modal`, `SearchBar`, `FilterChip`, `ScreenContainer`, `EmptyState`) built with design tokens (`spacing`, `radius`, `typography`, `colors`).
2. **Dark Mode**: Persisted theme preferences with reactive `useTheme()` hook and dynamic palette (`lightColors` / `darkColors`).
3. **Accessibility (a11y)**: All interactive components have `accessibilityRole`, `accessibilityLabel`, `accessibilityState`, and `accessibilityHint`.
4. **Global Animated Toast System**: Smooth spring animations, icon badges (✓, ✕, !, ℹ), dismiss buttons, and accessible `accessibilityLiveRegion="polite"`.
5. **Global Error Boundary**: Traps unexpected render errors, reports to `crashReporter`, and provides a one-tap "Reload screen" reset button.

---

## 🎁 Bonus Features Implemented

| Bonus Feature | Implementation Details | Location |
|---------------|------------------------|----------|
| **Feature Flags** | Runtime toggleable flags (`consultationBooking`, `shopCheckout`, `offlineSync`, `darkModeToggle`) | `src/core/featureFlags/featureFlags.ts` |
| **Remote Config Mock** | Simulated remote config fetching with async sync | `src/core/featureFlags/featureFlags.ts` |
| **Biometric Authentication** | FaceID / Biometric lock guard protecting sensitive medical records | `src/core/auth/biometrics.ts` |
| **Deep Linking** | URL routing for `amrutam://consultation/doctor/:id` and `amrutam://shop/product/:id` | `src/app/navigation/RootNavigator.tsx` |
| **Localization (i18n)** | English & Hindi with reactive language switcher | `src/core/i18n/index.ts` & `src/core/i18n/locales/` |
| **Performance Monitoring** | Traces execution times of queries and list renders | `src/core/monitoring/performance.ts` |
| **Crash Reporting Abstraction** | Pluggable crash reporter (Sentry/Datadog interface) with breadcrumbs | `src/core/logging/crashReporter.ts` |

---

## 🧪 Testing Suite & Validation

The test suite covers **unit tests**, **custom hooks**, **business logic**, and **end-to-end user flows**.

### Running Tests:
```bash
npm test
```

### Type Checking:
```bash
npx tsc --noEmit
```

### Test Coverage Summary:
- **`helpers.test.ts`**: Tests for search normalization, INR currency formatting, date helpers, array pagination, seeded random, and debounce.
- **`shopStore.test.ts`**: Tests for cart increment/decrement, 0-quantity removal, 10% wellness discount, free delivery rules, and wishlist toggling.
- **`consultationRepository.test.ts`**: Tests for slot creation, double booking prevention, expired slot rejection, and cancellation.
- **`shopRepository.test.ts`**: Tests for pagination, category filters, in-stock filters, search queries, and price sorting.
- **`healthRecordsRepository.test.ts`**: Tests for pagination, type filtering, tag filtering, and month grouping.
- **`syncQueue.test.ts`**: Tests for action queuing, sequential processing, retry counts, and subscribers.
- **`hooks.test.ts`**: Tests for `useDebouncedValue` and `useNetworkStatus`.
- **`consultation.e2e.test.tsx`**: E2E test verifying consultation list loading, rendering, and navigation.
- **`shop.e2e.test.tsx`**: E2E test verifying product listing, adding to cart, cart quantity adjustments, and checkout calculation.
- **`App.test.tsx`**: Smoke test verifying app root mounting with all providers.

---

## ⚖️ Trade-Offs & Architectural Justifications

| Technical Choice | Rationale | Trade-off / Mitigation |
|------------------|-----------|------------------------|
| **Zustand vs Redux Toolkit** | Zustand is zero-boilerplate, lightweight (< 1KB), and supports easy selective persistence. | Less built-in devtools time-travel; mitigated with logger utility. |
| **TanStack Query vs custom fetching** | Provides automatic caching, deduping, background refetching, and offline persistence. | Slightly larger bundle size; worth the massive reliability and caching gain. |
| **Deterministic Data Generators vs static JSON** | Enables instant scaling to 20,000 products & 10,000 records without huge bundle size. | Search scans materialized windows; in real production, search would be indexed via SQLite/Algolia. |
| **AsyncStorage vs MMKV** | Built-in React Native compatibility without extra C++ native module linking issues. | MMKV is ~10x faster for multi-megabyte payloads; for current schema sizes, AsyncStorage is lightweight. |

---

## 🚀 Production Roadmap & Future Improvements

1. **MMKV + Encrypted SQLite Storage**: Upgrade `AsyncStorage` to `react-native-mmkv` with SQLCipher encryption for sensitive HIPAA/health record storage.
2. **WorkManager / BGTaskScheduler**: Run background sync jobs when the app is terminated or in background.
3. **OpenAPI / GraphQL Code Generation**: Generate typesafe SDK queries directly from backend OpenAPI schemas.
4. **Detox / Maestro Device Testing**: Add automated CI device UI automation across iOS and Android emulators.
5. **Shared Skeleton Placeholders**: Shimmer placeholder placeholders for list items during initial cold load.
