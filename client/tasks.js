"use strict"
const API_URL = "/api/tasks"

async function apiRequest(path = "", method = "GET", data) {
    const options = { method, cache: "no-store" }
    if (data !== undefined) {
        options.headers = { "Content-Type": "application/json" }
        options.body = JSON.stringify(data)
    }

    let response
    try {
        response = await fetch(API_URL + path, options)
    } catch {
        throw new Error("Cannot reach the task server. Check your connection and try again.")
    }

   
    if (response.status === 204) return null

    const body = await response.json().catch(() => null)
    if (!response.ok) {
        const message = body?.message || body?.error?.message || body?.error
        const error = new Error(response.status + " — " +
            (typeof message === "string" ? message : response.statusText || "Request failed"))
        error.status = response.status
        throw error
    }

    return body
}

function isTask(task) {
    return task && Number.isInteger(task.id) &&
        typeof task.name === "string" && typeof task.subject === "string" &&
        typeof task.date === "string" && typeof task.completed === "boolean"
}

async function getTasks(subject = "") {
    const query = subject ? "?subject=" + encodeURIComponent(subject) : ""
    const body = await apiRequest(query)
    const list = body?.tasks ?? body?.data ?? body
    if (!Array.isArray(list) || !list.every(isTask)) {
        throw new Error("Expected a task list from /api/tasks. Open this page through Express.")
    }
    return list
}

async function getTaskById(id) {
    const body = await apiRequest("/" + encodeURIComponent(id))
    const task = body?.task ?? body?.data ?? body
    if (!isTask(task) || task.id !== Number(id)) {
        throw new Error("The server returned an unexpected task.")
    }
    return task
}

function createTask({ name, subject, date }) {
    return apiRequest("", "POST", { name, subject, date, completed: false })
}


function updateTask(id, { name, subject, date, completed }) {
    return apiRequest("/" + id, "PUT", { name, subject, date, completed })
}

function deleteTask(id) {
    return apiRequest("/" + id, "DELETE")
}


function onPageOpen(load) {
    load()
    window.addEventListener("pageshow", event => {
        if (event.persisted) load()
    })
}


const defaultSubjects = [
    { name: "Operating Systems", description: "Linux commands and shell scripts." },
    { name: "Web Technologies", description: "HTML, CSS and responsive web design." },
    { name: "Finance", description: "Financial statements and analysis." },
    { name: "Analytical Methods", description: "Probability and analytical methods." }
]

function readArray(key, fallback = []) {
    try {
        const saved = JSON.parse(localStorage.getItem(key))
        return Array.isArray(saved) ? saved : fallback
    } catch {
        return fallback
    }
}

function getSubjects(tasks = []) {
    const subjects = readArray("subjects", defaultSubjects)
        .filter(item => typeof item?.name === "string" && item.name.trim())
        .map(item => ({ name: item.name, description: item.description || "" }))

     
    for (const task of tasks) {
        if (!subjects.some(subject => subject.name === task.subject)) {
            subjects.push({ name: task.subject, description: "" })
        }
    }
    return subjects
}

const form = document.getElementById("add-task-form")
const toggleForm = document.getElementById("show-task-form")
const saveButton = form.querySelector('button[type="submit"]')
const titleInput = document.getElementById("new-task-title")
const subjectInput = document.getElementById("new-task-subject")
const dateInput = document.getElementById("new-task-date")
const statusFilter = document.getElementById("task-filter")
const subjectFilter = document.getElementById("subject-filter")
const list = document.getElementById("tasks-list")
const feedback = document.getElementById("task-feedback")

let tasks = []         
let visibleTasks = []   
let editingTask = null
let busy = false
let messageTimer
let requestedSubject = new URLSearchParams(location.search).get("subject")


function showMessage(text, isError = false) {
    clearTimeout(messageTimer)
    feedback.textContent = text
    feedback.style.display = text ? "block" : "none"
    feedback.style.color = isError ? "#a51d3d" : "#864359"
    feedback.setAttribute("role", isError ? "alert" : "status")
    if (text && !isError) {
        messageTimer = setTimeout(() => { feedback.style.display = "none" }, 3500)
    }
}

