# Implementation Plan: Toysorent Admin Portal

## Overview

Build a Vite + React + TypeScript admin portal with shadcn/ui components, React Router navigation, and Firebase integration. The implementation follows an incremental approach: project setup → layout shell → individual views → data layer → integration wiring.

## Tasks

- [x] 1. Project setup and tooling
  - [x] 1.1 Initialize Vite + React + TypeScript project
    - Scaffold a new Vite project with the React TypeScript template
    - Enable `strict: true` in tsconfig.json
    - Configure ESLint with TypeScript rules
    - Install and configure Tailwind CSS
    - Initialize shadcn/ui with a default theme using CSS variables
    - Install React Router v6, TanStack Table, and fast-check as dependencies
    - Verify `npm install` and `npm run build` complete without errors
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

  - [x] 1.2 Set up Firebase SDK and configuration module
    - Install the `firebase` package
    - Create `src/lib/firebase.ts` with `initializeFirebase()` function
    - Read config from `import.meta.env` variables prefixed with `VITE_FIREBASE_`
    - If any variable is missing/empty, log a `console.warn` listing missing variables and return `null`
    - Export the Firebase app instance (or null)
    - _Requirements: 6.1, 6.2, 6.3_

  - [x] 1.3 Create data service interface and mock implementation
    - Create `src/services/data-service.ts` with `DataService` interface (`getProducts()`, `getOrders()`)
    - Create `src/services/mock-data-service.ts` implementing the interface with realistic sample data
    - Create `src/services/firebase-data-service.ts` as a stub (reads from Firestore when available)
    - Create factory function that returns mock service when Firebase is null
    - _Requirements: 6.4, 3.7, 4.6_

- [x] 2. Application shell and navigation
  - [x] 2.1 Implement the AppShell layout component
    - Create `src/components/layout/AppShell.tsx` with sidebar + content area structure
    - Sidebar is fixed and visible on viewports ≥ 768px
    - Sidebar collapses to hamburger icon on viewports < 768px
    - _Requirements: 1.1, 1.4_

  - [x] 2.2 Implement the Sidebar navigation component
    - Create `src/components/layout/Sidebar.tsx` with nav items for Dashboard (`/`), Products (`/products`), Orders (`/orders`)
    - Highlight active navigation item based on current route
    - On mobile, render as overlay with backdrop; close on navigation or backdrop click
    - _Requirements: 1.2, 1.3, 1.5, 1.6_

  - [x] 2.3 Configure React Router with route definitions
    - Set up `BrowserRouter` in `src/main.tsx`
    - Define routes: `/` → DashboardView, `/products` → ProductsView, `/orders` → OrdersView
    - Wrap routes in AppShell layout
    - Verify navigation updates URL without full page reload
    - _Requirements: 1.3, 5.3_

- [x] 3. Checkpoint - Ensure project builds and navigation works
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Dashboard view
  - [x] 4.1 Implement the Dashboard view with placeholder charts
    - Create `src/views/DashboardView.tsx`
    - Render at least two placeholder chart areas with labels (e.g., "Revenue Over Time", "Orders by Status")
    - Each area: min-height 200px, visible border/background using shadcn/ui Card component
    - Responsive grid: ≥ 2 columns on desktop (≥ 768px), single column on mobile
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 5. Products management view
  - [x] 5.1 Implement Products table with TanStack Table
    - Create `src/views/ProductsView.tsx`
    - Configure TanStack Table with columns: name, category, availability status, rental price
    - Format rental price as `$X.XX` using a formatting utility
    - Implement sortable column headers with toggle cycle: ascending → descending → unsorted
    - Implement pagination with default page size 10, selectable options 10/20/50
    - Show loading indicator while data is being fetched
    - Show "No products available" message when list is empty
    - Enable horizontal scrolling on viewports < 768px
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_

  - [x] 5.2 Create price formatting utility
    - Create `src/utils/format-price.ts` with function that formats numbers to `$X.XX`
    - Handle edge cases (zero, large numbers, rounding)
    - _Requirements: 3.2_

  - [ ]* 5.3 Write property test for price formatting
    - **Property 1: Price formatting produces valid currency string**
    - Use fast-check to generate arbitrary non-negative numbers
    - Assert output matches `$X.XX` pattern with exactly two decimal places
    - **Validates: Requirements 3.2**

  - [ ]* 5.4 Write property test for sorting invariant
    - **Property 2: Sorting preserves ordering invariant**
    - Use fast-check to generate random product arrays
    - Sort by each sortable column in ascending and descending order
    - Assert ordering holds (each element ≤ or ≥ next by sort key)
    - **Validates: Requirements 3.3**

  - [ ]* 5.5 Write property test for pagination
    - **Property 3: Pagination produces correct page slices**
    - Use fast-check to generate lists of varying length and page sizes (10, 20, 50)
    - Assert correct slice indices and total page count equals `ceil(N / P)`
    - **Validates: Requirements 3.4**

