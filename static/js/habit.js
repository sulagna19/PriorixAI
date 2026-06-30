import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

export class HabitTrackerModule {
    constructor() {
        this.auth = getAuth();
        this.viewportSink = document.getElementById('habits-viewport-sink');
        this.localHabits = [];
    }

    async fetchAndRenderHabits() {
        const currentUser = this.auth.currentUser;
        if (!currentUser) return;

        // Simulated Database mapping array payload interface pipeline
        // In full stack production this interfaces via matching /api/habits Flask endpoints
        if (this.localHabits.length === 0) {
            this.localHabits = [
                { id: "h1", title: "Daily Deep AI Prompt Research", frequency: "Daily", streak: 5, completedToday: true },
                { id: "h2", title: "Review System Cloud Architecture Logs", frequency: "Weekly", streak: 12, completedToday: false },
                { id: "h3", title: "Core Optimization Refactor Sprint", frequency: "Daily", streak: 0, completedToday: false }
            ];
        }

        this.renderInterface();
    }

    renderInterface() {
        if (!this.viewportSink) return;
        this.viewportSink.innerHTML = '';

        this.localHabits.forEach(habit => {
            const card = document.createElement('div');
            card.className = 'habit-matrix-card animate-fade-in';
            card.innerHTML = `
                <div class="habit-identity-info">
                    <h4>${habit.title}</h4>
                    <div class="habit-metadata-row">
                        <span class="tag tag-blue">${habit.frequency}</span>
                        <span class="streak-counter-badge"><i class="fa-solid fa-fire"></i> ${habit.streak} day streak</span>
                    </div>
                </div>
                <div class="habit-action-zone">
                    <button class="btn-habit-check ${habit.completedToday ? 'done' : ''}" data-id="${habit.id}">
                        <i class="fa-solid fa-check"></i>
                    </button>
                </div>
            `;

            card.querySelector('.btn-habit-check').addEventListener('click', (e) => this.toggleHabitCompletion(habit.id));
            this.viewportSink.appendChild(card);
        });
    }

    toggleHabitCompletion(id) {
        const element = this.localHabits.find(h => h.id === id);
        if (element) {
            element.completedToday = !element.completedToday;
            element.streak = element.completedToday ? element.streak + 1 : Math.max(0, element.streak - 1);
            this.renderInterface();
        }
    }

    appendNewHabitRecord(title, frequency) {
        const newRecord = {
            id: 'h_new_' + Date.now(),
            title: title,
            frequency: frequency,
            streak: 0,
            completedToday: false
        };
        this.localHabits.push(newRecord);
        this.renderInterface();
    }
}