function setBusy(value) {
    busy = value
    list.setAttribute("aria-busy", String(value))
    for (const control of document.querySelectorAll(
        ".task-controls button, .task-controls select, .task-controls input, #add-task-form input, " +
        "#add-task-form select, #add-task-form button, #tasks-list input, #tasks-list button"
    )) {
        const isFilter = control === subjectFilter || control === statusFilter
        control.disabled = value || (isFilter && !form.hidden)
    }
}


async function runAction(action, refreshMissing = false) {
    if (busy) return
    setBusy(true)
    showMessage("")
    try {
        await action()
    } catch (error) {
        if (error.status === 404 && refreshMissing) {
            if (editingTask) closeForm()
            await loadTasks().catch(() => showTasks())
        }
        showMessage(error.message, true)
    } finally {
        setBusy(false)
    }
}

function loadSubjects() {
    const subjects = getSubjects(tasks)
    const selected = subjectFilter.value
    const current = subjectInput.value
    subjectFilter.replaceChildren(new Option("All Subjects", "all"))
    subjectInput.replaceChildren(new Option("Choose subject", ""))

    for (const subject of subjects) {
        subjectInput.add(new Option(subject.name, subject.name))
        subjectFilter.add(new Option(subject.name, subject.name))
    }
    subjectInput.add(new Option("+ New subject", "__new__"))
    if (subjects.some(s => s.name === selected)) subjectFilter.value = selected
    if (subjects.some(s => s.name === current)) subjectInput.value = current
    showSubjectCards(subjects)
}

async function loadTasks() {
    tasks = await getTasks()
    loadSubjects()
    updateSummary()

    visibleTasks = subjectFilter.value === "all"
        ? tasks : tasks.filter(task => task.subject === subjectFilter.value)
    showTasks()
}

async function filterBySubject() {
    const subject = subjectFilter.value
    if (subject === "all") return loadTasks()

    try {
        visibleTasks = await getTasks(subject)
        showTasks()
    } catch (error) {
        subjectFilter.value = "all"
        visibleTasks = tasks
        showTasks()
        throw error
    }
}

async function refreshAfterChange(message) {
    try {
        await loadTasks()
        showMessage(message)
    } catch (error) {
        list.textContent = ""
        showMessage(message + " Reload the page to refresh the list. " + error.message, true)
    }
}

function calculateProgress() {
    const completed = tasks.filter(task => task.completed).length
    return tasks.length ? Math.round(completed / tasks.length * 100) : 0
}

function updateSummary() {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const nextWeek = new Date(today)
    nextWeek.setDate(today.getDate() + 7)

    let todayCount = 0
    let upcomingCount = 0
    for (const task of tasks) {
        if (task.completed) continue
        const dueDate = new Date(task.date + "T00:00:00")
        if (dueDate.getTime() === today.getTime()) todayCount++
        if (dueDate >= today && dueDate <= nextWeek) upcomingCount++
    }
    document.getElementById("today-count").textContent = todayCount
    document.getElementById("upcoming-count").textContent = upcomingCount
    document.getElementById("progress-percent").textContent = calculateProgress() + "%"
}

function showSubjectCards(subjects) {
    const container = document.querySelector(".subject-cards")
    container.replaceChildren()
    for (const subject of subjects) {
        const card = document.createElement("article")
        card.className = "subject-card"
        const title = document.createElement("h3")
        title.textContent = subject.name
        const description = document.createElement("p")
        description.textContent = subject.description
        const total = tasks.filter(task => task.subject === subject.name).length
        const count = document.createElement("p")
        count.textContent = total === 1 ? "1 Task" : total + " Tasks"
        card.append(title, description, count)
        container.appendChild(card)
    }
}

