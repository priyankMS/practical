process.env.NODE_ENV = "test";
process.env.APP_MODE = "test";

require("module-alias/register");
const http = require("node:http");
const { MongoMemoryServer } = require("mongodb-memory-server");

const startTestApp = async () => {
	const mongod = await MongoMemoryServer.create();
	process.env.MONGO_URI = mongod.getUri("product_inventory_test");

	const { connectDatabase, disconnectDatabase } = require("@/config/database");
	await connectDatabase();

	const server = http.createServer(require("@/app"));
	await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
	const baseUrl = `http://127.0.0.1:${server.address().port}/api/admin`;

	const call = async (method, path, body) => {
		const response = await fetch(`${baseUrl}${path}`, {
			method,
			headers: { "Content-Type": "application/json" },
			body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
		});
		return { status: response.status, body: await response.json() };
	};

	const stop = async () => {
		await new Promise((resolve) => server.close(resolve));
		await disconnectDatabase();
		await mongod.stop();
	};

	return { call, stop };
};

module.exports = { startTestApp };
