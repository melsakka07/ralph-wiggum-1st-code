# Habit Tracker Application

A full-stack habit tracking application with streak tracking, built with Express.js and validated with Playwright.

## Features

- Add and track daily habits
- Visual streak counter with fire emoji
- Color-coded habits for easy organization
- Mark habits as complete/incomplete for each day
- Delete habits you no longer need
- Responsive design that works on mobile and desktop
- Real-time UI updates

## Tech Stack

**Backend:**
- Node.js with Express.js
- In-memory data storage
- RESTful API endpoints

**Frontend:**
- Vanilla HTML, CSS, and JavaScript
- Responsive design with CSS Grid/Flexbox
- Modern gradient UI

**Testing:**
- Playwright for end-to-end testing
- 13 comprehensive tests covering all features

## Installation

```bash
npm install
npx playwright install chromium
```

## Running the Application

```bash
npm start
```

The app will be available at `http://localhost:3000`

## Running Tests

```bash
npx playwright test
```

To view the test report:

```bash
npx playwright show-report
```

## API Endpoints

- `GET /api/habits` - Get all habits with streak information
- `POST /api/habits` - Create a new habit
- `DELETE /api/habits/:id` - Delete a habit
- `POST /api/habits/:id/complete` - Mark habit as completed for today
- `DELETE /api/habits/:id/complete` - Unmark habit as completed for today
- `GET /api/habits/:id/history` - Get habit completion history

## Streak Calculation Logic

The streak counter works as follows:
1. Checks if habit was completed today or yesterday
2. Counts consecutive days backwards from the most recent completion
3. Resets if there's a gap in consecutive days
4. Updates in real-time as you mark habits complete

## Test Coverage

All 13 Playwright tests pass successfully:
- Page loading and empty states
- Adding habits with validation
- Marking habits as complete/incomplete
- Deleting habits
- Multiple habit management
- Color and UI element verification
- Form focus management
- Long habit name handling
- UI responsiveness

## File Structure

```
├── server.js              # Express backend with API
├── package.json           # Dependencies and scripts
├── playwright.config.js   # Playwright test configuration
├── public/
│   ├── index.html        # Main HTML structure
│   ├── style.css         # Styling and responsive design
│   └── app.js            # Frontend logic and API calls
└── tests/
    └── habit-tracker.spec.js  # Playwright test suite
```
