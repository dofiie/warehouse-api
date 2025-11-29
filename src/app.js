import express from "express";
import itemRoutes from "./routes/itemRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import vendorRoutes from "./routes/vendorRoutes.js";
import stockLogRoutes from "./routes/stockLogRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import logger from "./middleware/logger.js";
import notFound from "./middleware/404handler.js";
import errorHandler from "./middleware/errorHandler.js";





const app = express();


app.set('json spaces', 2);

app.use(express.json());
app.use(logger);

// Root route
app.get("/", (req, res) => {
    res.json({ message: "Welcome to the Warehouse API" });
});

app.use("/api/items", itemRoutes);
app.use("/api/users", userRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/stock-logs", stockLogRoutes);
app.use("/api/admin", adminRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;