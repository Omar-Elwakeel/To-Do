//DOM Elements 
const taskInput = document.getElementById('newTaskInput');
const addBtn = document.getElementById('addTaskBtn');
const taskContainer = document.getElementById('taskListContainer');
const totalSpan = document.getElementById('totalTasks');
const completedSpan = document.getElementById('completedTasks');
const remainingSpan = document.getElementById('remainingTasks');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');

// Data
let tasks = [];
const STORAGE_KEY = 'glass_todo_app';

// User Action
function saveToLocalStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadFromLocalStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        tasks = JSON.parse(stored);
    } 
}

function updateCounters() {
    totalSpan.textContent = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    completedSpan.textContent = completed;
    remainingSpan.textContent = tasks.length - completed;
}

function getSortedTasks() {
    return [...tasks.filter(t => t.starred), ...tasks.filter(t => !t.starred)];
}

// Render
function renderTasks() {
    const sorted = getSortedTasks();
    taskContainer.innerHTML = '';
    
    if (sorted.length === 0) {
        const emptyDiv = document.createElement('div');
        emptyDiv.className = 'task-item';
        emptyDiv.style.justifyContent = 'center';
        emptyDiv.innerHTML = '<span style="color:rgba(255,255,255,0.6);">✨ add a new task ✨</span>';
        taskContainer.appendChild(emptyDiv);
    } else {
        sorted.forEach(task => {
            const taskEl = createTaskElement(task);
            taskContainer.appendChild(taskEl);
        });
    }
    updateCounters();
    saveToLocalStorage();
}

// task card
function createTaskElement(task) {
    const div = document.createElement('div');
    div.className = 'task-item';
    div.dataset.id = task.id;

    
    const statusIcon = document.createElement('i');
    statusIcon.className = `status-icon ${task.completed ? 'fas fa-check-circle' : 'far fa-circle'}`;
    statusIcon.addEventListener('click', () => toggleStatus(task.id));

    // task content
    const textSpan = document.createElement('span');
    textSpan.className = `task-text ${task.completed ? 'completed' : ''}`;
    textSpan.textContent = task.text;

    
    const starIcon = document.createElement('i');
    starIcon.className = `star-icon ${task.starred ? 'fas fa-star starred' : 'far fa-star'}`;
    starIcon.addEventListener('click', () => toggleStar(task.id));

    
    const editIcon = document.createElement('i');
    editIcon.className = 'edit-icon fas fa-pencil-alt';
    editIcon.addEventListener('click', () => editTask(task.id, textSpan));

    
    const deleteIcon = document.createElement('i');
    deleteIcon.className = 'delete-icon fas fa-trash-alt';
    deleteIcon.addEventListener('click', () => deleteTaskWithAnimation(task.id, div));

    div.append(statusIcon, textSpan, starIcon, editIcon, deleteIcon);
    return div;
}

function toggleStatus(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        renderTasks();
    }
}

function toggleStar(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.starred = !task.starred;
        renderTasks();  
    }
}

function editTask(id, textSpanElement) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    //inline input
    const input = document.createElement('input');
    input.type = 'text';
    input.value = task.text;
    input.className = 'inline-edit-input';
    
    // Replace text input
    const parent = textSpanElement.parentNode;
    parent.replaceChild(input, textSpanElement);
    input.focus();

    const saveEdit = () => {
        const newText = input.value.trim();
        if (newText !== '') {
            task.text = newText;
        }
        renderTasks(); 
    };

    input.addEventListener('blur', saveEdit);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveEdit();
        }
    });
}

function deleteTaskWithAnimation(id, element) {
    element.classList.add('removing');
    setTimeout(() => {
        const index = tasks.findIndex(t => t.id === id);
        if (index !== -1) {
            tasks.splice(index, 1);
            renderTasks();
        }
    }, 180);
}

function addNewTask() {
    const text = taskInput.value.trim();
    if (!text) {
        taskInput.style.borderColor = '#ff6b6b';
        setTimeout(() => taskInput.style.borderColor = '', 300);
        return;
    }
    tasks.push({
        id: Date.now(),
        text: text,
        completed: false,
        starred: false
    });
    taskInput.value = '';
    renderTasks();
}

function clearCompleted() {
    tasks = tasks.filter(t => !t.completed);
    renderTasks();
}
addBtn.addEventListener('click', addNewTask);
taskInput.addEventListener('keypress', (e) => e.key === 'Enter' && addNewTask());
clearCompletedBtn.addEventListener('click', clearCompleted);


loadFromLocalStorage();
renderTasks();