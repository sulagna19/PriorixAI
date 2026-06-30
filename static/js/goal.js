import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { HabitTrackerModule } from "./habit.js";

document.addEventListener('DOMContentLoaded', () => {
    const auth = getAuth();
    const habitEngine = new HabitTrackerModule();
    
    const goalsSink = document.getElementById('goals-viewport-sink');
    const trackerModal = document.getElementById('tracker-modal');
    const mutationForm = document.getElementById('tracker-mutation-form');
    
    let activeGoalsCache = [
        { id: "g1", title: "Complete Priorix Core MVP Platform", current: 75, target: 100 },
        { id: "g2", title: "Optimize Pipeline Response Latencies", current: 3, target: 10 }
    ];

    onAuthStateChanged(auth, (user) => {
        if (user) {
            habitEngine.fetchAndRenderHabits();
            renderGoalsInterface();
        }
    });

    function renderGoalsInterface() {
        if (!goalsSink) return;
        goalsSink.innerHTML = '';

        activeGoalsCache.forEach(goal => {
            // Calculates completion percentages automatically
            const calculationPercentage = Math.min(100, Math.round((goal.current / goal.target) * 100));
            
            const card = document.createElement('div');
            card.className = 'goal-metric-progress-card';
            card.innerHTML = `
                <div class="goal-header-metrics">
                    <h4>${goal.title}</h4>
                    <span class="percentage-readout">${calculationPercentage}%</span>
                </div>
                <div class="progress-bar-track-back">
                    <div class="progress-bar-fill-indicator" style="width: ${calculationPercentage}%;"></div>
                </div>
                <div class="goal-numerical-footer">
                    <span>Metrics: ${goal.current} / ${goal.target} units</span>
                    <div class="goal-interaction-inputs">
                        <input type="number" class="input-quick-update" data-id="${goal.id}" value="${goal.current}" min="0" max="${goal.target}">
                        <span class="text-secondary" style="font-size: 0.72rem;">Log</span>
                    </div>
                </div>
            `;

            card.querySelector('.input-quick-update').addEventListener('change', (e) => {
                const nextVal = parseInt(e.target.value) || 0;
                updateGoalMetricValue(goal.id, nextVal);
            });

            goalsSink.appendChild(card);
        });
    }

    function updateGoalMetricValue(id, nextValue) {
        const goalNode = activeGoalsCache.find(g => g.id === id);
        if (goalNode) {
            goalNode.current = Math.min(goalNode.target, Math.max(0, nextValue));
            renderGoalsInterface();
        }
    }

    // Modal UI Interconnects Management Actions Matrix
    const btnAddHabit = document.getElementById('btn-add-habit');
    const btnAddGoal = document.getElementById('btn-add-goal');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const habitFreqBlock = document.getElementById('habit-frequency-block');
    const goalTargetBlock = document.getElementById('goal-target-block');
    const entityFlag = document.getElementById('entity-type-flag');

    if (btnAddHabit) btnAddHabit.addEventListener('click', () => triggerModalView('Habit'));
    if (btnAddGoal) btnAddGoal.addEventListener('click', () => triggerModalView('Goal'));
    if (btnCloseModal) btnCloseModal.addEventListener('click', () => trackerModal.classList.add('hidden'));

    function triggerModalView(mode) {
        mutationForm.reset();
        entityFlag.value = mode;
        document.getElementById('modal-title-text').textContent = `Instantiate Operational ${mode} Node`;
        
        if (mode === 'Habit') {
            habitFreqBlock.classList.remove('hidden');
            goalTargetBlock.classList.add('hidden');
        } else {
            habitFreqBlock.classList.add('hidden');
            goalTargetBlock.classList.remove('hidden');
        }
        trackerModal.classList.remove('hidden');
    }

    mutationForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('input-title').value.trim();
        const mode = entityFlag.value;

        if (mode === 'Habit') {
            const freq = document.getElementById('select-frequency').value;
            habitEngine.appendNewHabitRecord(title, freq);
        } else {
            const startVal = parseInt(document.getElementById('input-current-progress').value) || 0;
            const targetVal = parseInt(document.getElementById('input-target-metric').value) || 100;
            activeGoalsCache.push({
                id: 'g_new_' + Date.now(),
                title: title,
                current: startVal,
                target: targetVal
            });
            renderGoalsInterface();
        }
        trackerModal.classList.add('hidden');
    });
});