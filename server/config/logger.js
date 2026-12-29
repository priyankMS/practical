const { createLogger, format } = require("winston");
const DailyRotateFile = require("winston-daily-rotate-file");
const path = require("path");

const logDir = path.join(__dirname, "..", "logs");
const isTest = process.env.NODE_ENV === "test";

const logFormat = format.combine(
	format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
	format.printf(({ timestamp, level, message }) => `${timestamp} [${level.toUpperCase()}] ${message}`)
);

module.exports = createLogger({
	format: logFormat,
	silent: isTest,
	transports: isTest
		? []
		: [
			new DailyRotateFile({ filename: path.join(logDir, "app-%DATE%.log"), datePattern: "YYYY-MM-DD", zippedArchive: true, maxSize: "20m", maxFiles: "14d", level: "info" }),
			new DailyRotateFile({ filename: path.join(logDir, "error-%DATE%.log"), datePattern: "YYYY-MM-DD", zippedArchive: true, maxSize: "10m", maxFiles: "30d", level: "error" }),
		],
});
