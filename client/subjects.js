"use strict";

class Subject {
    constructor(id, name, description) {
        this.id = id;
        this.name = name;
        this.description = description || "";
    }

    getProgress(tasks) {
        const related = tasks.filter(
            task => task.subject_id === this.id
        );

        const completed = related.filter(
            task => task.completed === true
        ).length;

        const total = related.length;
        const percent = total === 0
            ? 0
            : Math.round(completed / total * 100);

        return { total, completed, percent };
    }
}

let subjects = [];
let tasks = [];
let editingId = null;
let busy = false;

const grid = document.querySelector(".subjects-grid");
const form = document.querySelector(".subject-form");
const nameInput = document.getElementById("subject-name");
const descriptionInput = document.getElementById("subject-description");
const searchInput = document.getElementById("subject-search");
const feedback = document.getElementById("subject-feedback");

async function loadData() {
    const [subjectData, taskData] = await Promise.all([
        StudyAPI.getSubjects(),
        StudyAPI.getTasks()
    ]);

    subjects = subjectData.map(item =>
        new Subject(item.id, item.name, item.description)
    );

    tasks = taskData;
    showSubjects();
}

function showMessage(text) {
    feedback.textContent = text;
}

function showSubjects() {
    grid.innerHTML = "";

    const query = searchInput.value.trim().toLowerCase();

    let visible = 0;

    subjects.forEach(function(subject) {
        const text = (
            subject.name + " " + subject.description
        ).toLowerCase();

        if (!text.includes(query)) {
            return;
        }

        visible++;

        const stats = subject.getProgress(tasks);

        const column = document.createElement("div");
        column.className = "col-12 col-md-6";

        const card = document.createElement("article");
        card.className = "subject-card h-100";

        const header = document.createElement("div");
        header.className = "card-title";

        const title = document.createElement("h2");
        title.textContent = subject.name;

        const percent = document.createElement("span");
        percent.textContent = stats.percent + "%";

        header.append(title, percent);

        const description = document.createElement("p");
        description.className = "description";
        description.textContent = subject.description;

        const count = document.createElement("p");
        count.textContent =
            stats.completed + " of " +
            stats.total + " tasks completed";

        const progress = document.createElement("div");
        progress.className = "progress";

        const bar = document.createElement("div");
        bar.className = "progress-bar";
        bar.style.width = stats.percent + "%";

        bar.setAttribute("role", "progressbar");
        bar.setAttribute("aria-valuenow", stats.percent);
        bar.setAttribute("aria-valuemin", "0");
        bar.setAttribute("aria-valuemax", "100");
        bar.setAttribute(
            "aria-label",
            subject.name + " progress"
        );

        progress.appendChild(bar);

        const actions = document.createElement("div");
        actions.className = "subject-actions";

        const viewButton = document.createElement("a");
        viewButton.href =
            "tasks.html?subject=" +
            encodeURIComponent(subject.name);

        viewButton.textContent = "View Tasks";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {
            if (busy) return;

            editingId = subject.id;

            nameInput.value = subject.name;
            descriptionInput.value = subject.description;

            form.querySelector(
                'button[type="submit"]'
            ).textContent = "Save Changes";

            document.querySelector(".add-subject").open = true;

            nameInput.focus();

            showMessage("Editing " + subject.name);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async function() {
            if (busy) return;

            if (stats.total > 0) {
                showMessage(
                    "Cannot delete a subject with existing tasks."
                );
                return;
            }

            const answer = confirm(
                "Delete " + subject.name + "?"
            );

            if (!answer) return;

            busy = true;

            try {
                await StudyAPI.deleteSubject(subject.id);

                if (editingId === subject.id) {
                    resetForm();
                }

                await loadData();

                showMessage("Subject deleted successfully!");
            } catch (error) {
                showMessage(error.message);
            } finally {
                busy = false;
            }
        });

        actions.append(
            viewButton,
            editButton,
            deleteButton
        );

        card.append(
            header,
            description,
            count,
            progress,
            actions
        );

        column.appendChild(card);
        grid.appendChild(column);
    });

    document.getElementById("subjects-count").textContent =
        visible + " of " + subjects.length + " subjects";

    if (visible === 0) {
        const empty = document.createElement("p");
        empty.className = "col-12";
        empty.textContent = "No subjects found.";
        grid.appendChild(empty);
    }
}

function resetForm() {
    editingId = null;
    form.reset();

    form.querySelector(
        'button[type="submit"]'
    ).textContent = "Add";
}

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (busy) return;

    const name = nameInput.value.trim();
    const description = descriptionInput.value.trim();

    const nameError = document.getElementById("name-error");
    const descriptionError =
        document.getElementById("description-error");

    nameError.textContent = "";
    descriptionError.textContent = "";

    if (name.length < 3 || name.length > 100) {
        nameError.textContent =
            "Enter between 3 and 100 characters.";
        return;
    }

    if (description.length < 5) {
        descriptionError.textContent =
            "Enter at least 5 characters.";
        return;
    }

    const duplicate = subjects.some(function(subject) {
        return subject.id !== editingId &&
            subject.name.toLowerCase() === name.toLowerCase();
    });

    if (duplicate) {
        nameError.textContent =
            "This subject already exists.";
        return;
    }

    const wasEditing = editingId !== null;

    busy = true;

    try {
        if (wasEditing) {
            await StudyAPI.updateSubject(editingId, {
                name,
                description
            });
        } else {
            await StudyAPI.createSubject({
                name,
                description
            });
        }

        resetForm();

        document.querySelector(".add-subject").open = false;

        await loadData();

        showMessage(
            wasEditing
                ? "Subject updated successfully!"
                : "Subject added successfully!"
        );

    } catch (error) {
        showMessage(error.message);
    } finally {
        busy = false;
    }
});

searchInput.addEventListener("input", showSubjects);

window.addEventListener("pageshow", function() {
    loadData().catch(error => {
        showMessage(error.message);
    });
});