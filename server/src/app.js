import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import taskRoutes from "./routes/taskRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import logger from "./middleware/logger.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(logger);
app.use(express.json());
app.use(express.static(path.join(__dirname, "../../client")));

app.use("/api/tasks", taskRoutes);
app.use("/api/books", bookRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;