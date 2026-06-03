# Requirements Document

## Introduction

The Toysorent Admin Portal is a standalone web application for managing a toys rental business. It provides administrators with a dashboard overview, product management, and order tracking capabilities. The portal is built with Vite + React + TypeScript, uses shadcn/ui for components, and connects to a Firebase backend. The main customer-facing app is Kotlin Multiplatform; this admin portal is a separate web application.

## Glossary

- **Admin_Portal**: The web application providing administrative capabilities for the toys rental business
- **Sidebar**: A responsive navigation panel on the left side of the application providing access to all main sections
- **Dashboard**: The landing page displaying placeholder charts summarizing business metrics
- **Products_Table**: A tabular view of all rental products powered by TanStack Table (community edition)
- **Orders_Board**: A Kanban-style board displaying orders organized by fulfillment status
- **Kanban_Column**: A vertical column in the Orders Board representing a specific order status
- **Firebase**: The backend-as-a-service platform providing authentication, database, and hosting services

## Requirements

### Requirement 1: Application Shell and Navigation

**User Story:** As an admin, I want a responsive sidebar navigation layout, so that I can easily access all sections of the portal from any screen size.

#### Acceptance Criteria

1. WHILE the viewport width is at or above 768px, THE Admin_Portal SHALL display the Sidebar in a fixed, persistently visible position on the left side of the layout
2. THE Sidebar SHALL display navigation items for Dashboard, Products, and Orders
3. WHEN a navigation item is clicked, THE Admin_Portal SHALL navigate to the corresponding section without a full page reload and update the browser URL to reflect the active section
4. WHILE the viewport width is below 768px, THE Sidebar SHALL collapse into a hamburger menu icon
5. WHEN the hamburger menu icon is tapped while the viewport width is below 768px, THE Admin_Portal SHALL display the Sidebar as an overlay, and WHEN a navigation item is selected from the overlay, THE Admin_Portal SHALL close the overlay and navigate to the selected section
6. THE Admin_Portal SHALL visually distinguish the currently active navigation item from inactive items in the Sidebar by applying a differentiated style (e.g., background color, font weight, or border indicator)

### Requirement 2: Dashboard View

**User Story:** As an admin, I want to see a dashboard with placeholder charts, so that I have a central overview page ready for future analytics integration.

#### Acceptance Criteria

1. WHEN the admin opens the Admin_Portal at the root URL, THE Admin_Portal SHALL display the Dashboard view as the default landing page
2. THE Dashboard SHALL render at least two placeholder chart areas, each displaying a text label that identifies the future metric it represents (e.g., "Revenue Over Time", "Orders by Status")
3. WHILE the viewport width is 768px or above, THE Dashboard SHALL arrange placeholder chart areas in a multi-column grid of at least two columns
4. WHILE the viewport width is below 768px, THE Dashboard SHALL stack placeholder chart areas in a single column layout
5. Each placeholder chart area SHALL have a minimum height of 200px and a visible border or background to distinguish it from surrounding content

### Requirement 3: Products Management View

**User Story:** As an admin, I want to view all rental products in a table, so that I can browse and manage the product catalog efficiently.

#### Acceptance Criteria

1. WHEN the admin navigates to the Products section, THE Products_Table SHALL display a list of products in a tabular format using TanStack Table (community edition)
2. THE Products_Table SHALL display columns for product name, category, availability status (Available or Rented Out), and rental price formatted with a currency symbol and two decimal places
3. WHEN the admin clicks a sortable column header, THE Products_Table SHALL toggle the sort order of that column in the sequence: ascending, descending, unsorted
4. THE Products_Table SHALL support pagination with a default page size of 10 rows and selectable page size options of 10, 20, and 50
5. WHILE the viewport width is below 768px, THE Products_Table SHALL provide horizontal scrolling to accommodate all columns
6. IF the product list is empty, THEN THE Products_Table SHALL display a placeholder message indicating that no products are available
7. WHILE product data is being fetched, THE Products_Table SHALL display a loading indicator in place of table rows

### Requirement 4: Orders Kanban Board

**User Story:** As an admin, I want to view orders on a Kanban-style board organized by status, so that I can track order progress through the fulfillment pipeline.

#### Acceptance Criteria

1. WHEN the admin navigates to the Orders section, THE Orders_Board SHALL display a Kanban-style board layout
2. THE Orders_Board SHALL display the following Kanban_Columns in order: Order Placed, Order Confirmed, Shipped, Delivered, Cancelled
3. WHEN an order exists in the system, THE Orders_Board SHALL display it as a card in the Kanban_Column matching its current status
4. THE Orders_Board SHALL display the order ID, customer name, and order date (formatted as DD MMM YYYY) on each order card
5. WHILE the viewport width is below 768px, THE Orders_Board SHALL provide horizontal scrolling to access all Kanban_Columns
6. IF no orders exist in the system, THEN THE Orders_Board SHALL display an empty-state message indicating that no orders are available
7. THE Orders_Board SHALL display each Kanban_Column with its status heading visible even when the column contains zero order cards

### Requirement 5: Project Setup and Tooling

**User Story:** As a developer, I want a properly configured Vite + React + TypeScript project with shadcn/ui, so that I can develop the admin portal with a modern, type-safe toolchain.

#### Acceptance Criteria

1. THE Admin_Portal SHALL be bootstrapped as a Vite project with React and TypeScript configuration
2. THE Admin_Portal SHALL integrate shadcn/ui as the component library with a single configured theme applied via CSS variables across all components
3. THE Admin_Portal SHALL use React Router for client-side routing between the Dashboard, Products, and Orders sections
4. THE Admin_Portal SHALL include ESLint and TypeScript strict mode (`strict: true` in tsconfig) such that the build fails on TypeScript type errors and ESLint reports errors on rule violations
5. WHEN a developer runs the install and build commands, THE Admin_Portal SHALL complete dependency installation and production build without errors
6. WHEN a developer starts the development server, THE Admin_Portal SHALL serve the application on localhost and display the default landing page

### Requirement 6: Firebase Integration Preparation

**User Story:** As a developer, I want the Firebase SDK initialized and configured, so that the portal is ready to connect to backend services when details are provided.

#### Acceptance Criteria

1. THE Admin_Portal SHALL include the Firebase SDK (firebase package) as a project dependency listed in package.json
2. THE Admin_Portal SHALL provide a centralized Firebase configuration module that reads the following settings from environment variables: apiKey, authDomain, projectId, storageBucket, messagingSenderId, and appId
3. IF one or more Firebase configuration environment variables are missing or empty, THEN THE Admin_Portal SHALL log a warning to the browser console identifying the missing variables and skip Firebase initialization
4. IF Firebase is not initialized due to missing configuration, THEN THE Admin_Portal SHALL continue to render all views using placeholder or mock data without crashing
