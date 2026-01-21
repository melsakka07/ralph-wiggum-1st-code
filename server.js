const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// In-memory data storage
let habits = [];
let habitEntries = [];

// Helper function to calculate streaks
function calculateStreak(habitId) {
  const entries = habitEntries
    .filter(e => e.habitId === habitId)
    .map(e => new Date(e.date).toDateString())
    .sort((a, b) => new Date(b) - new Date(a));

  if (entries.length === 0) return 0;

  let streak = 0;
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  const entryDates = new Set(entries);

  // Check if there's an entry for today or yesterday to start streak
  const todayStr = currentDate.toDateString();
  const yesterdayStr = new Date(currentDate - 86400000).toDateString();

  if (!entryDates.has(todayStr) && !entryDates.has(yesterdayStr)) {
    return 0;
  }

  // Count consecutive days backwards
  let checkDate = entryDates.has(todayStr) ? currentDate : new Date(currentDate - 86400000);

  while (entryDates.has(checkDate.toDateString())) {
    streak++;
    checkDate = new Date(checkDate - 86400000);
  }

  return streak;
}

// API Routes

// Get all habits
app.get('/api/habits', (req, res) => {
  const habitsWithStreaks = habits.map(habit => ({
    ...habit,
    streak: calculateStreak(habit.id),
    completedToday: habitEntries.some(
      e => e.habitId === habit.id &&
      new Date(e.date).toDateString() === new Date().toDateString()
    )
  }));
  res.json(habitsWithStreaks);
});

// Create a new habit
app.post('/api/habits', (req, res) => {
  const { name, color } = req.body;
  const habit = {
    id: Date.now().toString(),
    name: name || 'New Habit',
    color: color || '#4F46E5',
    createdAt: new Date().toISOString()
  };
  habits.push(habit);
  res.json({ ...habit, streak: 0, completedToday: false });
});

// Delete a habit
app.delete('/api/habits/:id', (req, res) => {
  const { id } = req.params;
  habits = habits.filter(h => h.id !== id);
  habitEntries = habitEntries.filter(e => e.habitId !== id);
  res.json({ success: true });
});

// Mark habit as completed for today
app.post('/api/habits/:id/complete', (req, res) => {
  const { id } = req.params;
  const today = new Date().toDateString();

  const existingEntry = habitEntries.find(
    e => e.habitId === id && new Date(e.date).toDateString() === today
  );

  if (!existingEntry) {
    habitEntries.push({
      id: Date.now().toString(),
      habitId: id,
      date: new Date().toISOString()
    });
  }

  const habit = habits.find(h => h.id === id);
  res.json({
    streak: calculateStreak(id),
    completedToday: true
  });
});

// Unmark habit as completed for today
app.delete('/api/habits/:id/complete', (req, res) => {
  const { id } = req.params;
  const today = new Date().toDateString();

  habitEntries = habitEntries.filter(
    e => !(e.habitId === id && new Date(e.date).toDateString() === today)
  );

  res.json({
    streak: calculateStreak(id),
    completedToday: false
  });
});

// Get habit history (entries)
app.get('/api/habits/:id/history', (req, res) => {
  const { id } = req.params;
  const history = habitEntries
    .filter(e => e.habitId === id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  res.json(history);
});

app.listen(PORT, () => {
  console.log(`Habit Tracker server running on http://localhost:${PORT}`);
});
