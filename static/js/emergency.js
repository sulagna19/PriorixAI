import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

document.addEventListener('DOMContentLoaded', () => {
    const auth = getAuth();
    let currentUserUid = null;
    let criticalTasksCache = [];
    
    // UI Elements Selectors
    const taskSink = document.getElementById('erm-task-sink');
    const totalDurationText = document.getElementById('erm-total-duration');
    const etaTimestampText = document.getElementById('erm-eta-timestamp');
    
    const aiLoader = document.getElementById('erm-ai-loader');
    const aiContent = document.getElementById('erm-ai-content');

    // --- 1. Identity Guard Verification Sync Loop ---
    onAuthStateChanged(auth, (user) => {
        if (user) {
            currentUserUid = user.uid;
            loadEmergencyProtocolData();
        } else {
            window.location.href = "/login";
        }
    });

    // --- 2. Data Retrieval & Trajectory Analytics Computation Engine ---
    async function loadEmergencyProtocolData() {
        try {
            // Pull tracking tasks belonging to target user from Firestore pipeline
            const response = await fetch(`/api/tasks?user_id=${currentUserUid}`);
            const allTasks = await response.json();
            
            const now = new Date();
            const edgeTime = new Date(now.getTime() + (24 * 60 * 60 * 1000)); // 24 Hour Threshold Bracket

            // Filter out tasks that are due within the next 24 hours
            criticalTasksCache = allTasks.filter(task => {
                if (!task.deadline || task.status === 'Completed') return false;
                const taskDeadline = new Date(task.deadline);
                return taskDeadline > now && taskDeadline <= edgeTime;
            });

            renderUrgentTaskQueue();
            calculateCompletionTrajectory();
            
            if (criticalTasksCache.length > 0) {
                fetchAIEmergencyDirectives();
            } else {
                taskSink.innerHTML = `<p class="text-secondary" style="grid-column: span 2; text-align:center; padding:40px;">No operational targets are currently scaling inside the 24-hour crisis matrix layout.</p>`;
                aiLoader.classList.add('hidden');
            }
        } catch (e) { console.error("Error building crisis parameters matrix payload: ", e); }
    }

    function renderUrgentTaskQueue() {
        taskSink.innerHTML = '';
        criticalTasksCache.forEach(task => {
            const timeDiff = new Date(task.deadline) - new Date();
            const hoursLeft = Math.max(0, Math.round(timeDiff / (1000 * 60 * 60)));

            const strip = document.createElement('div');
            strip.className = 'rescue-task-strip animate-fade-in';
            strip.innerHTML = `
                <div class="strip-left">
                    <h4>${task.title}</h4>
                    <span class="time-urgency-callout"><i class="fa-regular fa-clock"></i> Deadlines expires in ${hoursLeft}h</span>
                </div>
                <div class="strip-right">
                    <button class="btn btn-primary btn-sm btn-complete-action" data-id="${task.id}"><i class="fa-solid fa-check"></i> Complete Node</button>
                </div>
            `;

            strip.querySelector('.btn-complete-action').addEventListener('click', () => clearTaskOnCrisis(task.id));
            taskSink.appendChild(strip);
        });
    }

    function calculateCompletionTrajectory() {
        let cumulativeMinutes = 0;
        criticalTasksCache.forEach(t => cumulativeMinutes += (parseInt(t.estimated_time) || 30));
        
        totalDurationText.textContent = `${cumulativeMinutes} Mins`;

        const etaResolution = new Date(new Date().getTime() + (cumulativeMinutes * 60 * 1000));
        etaTimestampText.textContent = etaResolution.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        document.getElementById('global-rescue-countdown').textContent = `${criticalTasksCache.length} Targets Imminent`;
    }

    async function clearTaskOnCrisis(id) {
        try {
            await fetch(`/api/tasks/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'Completed' })
            });
            loadEmergencyProtocolData();
        } catch (err) { console.error(err); }
    }

    // --- 3. Google Gemini Crisis Optimization Dispatch Matrix Pipeline ---
    async function fetchAIEmergencyDirectives() {
        const structuralSummaryString = criticalTasksCache.map(t => `- ${t.title} (Duration: ${t.estimated_time}m)`).join('\n');
        
        try {
            const res = await fetch('/api/ai/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: currentUserUid,
                    goal: `CRITICAL EXECUTION THRESHOLD. Crash-schedule optimization parameters request block for the following targets due within 24 hours:\n${structuralSummaryString}`
                })
            });
            
            const aiData = await res.json();
            if (!res.ok) throw new Error();

            // Populate strategic guidance panels
            document.getElementById('ai-rescue-plan').textContent = aiData.daily_plan;
            document.getElementById('ai-rescue-blocks').textContent = aiData.suggested_schedule;
            document.getElementById('ai-rescue-motivation').textContent = aiData.motivation_tip;

            aiLoader.classList.add('hidden');
            aiContent.classList.remove('hidden');
        } catch (e) {
            document.getElementById('ai-rescue-plan').textContent = "Filter all distractions immediately. Focus linearly on the task with the shortest remaining deadline duration first.";
            aiLoader.classList.add('hidden');
            aiContent.classList.remove('hidden');
        }
    }

    // --- 4. Tactical Pomodoro Engine Timer Controller Logic Block ---
    let timerInstance = null;
    let secondsLeft = 25 * 60;
    const btnTogglePomodoro = document.getElementById('btn-pomodoro-toggle');
    const btnResetPomodoro = document.getElementById('btn-pomodoro-reset');
    const timeDisplayString = document.getElementById('pomodoro-time-string');

    btnTogglePomodoro.addEventListener('click', () => {
        if (timerInstance) {
            clearInterval(timerInstance);
            timerInstance = null;
            btnTogglePomodoro.textContent = "Resume Interval";
        } else {
            btnTogglePomodoro.textContent = "Pause Block";
            timerInstance = setInterval(() => {
                secondsLeft--;
                const mins = Math.floor(secondsLeft / 60);
                const secs = secondsLeft % 60;
                timeDisplayString.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
                
                if (secondsLeft <= 0) {
                    clearInterval(timerInstance);
                    alert("Focus sprint complete! Take a brief 5-minute breather before re-entering production vectors.");
                }
            }, 1000);
        }
    });

    btnResetPomodoro.addEventListener('click', () => {
        clearInterval(timerInstance);
        timerInstance = null;
        secondsLeft = 25 * 60;
        timeDisplayString.textContent = "25:00";
        btnTogglePomodoro.textContent = "Start Interval";
    });
});