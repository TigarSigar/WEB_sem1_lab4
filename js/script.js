const STORAGE_KEYS = {
    tasks: "tdt-web-lab4-tasks",
};

const defaultTasks = [
    { id: 1, title: "delectus aut autem", tag: "Strength", completed: false },
    { id: 2, title: "quis ut nam facilis et officia qui", tag: "Craft", completed: false },
    { id: 3, title: "fugiat veniam minus", tag: "Intel", completed: false },
    { id: 4, title: "laboriosam mollitia et enim quasi adipisci quia provident", tag: "Craft", completed: false },
    { id: 5, title: "qui ullam ratione quibusdam voluptatem quia omnis", tag: "Intel", completed: false },
    { id: 6, title: "illo expedita consequatur quia in", tag: "Strength", completed: false },
];

const state = {
    tasks: [],
    searchQuery: "",
    editingTaskId: null,
};

const elements = {
    activeCounter: document.getElementById("activeCounter"),
    activeTaskList: document.getElementById("activeTaskList"),
    completedTaskList: document.getElementById("completedTaskList"),
    completedPanel: document.getElementById("completedPanel"),
    activeEmptyState: document.getElementById("activeEmptyState"),
    completedEmptyState: document.getElementById("completedEmptyState"),
    searchInput: document.getElementById("searchInput"),
    modal: document.getElementById("taskModal"),
    openTaskModal: document.getElementById("openTaskModal"),
    closeModalButtons: document.querySelectorAll("[data-close-modal]"),
    taskForm: document.getElementById("taskForm"),
    taskId: document.getElementById("taskId"),
    taskTitle: document.getElementById("taskTitle"),
    taskTag: document.getElementById("taskTag"),
    modalTitle: document.getElementById("modalTitle"),
    submitTaskButton: document.getElementById("submitTaskButton"),
    formError: document.getElementById("formError"),
    taskTemplate: document.getElementById("taskTemplate"),
};

function loadTasks() {
    try {
        const storedTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.tasks));
        if (Array.isArray(storedTasks)) {
            state.tasks = storedTasks;
            return;
        }
    } catch (error) {
        console.warn("Не удалось прочитать задачи из localStorage:", error);
    }

    state.tasks = defaultTasks;
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(state.tasks));
}

function getFilteredTasks() {
    const normalizedQuery = state.searchQuery.trim().toLowerCase();

    if (!normalizedQuery) {
        return state.tasks;
    }

    return state.tasks.filter((task) => task.title.toLowerCase().includes(normalizedQuery));
}

function createTaskMarkup(task) {
    const fragment = elements.taskTemplate.content.cloneNode(true);
    const item = fragment.querySelector(".task-card");
    const checkbox = fragment.querySelector(".task-card__checkbox-input");
    const title = fragment.querySelector(".task-card__title");
    const tag = fragment.querySelector(".task-card__tag");
    const editButton = fragment.querySelector(".icon-button--edit");
    const deleteButton = fragment.querySelector(".icon-button--delete");

    item.dataset.taskId = String(task.id);
    checkbox.checked = task.completed;
    title.textContent = task.title;
    tag.textContent = task.tag || "General";

    if (task.completed) {
        item.classList.add("task-card--completed");
    }

    checkbox.addEventListener("change", () => toggleTask(task.id));
    editButton.addEventListener("click", () => openModal("edit", task.id));
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    return fragment;
}

function renderTasks() {
    const filteredTasks = getFilteredTasks();
    const activeTasks = filteredTasks.filter((task) => !task.completed);
    const completedTasks = filteredTasks.filter((task) => task.completed);

    elements.activeTaskList.innerHTML = "";
    elements.completedTaskList.innerHTML = "";

    activeTasks.forEach((task) => {
        elements.activeTaskList.append(createTaskMarkup(task));
    });

    completedTasks.forEach((task) => {
        elements.completedTaskList.append(createTaskMarkup(task));
    });

    elements.activeEmptyState.classList.toggle("empty-state--hidden", activeTasks.length > 0);
    elements.completedEmptyState.classList.toggle("empty-state--hidden", completedTasks.length > 0);
    elements.completedPanel.classList.toggle("task-panel--hidden", completedTasks.length === 0 && !state.searchQuery.trim());
    elements.activeCounter.textContent = String(state.tasks.filter((task) => !task.completed).length);
}

function openModal(mode, taskId = null) {
    state.editingTaskId = taskId;
    elements.formError.classList.add("task-form__error--hidden");
    elements.formError.textContent = "";

    if (mode === "edit" && taskId !== null) {
        const task = state.tasks.find((item) => item.id === taskId);
        if (!task) {
            return;
        }

        elements.modalTitle.textContent = "Редактирование задачи";
        elements.submitTaskButton.textContent = "Обновить";
        elements.taskId.value = String(task.id);
        elements.taskTitle.value = task.title;
        elements.taskTag.value = task.tag || "";
    } else {
        elements.modalTitle.textContent = "Новая задача";
        elements.submitTaskButton.textContent = "Сохранить";
        elements.taskId.value = "";
        elements.taskForm.reset();
    }

    elements.modal.classList.remove("modal--hidden");
    document.body.classList.add("body-lock");
    window.requestAnimationFrame(() => {
        elements.taskTitle.focus();
    });
}

function closeModal() {
    elements.modal.classList.add("modal--hidden");
    document.body.classList.remove("body-lock");
    state.editingTaskId = null;
    elements.taskForm.reset();
    elements.formError.classList.add("task-form__error--hidden");
}

function createTask(title, tag) {
    state.tasks.unshift({
        id: Date.now(),
        title,
        tag: tag || "General",
        completed: false,
    });

    saveTasks();
    renderTasks();
}

function updateTask(taskId, title, tag) {
    state.tasks = state.tasks.map((task) => {
        if (task.id !== taskId) {
            return task;
        }

        return {
            ...task,
            title,
            tag: tag || "General",
        };
    });

    saveTasks();
    renderTasks();
}

function deleteTask(taskId) {
    state.tasks = state.tasks.filter((task) => task.id !== taskId);
    saveTasks();
    renderTasks();
}

function toggleTask(taskId) {
    state.tasks = state.tasks.map((task) => {
        if (task.id !== taskId) {
            return task;
        }

        return {
            ...task,
            completed: !task.completed,
        };
    });

    saveTasks();
    renderTasks();
}

function handleFormSubmit(event) {
    event.preventDefault();

    const title = elements.taskTitle.value.trim();
    const tag = elements.taskTag.value.trim();
    const taskId = Number(elements.taskId.value);

    if (title.length < 3) {
        elements.formError.textContent = "Название должно содержать минимум 3 символа.";
        elements.formError.classList.remove("task-form__error--hidden");
        return;
    }

    if (taskId) {
        updateTask(taskId, title, tag);
    } else {
        createTask(title, tag);
    }

    closeModal();
}

function bindEvents() {
    elements.openTaskModal.addEventListener("click", () => openModal("create"));
    elements.closeModalButtons.forEach((button) => {
        button.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !elements.modal.classList.contains("modal--hidden")) {
            closeModal();
        }
    });

    elements.taskForm.addEventListener("submit", handleFormSubmit);

    elements.searchInput.addEventListener("input", (event) => {
        state.searchQuery = event.target.value;
        renderTasks();
    });
}

function init() {
    loadTasks();
    bindEvents();
    renderTasks();
}

init();
