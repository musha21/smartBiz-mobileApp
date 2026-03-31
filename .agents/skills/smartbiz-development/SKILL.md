---
name: smartbiz-development
description: Standards and patterns for the SmartBiz mobile application. Covers API integration, state management (Auth/Inventory), and UI components.
---

# SmartBiz Development Skill

Use this skill when developing new features or maintaining existing ones for the SmartBiz React Native application. It ensures consistency across authentication, inventory tracking, and UI design.

## Core Patterns

### 1. API Integration (`src/api/`)
- **Base Client**: Always use the axios instance from `client.js`.
- **Error Handling**: Re-throw errors in the API layer so that Contexts or Screens can manage the UI state.
- **Null Safety**: Always use null-safety checks when formatting numeric data (e.g., `(item.price || 0).toFixed(2)`) to prevent crashes during real-world data integration.

### 2. State Management (`src/store/`)
- **State-Based Navigation**: Rely on the `user` object in `AuthContext` to switch between `AuthStack` and `MainTabs` in the `RootNavigator`. **Do not use manual navigation for login/logout.**
- **Inventory Context**: Centralize all product and batch data in `InventoryContext`. When adding a batch, ensure the parent product's `total_stock` is updated reactively.

### 3. Inventory & Batches
- **Data Model**: Store quantities in `ProductBatch` entities.
- **Dynamic Calculation**: Calculate "Total Available" stock by summing all active batches for a product.
- **Low Stock Logic**: Visually flag products where `total_stock <= low_stock_limit`.

### 4. UI Standards (React Native Paper)
- Use **MD3** themes and `useTheme` hook for colors.
- Prefer **Card**, **DataTable**, and **FAB** components for consistent layouts.
- Always include **Searchbar** for lists (Product/Invoice) with case-insensitive filtering.

## Common Workflows

### Adding a New Screen
1. Create the screen in `src/screens/`.
2. Add it to the relevant stack navigator in `src/navigation/` (e.g., `InventoryStack`).
3. If it requires global state, register it in the appropriate Context.

### Handling New Entity Support
1. Update/Create the API service in `src/api/`.
2. Add the corresponding Context in `src/store/` to manage the collection.
3. Wrap the app with the new Provider in `App.js`.
