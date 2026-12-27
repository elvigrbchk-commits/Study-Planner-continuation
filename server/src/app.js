import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import taskRoutes from "./routes/taskRoutes.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json());
app.use(express.static(path.join(__dirname, "../../client")));

app.use("/api/tasks", taskRoutes);

export default app;