import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import taskRoutes from "./routes/taskRoutes.js";
import logger from "./middleware/logger.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(logger);
app.use(express.json());
app.use(express.static(path.join(__dirname, "../../client")));

app.use("/api/tasks", taskRoutes);
app.use(express.static(path.join(dirname, "../../client")));

app.use(notFound);
app.use(errorHandler);

export default app;