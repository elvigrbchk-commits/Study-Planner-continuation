import express from "express";
import logger from "./middleware/logger.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

app.use(logger);
app.use(express.json());

app.use(notFound);
app.use(errorHandler);

export default app;