const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");

const { startTestApp } = require("../setup");
const { Category } = require("@/models");

describe("GET /categories", () => {
	let app;

	before(async () => {
		app = await startTestApp();
		await Category.insertMany([{ name: "Toys" }, { name: "Books" }, { name: "Electronics" }]);
	});

	after(() => app.stop());

	it("returns all categories sorted by name", async () => {
		const { status, body } = await app.call("GET", "/categories");

		assert.equal(status, 200);
		assert.deepEqual(body.data.map((category) => category.name), ["Books", "Electronics", "Toys"]);
		assert.ok(body.data.every((category) => typeof category.id === "string" && category.id.length === 24));
	});

	it("returns 404 for unknown routes", async () => {
		const { status, body } = await app.call("GET", "/unknown");

		assert.equal(status, 404);
		assert.equal(body.message, "Service not available");
	});
});