function showTasks() {
    list.replaceChildren()
    for (const task of visibleTasks) {
        if (statusFilter.value === "completed" && !task.completed) continue
        if (statusFilter.value === "pending" && task.completed) continue

        const item = document.createElement("article")
        item.className = "task-item"
        const checkbox = document.createElement("input")
        checkbox.type = "checkbox"
        checkbox.checked = task.completed
        checkbox.setAttribute("aria-label", "Complete " + task.name)
        checkbox.addEventListener("change", () => {
            const checked = checkbox.checked
            checkbox.checked = task.completed
            runAction(async () => {
                const current = await getTaskById(task.id)
                await updateTask(task.id, { ...current, completed: checked })
                await refreshAfterChange(checked ? "Task completed." : "Task reopened.")
            }, true)
        })

        const info = document.createElement("div")
        info.className = "task-info"
        const title = document.createElement("h3")
        title.textContent = task.name
        const subject = document.createElement("p")
        subject.textContent = task.subject
        const date = document.createElement("span")
        date.textContent = "#" + task.id + " · Due: " + task.date
        info.append(title, subject, date)

        const editButton = document.createElement("button")
        editButton.className = "edit-task"
        editButton.textContent = "Edit"
        editButton.type = "button"
        editButton.addEventListener("click", () => runAction(async () => {
            const current = await getTaskById(task.id)
            openForm(current)
        }, true))

        const deleteButton = document.createElement("button")
        deleteButton.className = "delete-task"
        deleteButton.textContent = "Delete"
        deleteButton.type = "button"
        deleteButton.addEventListener("click", () => {
            if (!confirm('Delete "' + task.name + '"?')) return
            runAction(async () => {
                await deleteTask(task.id)
                await refreshAfterChange("Task deleted.")
            }, true)
        })

        item.append(checkbox, info, editButton, deleteButton)
        list.appendChild(item)
    }

    if (!list.children.length) {
        const message = document.createElement("p")
        message.className = "empty-tasks"
        message.textContent = "No tasks found 💗"
        list.appendChild(message)
    }
}


toggleForm.setAttribute("aria-controls", form.id)
toggleForm.setAttribute("aria-expanded", "false")
const newSubject = document.createElement("input")
newSubject.type = "text"
newSubject.placeholder = "Subject name"
newSubject.setAttribute("aria-label", "New subject name")
newSubject.hidden = true
subjectInput.after(newSubject)
subjectInput.addEventListener("change", () => {
    newSubject.hidden = subjectInput.value !== "__new__"
    if (!newSubject.hidden) newSubject.focus()
})

function clearFormErrors() {
    for (const field of form.querySelectorAll(".field-error")) field.textContent = ""
}

function openForm(task = null) {
    editingTask = task
    clearFormErrors()
    showMessage("")
    form.reset()
    form.querySelector("h3").textContent = task ? "Edit Task #" + task.id : "Add New Task"
    saveButton.textContent = task ? "Save Changes" : "Save Task"
    toggleForm.textContent = "Cancel"
    toggleForm.setAttribute("aria-expanded", "true")
    newSubject.hidden = true
    newSubject.value = ""
    if (task) {
        titleInput.value = task.name
        dateInput.value = task.date
        if (![...subjectInput.options].some(option => option.value === task.subject)) {
            subjectInput.add(new Option(task.subject, task.subject))
        }
        subjectInput.value = task.subject
    }

    lookup.hidden = true
    form.appendChild(feedback)
    form.hidden = false
    list.inert = true
    subjectFilter.disabled = true
    statusFilter.disabled = true
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        form.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1 }], 180)
    }
    requestAnimationFrame(() => titleInput.focus())
}

function closeForm() {
    form.hidden = true
    form.after(feedback)
    lookup.hidden = false
    form.reset()
    list.inert = false
    subjectFilter.disabled = false
    statusFilter.disabled = false
    editingTask = null
    toggleForm.textContent = "+ Add Task"
    toggleForm.setAttribute("aria-expanded", "false")
    showMessage("")
}

toggleForm.addEventListener("click", () => {
    if (form.hidden) openForm()
    else closeForm()
})

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !form.hidden && !busy) {
        closeForm()
        toggleForm.focus()
    }
})