- [x] 6. Checkpoint - Ensure products view renders correctly
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Orders Kanban board view
  - [x] 7.1 Implement Orders Kanban board
    - Create `src/views/OrdersView.tsx`
    - Render 5 Kanban columns in order: Order Placed, Order Confirmed, Shipped, Delivered, Cancelled
    - Each order card displays: order ID, customer name, formatted date (DD MMM YYYY)
    - Column headers always visible even when column is empty
    - Show "No orders available" message when no orders exist
    - Enable horizontal scrolling on viewports < 768px
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

  - [x] 7.2 Create date formatting utility
    - Create `src/utils/format-date.ts` with function that formats Date to `DD MMM YYYY`
    - Handle invalid dates gracefully (return "Invalid date")
    - _Requirements: 4.4_

  - [x] 7.3 Create order grouping utility
    - Create `src/utils/group-orders.ts` with function that groups orders by status into columns
    - Ensure each order appears in exactly one column matching its status
    - _Requirements: 4.3_

  - [ ]* 7.4 Write property test for order grouping
    - **Property 4: Orders are grouped into correct status columns**
    - Use fast-check to generate random orders with random statuses
    - Assert each order is placed in the column matching its status and no duplicates
    - **Validates: Requirements 4.3**

  - [ ]* 7.5 Write property test for date formatting
    - **Property 5: Date formatting produces DD MMM YYYY output**
    - Use fast-check to generate random valid Date objects
    - Assert output matches `DD MMM YYYY` pattern
    - **Validates: Requirements 4.4**

- [x] 8. Integration and wiring
  - [x] 8.1 Wire data service into Products view
    - Connect ProductsView to the data service factory
    - Fetch products on mount, handle loading/error/empty states
    - Display error message with retry option on fetch failure
    - _Requirements: 3.1, 3.6, 3.7, 6.4_

  - [x] 8.2 Wire data service into Orders view
    - Connect OrdersView to the data service factory
    - Fetch orders on mount, handle loading/error/empty states
    - Display error message with retry option on fetch failure
    - _Requirements: 4.1, 4.6, 6.4_

  - [ ]* 8.3 Write unit tests for core components
    - Test Sidebar renders 3 navigation items with correct labels
    - Test active nav item has distinct styling
    - Test Dashboard renders ≥ 2 placeholder chart areas
    - Test Products table shows loading/empty states
    - Test Orders board renders 5 columns in correct order
    - Test Firebase config module warns on missing vars and returns null
    - _Requirements: 1.2, 1.6, 2.2, 3.6, 3.7, 4.2, 4.6, 6.3_

- [x] 9. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The project uses TypeScript throughout; all code examples and implementations use TypeScript
- shadcn/ui components are copy-pasted into the project (no runtime dependency lock-in)
- Mock data service ensures the app is fully functional without Firebase credentials

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3", "2.1"] },
    { "id": 2, "tasks": ["2.2", "2.3"] },
    { "id": 3, "tasks": ["4.1", "5.1", "5.2"] },
    { "id": 4, "tasks": ["5.3", "5.4", "5.5", "7.1", "7.2", "7.3"] },
    { "id": 5, "tasks": ["7.4", "7.5", "8.1", "8.2"] },
    { "id": 6, "tasks": ["8.3"] }
  ]
}
```
