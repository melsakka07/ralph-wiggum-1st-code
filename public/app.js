const API_BASE = 'http://localhost:3000/api';

let habits = [];

// Fetch all habits from server
async function fetchHabits() {
  try {
    const response = await fetch(`${API_BASE}/habits`);
    habits = await response.json();
    renderHabits();
  } catch (error) {
    console.error('Error fetching habits:', error);
  }
}

// Create a new habit
async function createHabit(name, color) {
  try {
    const response = await fetch(`${API_BASE}/habits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, color })
    });
    const newHabit = await response.json();
    habits.push(newHabit);
    renderHabits();
  } catch (error) {
    console.error('Error creating habit:', error);
  }
}

// Delete a habit
async function deleteHabit(habitId) {
  try {
    await fetch(`${API_BASE}/habits/${habitId}`, {
      method: 'DELETE'
    });
    habits = habits.filter(h => h.id !== habitId);
    renderHabits();
  } catch (error) {
    console.error('Error deleting habit:', error);
  }
}

// Toggle habit completion for today
async function toggleHabit(habitId, completed) {
  try {
    const method = completed ? 'DELETE' : 'POST';
    const response = await fetch(`${API_BASE}/habits/${habitId}/complete`, {
      method
    });
    const data = await response.json();

    // Update the habit in our local array
    const habitIndex = habits.findIndex(h => h.id === habitId);
    if (habitIndex !== -1) {
      habits[habitIndex].streak = data.streak;
      habits[habitIndex].completedToday = data.completedToday;
    }
    renderHabits();
  } catch (error) {
    console.error('Error toggling habit:', error);
  }
}

// Render habits to the DOM
function renderHabits() {
  const habitsList = document.getElementById('habitsList');

  if (habits.length === 0) {
    habitsList.innerHTML = `
      <div class="empty-state">
        <p>No habits yet. Start by adding your first habit above!</p>
      </div>
    `;
    return;
  }

  habitsList.innerHTML = habits.map(habit => `
    <div class="habit-card" style="border-left: 4px solid ${habit.color}">
      <div
        class="habit-checkbox ${habit.completedToday ? 'completed' : ''}"
        onclick="toggleHabit('${habit.id}', ${habit.completedToday})"
        role="button"
        aria-label="Toggle ${habit.name}"
      >
        ${habit.completedToday ? '✓' : ''}
      </div>
      <div class="habit-info">
        <div class="habit-name">${escapeHtml(habit.name)}</div>
        <div class="habit-streak">
          <span class="streak-icon">🔥</span>
          <span class="streak-count" style="background-color: ${habit.color}">${habit.streak}</span>
          <span>day streak</span>
        </div>
      </div>
      <button class="delete-btn" onclick="deleteHabit('${habit.id}')">Delete</button>
    </div>
  `).join('');
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Handle form submission
document.getElementById('addHabitForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const nameInput = document.getElementById('habitName');
  const colorSelect = document.getElementById('habitColor');

  const name = nameInput.value.trim();
  const color = colorSelect.value;

  if (name) {
    await createHabit(name, color);
    nameInput.value = '';
    nameInput.focus();
  }
});

// Initialize app
fetchHabits();

// Refresh every minute to update streaks
setInterval(fetchHabits, 60000);
