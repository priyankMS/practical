const morgan = require("morgan");
const logger = require("@/config/logger");

morgan.token("remote-ip", (req) => req.ip || req.socket.remoteAddress);
morgan.token("body", (req) => JSON.stringify(req.body ?? {}));

module.exports = morgan(":remote-ip :method :url :status :res[content-length] - :response-time ms | Body: :body", {
	stream: { write: (message) => logger.info(message.trim()) },
});
