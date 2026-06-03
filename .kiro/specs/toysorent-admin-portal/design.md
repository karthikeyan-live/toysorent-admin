# Design Document

## Overview

The Toysorent Admin Portal is a single-page application (SPA) built with Vite, React, TypeScript, and shadcn/ui. It provides administrators with three core views — Dashboard, Products, and Orders — wrapped in a responsive sidebar navigation shell. The application connects to Firebase for backend services but degrades gracefully when Firebase configuration is absent, rendering views with mock data.

### Key Design Decisions

1. **Vite + React + TypeScript**: Fast development iteration with type safety. Vite provides instant HMR and optimized production builds.
2. **shadcn/ui**: Copy-paste component library built on Radix UI primitives and Tailwind CSS. Provides accessible, customizable components without runtime dependency lock-in.
3. **TanStack Table (community edition)**: Headless table library for the Products view, providing sorting, pagination, and flexible rendering.
4. **React Router v6**: Client-side routing with URL synchronization and no full-page reloads.
5. **Firebase SDK**: Initialized from environment variables with graceful fallback to mock data when unconfigured.
6. **CSS Variables for theming**: Single theme applied consistently across all shadcn/ui components.

## Architecture

```mermaid
graph TD
    subgraph Browser
        A[Vite Dev Server / Static Build]
        B[React App]
        C[React Router]
        D[App Shell + Sidebar]
        E[Dashboard View]
        F[Products View]
        G[Orders View]
    end

    subgraph External
        H[Firebase Backend]
    end

    A --> B
    B --> C
    C --> D
    D --> E
    D --> F
    D --> G
    F --> H
    G --> H
```

### Application Layers

1. **Routing Layer** — React Router manages URL-based navigation between views.
2. **Layout Layer** — App Shell with responsive sidebar provides consistent navigation chrome.
3. **View Layer** — Dashboard, Products, and Orders views render their respective content.
4. **Data Layer** — Firebase service modules fetch data; a mock data layer provides fallback when Firebase is unconfigured.
5. **UI Layer** — shadcn/ui components styled via Tailwind CSS and CSS variables.

## Components and Interfaces

### App Shell (`AppShell`)

```typescript
interface AppShellProps {
  children: React.ReactNode;
}
```

- Renders the sidebar navigation and a content area.
- On viewports ≥ 768px: sidebar is fixed and visible.
- On viewports < 768px: sidebar collapses to a hamburger icon; tapping opens an overlay.

### Sidebar (`Sidebar`)

```typescript
interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType;
}

interface SidebarProps {
  items: NavItem[];
  currentPath: string;
  onNavigate: (path: string) => void;
  isMobileOpen?: boolean;
  onClose?: () => void;
}
```

- Displays navigation items for Dashboard (`/`), Products (`/products`), Orders (`/orders`).
- Highlights the active item based on current route.
- Mobile overlay mode with backdrop click to close.

### Dashboard View (`DashboardView`)

```typescript
interface PlaceholderChart {
  id: string;
  label: string;
}
```

- Renders placeholder chart areas in a responsive grid (≥ 2 columns on desktop, single column on mobile).
- Each chart area: min-height 200px, visible border/background, text label.

### Products View (`ProductsView`)

```typescript
interface Product {
  id: string;
  name: string;
  category: string;
  availabilityStatus: "Available" | "Rented Out";
  rentalPrice: number;
}

interface ProductsTableConfig {
  pageSize: 10 | 20 | 50;
  sortColumn: keyof Product | null;
  sortDirection: "asc" | "desc" | null;
  currentPage: number;
}
```

- Uses TanStack Table for rendering, sorting, and pagination.
- Columns: name, category, availability status, rental price (formatted as `$X.XX`).
- Sortable columns toggle: ascending → descending → unsorted.
- Pagination: default 10 rows, selectable 10/20/50.
- Loading state shows skeleton/spinner in place of rows.
- Empty state shows placeholder message.
- Horizontal scroll on mobile.

### Orders View (`OrdersView`)

```typescript
type OrderStatus =
  | "Order Placed"
  | "Order Confirmed"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

interface Order {
  id: string;
  customerName: string;
  orderDate: Date;
  status: OrderStatus;
}

interface OrderCard {
  orderId: string;
  customerName: string;
  formattedDate: string; // DD MMM YYYY
}
```

- Kanban board with 5 columns in fixed order.
- Each order card displays: order ID, customer name, formatted date.
- Column headers always visible even when empty.
- Horizontal scroll on mobile.
- Empty state message when no orders exist.

### Firebase Configuration Module

```typescript
interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

function initializeFirebase(): FirebaseApp | null;
```

- Reads config from `import.meta.env` (Vite environment variables prefixed with `VITE_`).
- If any variable is missing/empty: logs warning with names of missing vars, returns null.
- App continues rendering with mock data when Firebase is null.

### Data Service Interface

```typescript
interface DataService {
  getProducts(): Promise<Product[]>;
  getOrders(): Promise<Order[]>;
}
```

- Two implementations: `FirebaseDataService` (real) and `MockDataService` (fallback).
- Factory function selects implementation based on Firebase initialization state.

## Data Models

### Product

| Field              | Type                          | Description                          |
|--------------------|-------------------------------|--------------------------------------|
| id                 | string                        | Unique product identifier            |
| name               | string                        | Product display name                 |
| category           | string                        | Product category                     |
| availabilityStatus | "Available" \| "Rented Out"   | Current rental status                |
| rentalPrice        | number                        | Price in currency units (e.g., USD)  |

