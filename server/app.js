const express = require("express");
const cors = require("cors");
const routes = require("@/routes");
const { loggerMiddleware, notFound, errorHandler } = require("@/middleware");
const { response } = require("@/helpers");
const httpError = require("@/utils/httpError");
const { STATUS } = require("@/config/constants");

const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(",").map((origin) => origin.trim()) || [];

const app = express();
app.set("trust proxy", "loopback");

app.use(cors({
	origin: (origin, callback) => {
		if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
		return callback(httpError("Not allowed by CORS", STATUS.FORBIDDEN));
	},
}));
app.use(express.json({ limit: "1mb" }));
app.use(loggerMiddleware);

app.get("/", (req, res) => response.success(res, STATUS.SUCCESS, "Service is up and running"));
app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
