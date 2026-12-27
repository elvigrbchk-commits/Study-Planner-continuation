const tasks = [
    {
        id: 1,
        name: "Finish homework",
        subject: "Math",
        date: "2026-12-30",
        completed: false
    }
];

let nextId = 2

export function getAllTasks(subject) {
    if (!subject) {
        return tasks
    }

    return tasks.filter(task => task.subject === subject)

}

export function getTaskById(id) {
    const task = tasks.find((b) => b.id === id);
    return task
}

export function createTask(data) {
    const newTask = {
        id: nextId++,
        name: data.name,
        subject: data.subject,
        date: data.date,
        completed: false
    };

    tasks.push(newTask)
    return newTask
}

export function updateTask(id, data) {
    const task = getTaskById(id)

    if(!task) {
        return undefined
    }

    task.name = data.name
    task.subject = data.subject
    task.date = data.date
    task.completed = data.completed

    return task
}

export function deleteTask(id) {
    const index = tasks.findIndex(task => task.id === id)

    if (index === -1) {
        return false;
    }

    tasks.splice(index, 1)

    return true
}
