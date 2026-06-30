// Local sandbox context loader linking up directly with our firebase deployment
import { auth } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

document.addEventListener('DOMContentLoaded', () => {
    
    // Core UI Document Element Selectors Hub
    const mobileSidebarToggle = document.getElementById('sidebar-mobile-toggle');
    const sidebarContainer = document.querySelector('.sidebar');
    const logoutActionButton = document.getElementById('btn-logout');
    const profileInitialsFrame = document.getElementById('user-avatar-initials');
    const profileDisplayNameLabel = document.getElementById('user-display-name');
    
    // Establish initialization connection to frontend Auth state machine
    const authInstance = auth;

    // --- 1. Master Authentication State Guard Loop ---
    onAuthStateChanged(authInstance, (user) => {
        if (user) {
            console.log("Operational Context Active User Session verified: ", user.uid);
            
            // Re-map profile information inside elements dynamically
            const displayName = user.displayName || user.email.split('@')[0];
            if(profileDisplayNameLabel) profileDisplayNameLabel.textContent = displayName;
            
            // Extract the user's initial character for avatar framing
            if(profileInitialsFrame) {
                profileInitialsFrame.textContent = displayName.charAt(0).toUpperCase();
            }
        } else {
            console.warn("No authentication footprint tracked. Access blocked. Terminating view sequence.");
            window.location.href = "/login";
        }
    });

    // --- 2. Graceful Session Disconnection Sign Out Handler ---
    if (logoutActionButton) {
        logoutActionButton.addEventListener('click', async () => {
            try {
                if(confirm("Confirm security pipeline breakdown? This action logs you out.")) {
                    await signOut(authInstance);
                    window.location.href = "/login";
                }
            } catch (error) {
                console.error("Logout sequence encountered processing complications: ", error);
                alert("Failed clean logout loop interface processing.");
            }
        });
    }

    // --- 3. Responsive Mobile Drawer Interaction State Toggle ---
    if (mobileSidebarToggle && sidebarContainer) {
        mobileSidebarToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebarContainer.classList.toggle('open');
        });

        // Safe focus auto-collapse when clicking outside the menu space on mobile devices
        document.addEventListener('click', (e) => {
            if (sidebarContainer.classList.contains('open') && !sidebarContainer.contains(e.target)) {
                sidebarContainer.classList.remove('open');
            }
        });
    }

    // --- 4. Interactive Front-End Inline Task Check Action ---
    const taskListBox = document.getElementById('dashboard-task-list');
    if (taskListBox) {
        taskListBox.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                const targetRow = e.target.closest('.task-item-row');
                if (targetRow) {
                    if (e.target.checked) {
                        targetRow.classList.add('completed');
                    } else {
                        targetRow.classList.remove('completed');
                    }
                }
            }
        });
    }
});
// Append this inside your DOMContentLoaded block in static/js/app-logic.js
const btnTriggerAI = document.getElementById('btn-trigger-ai');
const aiGoalInput = document.getElementById('ai-goal-input');
const aiLoader = document.getElementById('ai-processing-loader');
const aiInsightPane = document.getElementById('ai-response-insight-card');

if (btnTriggerAI) {
    btnTriggerAI.addEventListener('click', async () => {
        const goalValue = aiGoalInput.value.trim();
        const currentAuthUser = authInstance.currentUser;

        if (!goalValue) {
            alert("Please supply a valid target action context prompt first.");
            return;
        }
        if (!currentAuthUser) {
            alert("Authentication context missing. Action aborted.");
            return;
        }

        // 1. Enter Loading System layout state
        btnTriggerAI.disabled = true;
        aiInsightPane.classList.add('hidden');
        aiLoader.classList.remove('hidden');

        try {
            // 2. Transmit content down to Flask REST API endpoints
            const response = await fetch('/api/ai/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    goal: goalValue,
                    user_id: currentAuthUser.uid
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unknown pipeline generation exception occurred.");
            }

            // 3. Inject parsed analytics directly into viewport text nodes
            document.getElementById('ai-output-risk').className = `status-indicator ${data.risk_level}`;
            document.getElementById('ai-output-risk').textContent = `Risk Level: ${data.risk_level}`;
            document.getElementById('ai-output-schedule').textContent = data.suggested_schedule;
            document.getElementById('ai-output-plan').textContent = data.daily_plan;
            document.getElementById('ai-output-motivation').textContent = data.motivation_tip;

            // 4. Reveal interface views
            aiLoader.classList.add('hidden');
            aiInsightPane.classList.remove('hidden');
            aiGoalInput.value = '';

            // 5. Instantly flash reload notification alerts if task component frames exist on view
            const taskTableSink = document.getElementById('list-tasks-target-sink');
            if (taskTableSink && typeof fetchTaskMatrix === "function") {
                // If on the tasks dashboard interface view, refresh active arrays instantly
                fetchTaskMatrix();
            } else {
                alert(`Success! Gemini successfully decomposed your goal into ${data.saved_count} tasks.`);
            }

        } catch (error) {
            console.error("AI Module execution cycle breakdown: ", error);
            aiLoader.classList.add('hidden');
            alert(`Generation Core Failure: ${error.message}`);
        } finally {
            btnTriggerAI.disabled = false;
        }
    });
}
// Append directly inside user onboarding synchronization pipelines in app-logic.js
function checkCrisisThresholdAlerts(tasksArray) {
    const crunchTime = new Date().getTime() + (24 * 60 * 60 * 1000);
    const hasEmergency = tasksArray.some(t => t.deadline && t.status !== 'Completed' && new Date(t.deadline).getTime() < crunchTime);
    
    if (hasEmergency) {
        const banner = document.createElement('div');
        banner.style = "background:#EF4444; color:white; padding:12px; text-align:center; font-weight:600; font-size:0.9rem; letter-spacing:0.5px;";
        banner.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> CRITICAL DEADLINES ARRIVING IN < 24H: <a href="/emergency-rescue" style="color:white; text-decoration:underline; margin-left:8px;">DEPLOY EMERGENCY RESCUE INTERFACE</a>`;
        document.body.insertBefore(banner, document.body.firstChild);
    }
}