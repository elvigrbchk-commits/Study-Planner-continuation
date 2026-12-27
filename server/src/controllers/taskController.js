import {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
} from "../models/taskModel.js";

export function getTasks(req, res) {
    const { subject } = req.query;

    const tasks = getAllTasks(subject);

    res.status(200).json(tasks);
}

export function getTask(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid task ID"
        });
    }

    const task = getTaskById(id);

    if (!task) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    res.status(200).json(task);
}
export function createTaskController(req, res) {
    const newTask = createTask(req.body);

    res.status(201).json({
        message: "Task created successfully",
        task: newTask
    });
}
export function updateTaskController(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid task ID"
        });
    }

    const updatedTask = updateTask(id, req.body);

    if (!updatedTask) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    res.status(200).json({
        message: "Task updated successfully",
        task: updatedTask
    });
}
export function deleteTaskController(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid task ID"
        });
    }

    const isDeleted = deleteTask(id);

    if (!isDeleted) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    res.status(204).send();
}