import express from "express";

import {
    getTasks,
    getTask,
    createTaskController,
    updateTaskController,
    deleteTaskController
} from "../controllers/taskController.js";

import { validateTaskId } from "../middleware/validateTaskId.js";
import { validateTask } from "../middleware/validateTask.js";

const router = express.Router();

router.get("/", getTasks);

router.get("/:id", validateTaskId, getTask);

router.post("/", validateTask, createTaskController);

router.put("/:id", validateTaskId, validateTask, updateTaskController);

router.delete("/:id", validateTaskId, deleteTaskController);

export default router;
