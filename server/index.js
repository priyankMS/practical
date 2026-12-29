require("module-alias/register");
require("dotenv").config();

const http = require("http");
const { connectDatabase, disconnectDatabase } = require("@/config/database");

const startServer = async () => {
	await connectDatabase();

	const app = require("@/app");
	const server = http.createServer(app);

	const shutdown = (signal) => {
		console.log(`[shutdown] ${signal} received`);
		setTimeout(() => process.exit(1), 9000).unref();
		server.close(async () => {
			await disconnectDatabase();
			process.exit(0);
		});
	};
	process.once("SIGINT", () => shutdown("SIGINT"));
	process.once("SIGTERM", () => shutdown("SIGTERM"));

	server.listen(process.env.PORT, () => {
		console.log(`Server listening on http://localhost:${process.env.PORT} | pid=${process.pid}`);
	});
};

startServer().catch((err) => {
	console.error(err.message);
	process.exit(1);
});
