const logger = require("@/config/logger");

exports.success = (res, code = 200, message = "Success", data = null) => {
	logger.info(`${code} - ${message}`);
	return res.status(code).json({ code, message, data });
};

exports.failure = (res, code = 400, message = "Something went wrong", error = null) => {
	logger.error(`${code} - ${message}${error instanceof Error ? `: ${error.stack}` : ""}`);
	if (code >= 500 && error) console.error(error);
	return res.status(code).json({ code, message, error: Array.isArray(error) ? error : null });
};
