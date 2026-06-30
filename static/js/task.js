import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

document.addEventListener('DOMContentLoaded', () => {
    const auth = getAuth();
    let currentUserId = null;
    let localTasksCache = [];

    // UI Interactive Element Selectors Frame
    const btnListView = document.getElementById('switch-list-view');
    const btnKanbanView = document.getElementById('switch-kanban-view');
    const frameListView = document.getElementById('metadata-list-view-frame');
    const frameKanbanView = document.getElementById('metadata-kanban-board-frame');
    
    const taskModal = document.getElementById('task-modal-frame');
    const triggerAddModalBtn = document.getElementById('trigger-add-modal');
    const closeModalX = document.getElementById('close-modal-x');
    const btnCancelModal = document.getElementById('btn-cancel-modal');
    const mutationForm = document.getElementById('task-mutation-form');

    // --- 1. Identity Validation Router Protection Sync ---
    onAuthStateChanged(auth, (user) => {
        if (user) {
            currentUserId = user.uid;
            fetchTaskMatrix();
        } else {
            window.location.href = "/login";
        }
    });

    // --- 2. Dynamic Structural Switching Engine View Layout ---
    btnListView.addEventListener('click', () => toggleLayoutMode('list'));
    btnKanbanView.addEventListener('click', () => toggleLayoutMode('kanban'));

    function toggleLayoutMode(mode) {
        if (mode === 'list') {
            btnListView.classList.add('active');
            btnKanbanView.classList.remove('active');
            frameListView.classList.remove('hidden');
            frameKanbanView.classList.add('hidden');
        } else {
            btnKanbanView.classList.add('active');
            btnListView.classList.remove('active');
            frameKanbanView.classList.remove('hidden');
            frameListView.classList.add('hidden');
            renderKanbanView();
        }
    }

    // --- 3. Modal Form View Interaction Controllers ---
    triggerAddModalBtn.addEventListener('click', () => openFormModal());
    closeModalX.addEventListener('click', () => closeFormModal());
    btnCancelModal.addEventListener('click', () => closeFormModal());

    function openFormModal(taskData = null) {
        mutationForm.reset();
        document.getElementById('field-task-id').value = '';
        document.getElementById('modal-action-title').textContent = 'Configure Operational Task Target';
        
        if (taskData) {
            document.getElementById('modal-action-title').textContent = 'Modify Active Task Parameters';
            document.getElementById('field-task-id').value = taskData.id;
            document.getElementById('task-title').value = taskData.title;
            document.getElementById('task-category').value = taskData.category;
            document.getElementById('task-priority').value = taskData.priority;
            document.getElementById('task-duration').value = taskData.estimated_time;
            document.getElementById('task-deadline').value = taskData.deadline ? taskData.deadline.substring(0,16) : '';
            document.getElementById('task-tags').value = taskData.tags ? taskData.tags.join(', ') : '';
            document.getElementById('task-notes').value = taskData.notes || '';
        }
        taskModal.classList.remove('hidden');
    }

    function closeFormModal() {
        taskModal.classList.add('hidden');
    }

    // --- 4. HTTP Fetch Pipeline Operations API Layer ---
    async function fetchTaskMatrix() {
        try {
            const response = await fetch(`/api/tasks?user_id=${currentUserId}`);
            localTasksCache = await response.json();
            renderListView();
            if (!frameKanbanView.classList.contains('hidden')) renderKanbanView();
        } catch (error) {
            console.error("Failed synchronizing Task matrix repository data state: ", error);
        }
    }

    mutationForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const taskId = document.getElementById('field-task-id').value;
        const tagsInput = document.getElementById('task-tags').value;
        
        const payload = {
            user_id: currentUserId,
            title: document.getElementById('task-title').value.trim(),
            category: document.getElementById('task-category').value,
            priority: document.getElementById('task-priority').value,
            estimated_time: parseInt(document.getElementById('task-duration').value) || 30,
            deadline: document.getElementById('task-deadline').value,
            notes: document.getElementById('task-notes').value.trim(),
            tags: tagsInput ? tagsInput.split(',').map(t => t.trim()).filter(t => t) : [],
            status: taskId ? localTasksCache.find(t => t.id === taskId).status : "Todo"
        };

        const targetUrl = taskId ? `/api/tasks/${taskId}` : '/api/tasks';
        const targetMethod = taskId ? 'PUT' : 'POST';

        try {
            const response = await fetch(targetUrl, {
                method: targetMethod,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            
            if (response.ok) {
                closeFormModal();
                fetchTaskMatrix();
            }
        } catch (error) {
            console.error("Mutation failed upstream tracking execution channels: ", error);
        }
    });

    // --- 5. Front-End Rendering Engines ---
    function renderListView() {
        const targetSink = document.getElementById('list-tasks-target-sink');
        targetSink.innerHTML = '';

        localTasksCache.forEach(task => {
            const isChecked = task.status === 'Completed' ? 'checked' : '';
            const trClass = task.status === 'Completed' ? 'task-tr-row state-completed' : 'task-tr-row';
            const cleanDate = task.deadline ? task.deadline.replace('T', ' ') : 'N/A';

            const tr = document.createElement('tr');
            tr.className = trClass;
            tr.innerHTML = `
                <td>
                    <label class="task-check-wrapper">
                        <input type="checkbox" class="action-toggle-complete" data-id="${task.id}" ${isChecked}>
                        <span class="task-checkmark"></span>
                    </label>
                </td>
                <td><span class="title-cell-text" style="font-weight:600; color:var(--color-text);">${task.title}</span></td>
                <td><span class="tag tag-blue">${task.category}</span></td>
                <td><span class="priority-indicator ${task.priority}">${task.priority}</span></td>
                <td><strong>${task.estimated_time}m</strong></td>
                <td><span class="text-secondary" style="font-size:0.85rem;">${cleanDate}</span></td>
                <td>
                    <div class="action-icon-group">
                        <button class="btn-icon-op edit" data-id="${task.id}"><i class="fa-solid fa-pen-to-square"></i></button>
                        <button class="btn-icon-op delete" data-id="${task.id}"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </td>
            `;

            // Bind Event Listeners Directly to Actions Inline
            tr.querySelector('.action-toggle-complete').addEventListener('change', (e) => toggleTaskState(task.id, e.target.checked));
            tr.querySelector('.edit').addEventListener('click', () => openFormModal(task));
            tr.querySelector('.delete').addEventListener('click', () => deleteTaskTarget(task.id));

            targetSink.appendChild(tr);
        });
    }

    function renderKanbanView() {
        const lanes = {
            'Todo': document.getElementById('lane-todo-sink'),
            'In Progress': document.getElementById('lane-progress-sink'),
            'Completed': document.getElementById('lane-completed-sink')
        };
        const counts = { 'Todo': 0, 'In Progress': 0, 'Completed': 0 };

        Object.values(lanes).forEach(sink => sink.innerHTML = '');

        localTasksCache.forEach(task => {
            const lane = lanes[task.status] || lanes['Todo'];
            counts[task.status]++;

            const card = document.createElement('div');
            card.className = 'kanban-task-card';
            card.innerHTML = `
                <div class="kanban-card-title">${task.title}</div>
                <p class="kanban-card-notes">${task.notes || 'No extended target details provided.'}</p>
                <div class="kanban-tags-wrapper">
                    ${task.tags.map(tag => `<span class="tag tag-blue" style="font-size:0.68rem;">${tag}</span>`).join('')}
                </div>
                <div class="kanban-card-meta">
                    <span class="priority-indicator ${task.priority}">${task.priority}</span>
                    <span><i class="fa-regular fa-clock"></i> ${task.estimated_time}m</span>
                </div>
            `;
            
            card.addEventListener('click', () => openFormModal(task));
            lane.appendChild(card);
        });

        // Track metrics update count text values
        document.getElementById('count-todo').textContent = counts['Todo'];
        document.getElementById('count-progress').textContent = counts['In Progress'];
        document.getElementById('count-completed').textContent = counts['Completed'];
    }

    async function toggleTaskState(id, isChecked) {
        const nextStatus = isChecked ? 'Completed' : 'Todo';
        try {
            await fetch(`/api/tasks/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: nextStatus })
            });
            fetchTaskMatrix();
        } catch (err) { console.error(err); }
    }

    async function deleteTaskTarget(id) {
        if (confirm("Confirm permanent deletion of this tracking objective?")) {
            try {
                await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
                fetchTaskMatrix();
            } catch (err) { console.error(err); }
        }
    }
});