### Order

| Field        | Type        | Description                                    |
|--------------|-------------|------------------------------------------------|
| id           | string      | Unique order identifier                        |
| customerName | string      | Name of the customer                           |
| orderDate    | Date        | Date the order was placed                      |
| status       | OrderStatus | Current fulfillment status                     |

### OrderStatus Enum Values (ordered for Kanban columns)

1. Order Placed
2. Order Confirmed
3. Shipped
4. Delivered
5. Cancelled

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Price formatting produces valid currency string

*For any* non-negative number, the price formatting function SHALL produce a string matching the pattern `$X.XX` where X.XX is the number rounded to exactly two decimal places.

**Validates: Requirements 3.2**

### Property 2: Sorting preserves ordering invariant

*For any* list of products and any sortable column, when sorted in ascending order, each element's sort-key value SHALL be less than or equal to the next element's sort-key value; when sorted in descending order, each element's sort-key value SHALL be greater than or equal to the next element's sort-key value.

**Validates: Requirements 3.3**

### Property 3: Pagination produces correct page slices

*For any* list of N products and any valid page size P (10, 20, or 50), requesting page K SHALL return items from index `K * P` to `min((K + 1) * P, N) - 1`, and the total number of pages SHALL equal `ceil(N / P)`.

**Validates: Requirements 3.4**

### Property 4: Orders are grouped into correct status columns

*For any* set of orders, the grouping function SHALL place each order into the Kanban column that matches its `status` field, and no order SHALL appear in more than one column.

**Validates: Requirements 4.3**

### Property 5: Date formatting produces DD MMM YYYY output

*For any* valid Date object, the date formatting function SHALL produce a string matching the pattern `DD MMM YYYY` where DD is a zero-padded day (01–31), MMM is a three-letter English month abbreviation, and YYYY is the four-digit year.

**Validates: Requirements 4.4**

## Error Handling

### Firebase Initialization Failure

- **Trigger**: One or more `VITE_FIREBASE_*` environment variables are missing or empty.
- **Behavior**: Log a `console.warn` listing the missing variables. Return `null` from `initializeFirebase()`.
- **Fallback**: Data service factory returns `MockDataService`, all views render with mock data.

### Network / Data Fetch Errors

- **Products fetch failure**: Display an error message in the table area with a retry option.
- **Orders fetch failure**: Display an error message in the board area with a retry option.
- **Behavior**: Errors are caught at the data service layer and surfaced to the UI via React state (e.g., `isError` flag from a data-fetching hook).

### Empty Data States

- **Empty products list**: Products table shows "No products available" placeholder.
- **Empty orders list**: Orders board shows "No orders available" placeholder.
- **Individual empty Kanban column**: Column header remains visible; column body is empty.

### Invalid Data

- **Missing fields on product/order**: Omit the record from display or show fallback text ("N/A"). Log a warning.
- **Invalid date values**: Display "Invalid date" in the order card date field rather than crashing.

## Testing Strategy

### Test Framework

- **Unit/Component Tests**: Vitest + React Testing Library
- **Property-Based Tests**: fast-check (integrated with Vitest)
- **E2E Tests** (optional, future): Playwright

### Unit Tests (Example-Based)

Focus on specific scenarios and edge cases:

- Sidebar renders 3 navigation items with correct labels and paths.
- Active nav item receives distinct styling class.
- Mobile hamburger appears at < 768px viewport.
- Dashboard renders ≥ 2 placeholder chart areas with labels.
- Products table shows loading indicator during fetch.
- Products table shows empty-state message when list is empty.
- Orders board renders 5 columns in correct order.
- Orders board shows empty-state message when no orders exist.
- Firebase config module warns on missing env vars and returns null.
- App renders all views without crashing when Firebase is not initialized.

### Property-Based Tests

Each property test runs a minimum of 100 iterations using fast-check.

| Property | Tag | Description |
|----------|-----|-------------|
| 1 | Feature: toysorent-admin-portal, Property 1: Price formatting produces valid currency string | Generate random non-negative numbers; assert formatted output matches `$X.XX` |
| 2 | Feature: toysorent-admin-portal, Property 2: Sorting preserves ordering invariant | Generate random product arrays; sort by each column; assert ordering holds |
| 3 | Feature: toysorent-admin-portal, Property 3: Pagination produces correct page slices | Generate lists of varying length; paginate with 10/20/50; assert correct slices and page count |
| 4 | Feature: toysorent-admin-portal, Property 4: Orders are grouped into correct status columns | Generate random orders with random statuses; group; assert each order is in correct column |
| 5 | Feature: toysorent-admin-portal, Property 5: Date formatting produces DD MMM YYYY output | Generate random valid Dates; format; assert output matches DD MMM YYYY pattern |

### Smoke Tests

- `npm install` completes without errors.
- `npm run build` produces output in `dist/` without errors.
- TypeScript strict mode is enabled (`strict: true` in tsconfig.json).
- ESLint config is present and reports on rule violations.
- Firebase SDK listed in package.json dependencies.

### Integration Tests

- Navigation between routes updates URL and renders correct view.
- Products view fetches and displays data from mock data service.
- Orders view fetches and displays data from mock data service.