function validateTask(name, subject, date) {
    clearFormErrors()
    let valid = true
    if (name.length < 3) {
        document.getElementById("task-title-error").textContent = "Enter at least 3 characters."
        valid = false
    }
    if (!subject) {
        document.getElementById("task-subject-error").textContent = "Please choose a subject."
        valid = false
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const dateError = document.getElementById("task-date-error")
    if (!date) {
        dateError.textContent = "Please choose a deadline."
        valid = false
    } else if (date !== editingTask?.date && new Date(date + "T00:00:00") < today) {
        dateError.textContent = "Deadline cannot be in the past."
        valid = false
    }
    return valid
}

form.addEventListener("submit", event => {
    event.preventDefault()
    const name = titleInput.value.trim()
    const subject = newSubject.hidden ? subjectInput.value : newSubject.value.trim()
    const date = dateInput.value
    if (!validateTask(name, subject, date)) return

    runAction(async () => {
        const editing = editingTask !== null
        if (editing) {
            const completed = editingTask.completed
            await updateTask(editingTask.id, { name, subject, date, completed })
        } else {
            await createTask({ name, subject, date })
            statusFilter.value = "all"
        }
        if (subjectFilter.value !== subject) subjectFilter.value = "all"
        closeForm()
        await refreshAfterChange(editing ? "Task updated." : "Task added successfully! 💗")
    }, editingTask !== null)
})


const lookup = document.createElement("form")
lookup.setAttribute("role", "search")
lookup.setAttribute("aria-label", "Open a task by ID")
const idInput = document.createElement("input")
idInput.placeholder = "Task ID"
idInput.setAttribute("aria-label", "Task ID")
idInput.size = 7
idInput.required = true
const openButton = document.createElement("button")
openButton.className = "pink-button"
openButton.type = "submit"
openButton.textContent = "Open"
lookup.append(idInput, openButton)
document.querySelector(".task-controls").appendChild(lookup)
lookup.addEventListener("submit", event => {
    event.preventDefault()
    const id = idInput.value.trim()
    if (!id || id === "." || id === "..") {
        showMessage("Enter a task ID.", true)
        return
    }
    runAction(async () => {
        const task = await getTaskById(id)
        idInput.value = ""
        openForm(task)
    })
})

statusFilter.addEventListener("change", showTasks)
subjectFilter.addEventListener("change", () => runAction(filterBySubject))

function startTasks() {
    list.textContent = "Loading tasks…"
    runAction(async () => {
        try {
            await loadTasks()
            if (requestedSubject && [...subjectFilter.options].some(option => option.value === requestedSubject)) {
                subjectFilter.value = requestedSubject
                requestedSubject = null
                await filterBySubject()
            }
        } catch (error) {
            list.replaceChildren()
            const retry = document.createElement("button")
            retry.type = "button"
            retry.className = "pink-button"
            retry.textContent = "Retry"
            retry.addEventListener("click", startTasks)
            list.appendChild(retry)
            throw error
        }
    })
}

loadSubjects()
onPageOpen(startTasks)


const focusNote = document.getElementById("daily-focus")

focusNote.value = localStorage.getItem("studyPlannerFocus") || ""

focusNote.addEventListener("input", function() {
    localStorage.setItem("studyPlannerFocus", focusNote.value)
})

let customGoals = readArray("customStudyGoals").filter(goal => typeof goal?.name === "string")

function saveCustomGoals() {
    localStorage.setItem("customStudyGoals", JSON.stringify(customGoals))
}

function showCustomGoals() {
    let container = document.getElementById("custom-goals")
    container.innerHTML = ""

    for (let i = 0; i < customGoals.length; i++) {
        let goal = customGoals[i]

        let row = document.createElement("div")
        row.className = "custom-goal-item"

        let checkbox = document.createElement("input")
        checkbox.type = "checkbox"
        checkbox.checked = goal.completed
        checkbox.setAttribute("aria-label", "Complete goal " + goal.name)

        let label = document.createElement("span")
        label.textContent = goal.name

        if (goal.completed === true) {
            label.style.textDecoration = "line-through"
        }

        checkbox.addEventListener("change", function() {
            customGoals[i].completed = checkbox.checked
            saveCustomGoals()
            showCustomGoals()
            const updated = container.children[i]?.querySelector("span")
            if (updated) updated.animate([{ opacity: 0.4 }, { opacity: 1 }], 250)
        })

        let editButton = document.createElement("button")
        editButton.type = "button"
        editButton.textContent = "Edit"
        editButton.className = "edit-goal"

        editButton.addEventListener("click", function() {
            let newName = prompt("Edit your goal:", customGoals[i].name)

            if (newName === null) {
                return
            }

            newName = newName.trim()

            if (newName.length < 3) {
                alert("Goal must have at least 3 characters.")
                return
            }

            customGoals[i].name = newName
            saveCustomGoals()
            showCustomGoals()
        })

        let deleteButton = document.createElement("button")
        deleteButton.type = "button"
        deleteButton.textContent = "Delete"
        deleteButton.className = "delete-goal"

        deleteButton.addEventListener("click", function() {
            if (confirm("Delete this goal?")) {
                customGoals.splice(i, 1)
                saveCustomGoals()
                showCustomGoals()
            }
        })

        row.appendChild(checkbox)
        row.appendChild(label)
        row.appendChild(editButton)
        row.appendChild(deleteButton)

        container.appendChild(row)
    }
}

document.getElementById("add-goal-btn").addEventListener("click", function() {
    let input = document.getElementById("new-goal")
    let error = document.getElementById("goal-error")
    let name = input.value.trim()

    error.textContent = ""

    if (name.length < 3) {
        error.textContent = "Enter at least 3 characters."
        return
    }

    let newGoal = {
        name: name,
        completed: false
    }

    customGoals.push(newGoal)
    saveCustomGoals()
    showCustomGoals()

    input.value = ""
})

showCustomGoals()


document.getElementById("book-search-form").addEventListener("submit", async function(event) {
    event.preventDefault()

    let topic = document.getElementById("book-search-input").value.trim()
    let status = document.getElementById("book-search-status")
    let results = document.getElementById("book-results")

    results.innerHTML = ""

    if (topic === "") {
        status.textContent = "Please enter a topic."
        return
    }

    status.textContent = "Loading books..."

    try {
        let response = await fetch(
            "https://openlibrary.org/search.json?q=" +
            encodeURIComponent(topic) + "&limit=6"
        )

        if (!response.ok) {
            throw new Error("Failed to load books.")
        }

        let data = await response.json()

        if (!Array.isArray(data.docs) || data.docs.length === 0) {
            status.textContent = "No books found. Try another topic."
            return
        }

        status.textContent = "Books found!"

        for (let i = 0; i < data.docs.length; i++) {
            let book = data.docs[i]

            let card = document.createElement("article")
            card.className = "book-card"

            let title = document.createElement("h3")
            title.textContent = book.title || "Unknown title"

            let author = document.createElement("p")

            if (book.author_name && book.author_name.length > 0) {
                author.textContent = "Author: " + book.author_name[0]
            } else {
                author.textContent = "Author unknown"
            }

            card.appendChild(title)
            card.appendChild(author)
            results.appendChild(card)
        }

    } catch (error) {
        status.textContent = "Could not load books. Please try again."
    }
})

let bookSuggestions = document.querySelectorAll(".book-suggestion")

for (let i = 0; i < bookSuggestions.length; i++) {
    bookSuggestions[i].addEventListener("click", function() {
        let topic = bookSuggestions[i].getAttribute("data-topic")

        document.getElementById("book-search-input").value = topic

        document.getElementById("book-search-form").requestSubmit()
    })
}

const taskStyles = document.createElement("style")
taskStyles.textContent = `
.task-controls form[role="search"] {
    display: flex;
    gap: 6px;
    margin: 0;
}
.task-controls form[hidden] { display: none; }
.task-controls form[role="search"] input {
    width: 88px;
    min-width: 0;
    padding: 9px 10px;
    font: inherit;
    color: #392d38;
    background: white;
    border: 1px solid #ffc0cb;
    border-radius: 10px;
}
.task-controls form[role="search"] input:focus {
    outline: 2px solid #e58090;
    outline-offset: 2px;
}
.task-controls select { max-width: min(100%, 215px); }
.tasks-page #add-task-form {
    position: static;
    width: 100%;
    max-width: 100%;
    margin-bottom: 12px;
    gap: 9px;
}
#add-task-form .field-error:empty,
#add-task-form input[hidden] { display: none; }
#add-task-form label { display: block; }
.tasks-page button:disabled { cursor: wait; opacity: .72; }
.tasks-page .subject-card, .tasks-page .task-info,
.tasks-page #task-feedback { min-width: 0; overflow-wrap: anywhere; }
.tasks-page #task-feedback[role="alert"] {
    padding: 9px 12px;
    background: #fff0f3;
    border-radius: 10px;
}
@media (max-width: 576px) {
    .task-controls select { max-width: 100%; }
    .task-controls form[role="search"] input { flex: 1; }
    .task-controls form[role="search"] button { width: auto; }
    .task-item { flex-wrap: wrap; gap: 10px; }
    .task-item .task-info { flex: 1 1 calc(100% - 30px); }
    .task-item .edit-task { margin-left: 28px; }
    .task-item .delete-task { margin-left: 0; }
}
`
document.head.appendChild(taskStyles)

