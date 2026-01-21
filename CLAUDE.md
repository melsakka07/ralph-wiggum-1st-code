# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
npm install

# Install Playwright browser (only needed once)
npx playwright install chromium

# Start the development server
npm start

# Run all Playwright tests
npx playwright test

# Run a single test file
npx playwright test tests/habit-tracker.spec.js

# Run tests in headed mode (see browser)
npx playwright test --headed

# View test report
npx playwright show-report

# Run tests with debug mode
npx playwright test --debug
```

## Architecture

This is a simple full-stack habit tracker with a client-server architecture.

### Data Flow

1. **Frontend (public/app.js)** maintains a local `habits` array that is the source of truth for UI rendering
2. **API calls** update the server state and return updated data
3. **Server (server.js)** stores data in-memory (`habits` and `habitEntries` arrays)
4. **Streak calculation** happens on-demand via `calculateStreak()` function

### Streak Calculation Logic

The streak algorithm in `server.js` is the core business logic:
- Streaks only persist if habit was completed today OR yesterday
- Counts consecutive days backward from most recent completion
- Uses date string comparison (ignores time component)
- Resets to 0 if there's any gap in consecutive days

### Key Design Patterns

**Frontend State Management:**
- Optimistic UI updates: Local array is modified immediately after API calls
- `renderHabits()` completely re-renders the habit list on any state change
- Auto-refresh every 60 seconds via `setInterval(fetchHabits, 60000)`

**API Design:**
- RESTful endpoints with intuitive HTTP methods (GET/POST/DELETE)
- Completing/uncompleting habits use the same endpoint path with different methods
- All date handling uses ISO strings, converted to date strings for comparison

**Test Architecture:**
- Playwright config auto-starts the server via `webServer.command`
- Tests run serially (`workers: 1`) to avoid conflicts
- Each test cleans up by deleting existing habits in `beforeEach`
- Server is reused between tests (`reuseExistingServer: !process.env.CI`)

### Important Implementation Details

- **XSS Prevention:** Frontend uses `escapeHtml()` before rendering user input
- **Habit IDs:** Generated using `Date.now().toString()` - simple but sufficient for in-memory storage
- **Date Handling:** All dates normalized to midnight using `setHours(0,0,0,0)` for consistent comparison
- **Empty State:** Rendered dynamically in `renderHabits()` when `habits.length === 0`
- **Color Coding:** Habit color is stored on creation, used for left border and streak counter background
