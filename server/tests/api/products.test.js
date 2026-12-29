const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");

const { startTestApp } = require("../setup");
const { Category, Product } = require("@/models");

const MISSING_ID = "507f1f77bcf86cd799439011";

describe("products API", () => {
	let app;
	let books;
	let electronics;
	let toys;

	const payload = (overrides = {}) => ({
		name: "Laptop",
		description: "Fast laptop",
		quantity: 5,
		categories: [electronics],
		...overrides,
	});

	const create = (overrides) => app.call("POST", "/products", payload(overrides));

	const createMany = async (names, categories) => {
		for (const name of names) {
			const { status } = await create({ name, categories });
			assert.equal(status, 201);
		}
	};

	before(async () => {
		app = await startTestApp();
		const created = await Category.insertMany([{ name: "Books" }, { name: "Electronics" }, { name: "Toys" }]);
		[books, electronics, toys] = created.map((category) => String(category._id));
	});

	after(() => app.stop());

	beforeEach(() => Product.deleteMany({}));

	describe("POST /products", () => {
		it("creates a product and returns it with category names", async () => {
			const { status, body } = await create({ name: "  Laptop  ", categories: [electronics, books] });

			assert.equal(status, 201);
			assert.equal(body.message, "Product created");
			assert.equal(body.data.name, "Laptop");
			assert.equal(body.data.description, "Fast laptop");
			assert.equal(body.data.quantity, 5);
			assert.deepEqual(body.data.categories.map((category) => category.name).sort(), ["Books", "Electronics"]);
			assert.ok(body.data.id);
			assert.ok(!Number.isNaN(Date.parse(body.data.created_at)));
			assert.equal(await Product.countDocuments(), 1);
		});

		it("accepts a quantity of zero", async () => {
			const { status, body } = await create({ quantity: 0 });

			assert.equal(status, 201);
			assert.equal(body.data.quantity, 0);
		});

		it("accepts a numeric string quantity and stores a number", async () => {
			const { status, body } = await create({ quantity: "12" });

			assert.equal(status, 201);
			assert.equal(body.data.quantity, 12);
		});

		it("stores repeated category ids once", async () => {
			const { status, body } = await create({ categories: [electronics, electronics] });

			assert.equal(status, 201);
			assert.equal(body.data.categories.length, 1);
		});

		it("rejects an empty body with every required message", async () => {
			const { status, body } = await app.call("POST", "/products", {});

			assert.equal(status, 422);
			assert.deepEqual(body.error, [
				"Name is required",
				"Description is required",
				"Quantity is required",
				"Select at least one category",
			]);
		});

		it("rejects blank name and description", async () => {
			const { status, body } = await create({ name: "   ", description: "   " });

			assert.equal(status, 422);
			assert.deepEqual(body.error, ["Name is required", "Description is required"]);
		});

		it("rejects a name longer than 50 characters and accepts exactly 50", async () => {
			const tooLong = await create({ name: "a".repeat(51) });
			assert.equal(tooLong.status, 422);
			assert.equal(tooLong.body.message, "Name must not exceed 50 characters");

			const exact = await create({ name: "a".repeat(50) });
			assert.equal(exact.status, 201);
		});

		it("rejects a description longer than 1000 characters", async () => {
			const { status, body } = await create({ description: "d".repeat(1001) });

			assert.equal(status, 422);
			assert.equal(body.message, "Description must not exceed 1000 characters");
		});

		it("rejects invalid quantities", async () => {
			for (const quantity of [-1, 1.5, "abc", [1], {}, 2147483648]) {
				const { status } = await create({ quantity });
				assert.equal(status, 422, `quantity ${JSON.stringify(quantity)} should be rejected`);
			}
		});

		it("rejects non-text name and description", async () => {
			const { status, body } = await create({ name: 123, description: ["x"] });

			assert.equal(status, 422);
			assert.deepEqual(body.error, ["Name must be text", "Description must be text"]);
		});

		it("rejects missing, empty and malformed categories", async () => {
			for (const categories of [undefined, [], "abc", ["not-an-id"]]) {
				const { status } = await create({ categories });
				assert.equal(status, 422, `categories ${JSON.stringify(categories)} should be rejected`);
			}
		});

		it("rejects a category id that does not exist", async () => {
			const { status, body } = await create({ categories: [electronics, MISSING_ID] });

			assert.equal(status, 422);
			assert.equal(body.message, "One or more selected categories are invalid");
			assert.equal(await Product.countDocuments(), 0);
		});

		it("rejects a duplicate name regardless of case and surrounding spaces", async () => {
			await create({ name: "Laptop" });

			for (const name of ["Laptop", "laptop", "LAPTOP", "  Laptop  "]) {
				const { status, body } = await create({ name });
				assert.equal(status, 409, `"${name}" should be a duplicate`);
				assert.equal(body.message, "A product with this name already exists");
			}
			assert.equal(await Product.countDocuments(), 1);
		});

		it("allows only one of two simultaneous creates with the same name", async () => {
			const results = await Promise.all([create({ name: "Race" }), create({ name: "race" }), create({ name: "RACE" })]);

			assert.deepEqual(results.map((result) => result.status).sort(), [201, 409, 409]);
			assert.equal(await Product.countDocuments(), 1);
		});

		it("rejects malformed JSON", async () => {
			const { status, body } = await app.call("POST", "/products", "{bad json");

			assert.equal(status, 400);
			assert.equal(body.message, "Invalid request format");
		});
	});

	describe("GET /products", () => {
		it("returns an empty page when there are no products", async () => {
			const { status, body } = await app.call("GET", "/products");

			assert.equal(status, 200);
			assert.deepEqual(body.data.data, []);
			assert.deepEqual(body.data.meta, { page: 1, per_page: 10, total: 0, total_pages: 0 });
		});

		it("lists newest first with pagination meta", async () => {
			await createMany(["P1", "P2", "P3", "P4", "P5"], [electronics]);

			const first = await app.call("GET", "/products?page=1&per_page=2");
			assert.deepEqual(first.body.data.data.map((product) => product.name), ["P5", "P4"]);
			assert.deepEqual(first.body.data.meta, { page: 1, per_page: 2, total: 5, total_pages: 3 });

			const last = await app.call("GET", "/products?page=3&per_page=2");
			assert.deepEqual(last.body.data.data.map((product) => product.name), ["P1"]);

			const beyond = await app.call("GET", "/products?page=4&per_page=2");
			assert.deepEqual(beyond.body.data.data, []);
			assert.equal(beyond.body.data.meta.total, 5);
		});

		it("does not repeat or skip products across pages", async () => {
			await createMany(Array.from({ length: 25 }, (_, index) => `Item ${index + 1}`), [electronics]);

			const seen = [];
			for (const page of [1, 2, 3]) {
				const { body } = await app.call("GET", `/products?page=${page}&per_page=10`);
				seen.push(...body.data.data.map((product) => product.name));
			}

			assert.equal(seen.length, 25);
			assert.equal(new Set(seen).size, 25);
		});

		it("returns the fields needed by the listing", async () => {
			await create({ categories: [electronics, books] });
			const { body } = await app.call("GET", "/products");
			const [product] = body.data.data;

			assert.deepEqual(Object.keys(product).sort(), ["categories", "created_at", "description", "id", "name", "quantity"]);
			assert.deepEqual(product.categories.map((category) => category.name).sort(), ["Books", "Electronics"]);
		});

		it("searches by name ignoring case and matching part of the name", async () => {
			await createMany(["Gaming Laptop", "Laptop Bag", "Phone"], [electronics]);

			const { body } = await app.call("GET", "/products?search=LAPTOP");

			assert.deepEqual(body.data.data.map((product) => product.name).sort(), ["Gaming Laptop", "Laptop Bag"]);
			assert.equal(body.data.meta.total, 2);
		});

		it("treats search text literally and not as a regular expression", async () => {
			await createMany(["abc", "a.c"], [electronics]);

			const { body } = await app.call("GET", `/products?search=${encodeURIComponent("a.c")}`);

			assert.deepEqual(body.data.data.map((product) => product.name), ["a.c"]);
		});

		it("returns products that belong to any of the selected categories", async () => {
			await create({ name: "Laptop", categories: [electronics] });
			await create({ name: "Novel", categories: [books] });
			await create({ name: "Puzzle", categories: [toys] });
			await create({ name: "E-reader", categories: [electronics, books] });

			const single = await app.call("GET", `/products?categories=${books}`);
			assert.deepEqual(single.body.data.data.map((product) => product.name).sort(), ["E-reader", "Novel"]);

			const several = await app.call("GET", `/products?categories=${books},${toys}`);
			assert.deepEqual(several.body.data.data.map((product) => product.name).sort(), ["E-reader", "Novel", "Puzzle"]);
			assert.equal(several.body.data.meta.total, 3);
		});

		it("does not repeat a product that matches several selected categories", async () => {
			await create({ name: "E-reader", categories: [electronics, books] });

			const { body } = await app.call("GET", `/products?categories=${electronics},${books}`);

			assert.equal(body.data.data.length, 1);
			assert.equal(body.data.meta.total, 1);
		});

		it("combines search and category filters", async () => {
			await create({ name: "Laptop", categories: [electronics] });
			await create({ name: "Laptop Stickers", categories: [toys] });

			const { body } = await app.call("GET", `/products?search=laptop&categories=${toys}`);

			assert.deepEqual(body.data.data.map((product) => product.name), ["Laptop Stickers"]);
		});

		it("returns nothing when no product matches", async () => {
			await create();

			const { body } = await app.call("GET", "/products?search=zzz");

			assert.deepEqual(body.data.data, []);
			assert.equal(body.data.meta.total, 0);
		});

		it("rejects invalid query parameters", async () => {
			const queries = [
				"page=0",
				"page=abc",
				"per_page=0",
				"per_page=101",
				`search=${"a".repeat(101)}`,
				"categories=abc",
				`categories=${books},abc`,
			];

			for (const query of queries) {
				const { status } = await app.call("GET", `/products?${query}`);
				assert.equal(status, 422, `"${query}" should be rejected`);
			}
		});

		it("ignores operator style query values instead of passing them to the database", async () => {
			await create();

			const { status, body } = await app.call("GET", `/products?${encodeURIComponent("search[$ne]")}=x`);

			assert.equal(status, 200);
			assert.equal(body.data.meta.total, 1);
		});
	});

	describe("GET /products/:id", () => {
		it("returns one product", async () => {
			const created = await create({ categories: [electronics, books] });

			const { status, body } = await app.call("GET", `/products/${created.body.data.id}`);

			assert.equal(status, 200);
			assert.equal(body.data.id, created.body.data.id);
			assert.equal(body.data.name, "Laptop");
			assert.equal(body.data.categories.length, 2);
		});

		it("returns 404 for an unknown id", async () => {
			const { status, body } = await app.call("GET", `/products/${MISSING_ID}`);

			assert.equal(status, 404);
			assert.equal(body.message, "Product not found");
		});

		it("returns 422 for a malformed id", async () => {
			const { status, body } = await app.call("GET", "/products/abc");

			assert.equal(status, 422);
			assert.equal(body.message, "Invalid product id");
		});
	});

	describe("PUT /products/:id", () => {
		it("updates every field and keeps the created date", async () => {
			const created = await create();
			const { id, created_at } = created.body.data;

			const { status, body } = await app.call("PUT", `/products/${id}`, {
				name: "Gaming Laptop",
				description: "Updated",
				quantity: 9,
				categories: [books, toys],
			});

			assert.equal(status, 200);
			assert.equal(body.message, "Product updated");
			assert.equal(body.data.id, id);
			assert.equal(body.data.name, "Gaming Laptop");
			assert.equal(body.data.description, "Updated");
			assert.equal(body.data.quantity, 9);
			assert.deepEqual(body.data.categories.map((category) => category.name).sort(), ["Books", "Toys"]);
			assert.equal(body.data.created_at, created_at);

			const stored = await app.call("GET", `/products/${id}`);
			assert.equal(stored.body.data.name, "Gaming Laptop");
		});

		it("lets a product keep its own name, including a change of case", async () => {
			const created = await create({ name: "Laptop" });
			const id = created.body.data.id;

			const same = await app.call("PUT", `/products/${id}`, payload({ name: "Laptop", quantity: 7 }));
			assert.equal(same.status, 200);

			const recased = await app.call("PUT", `/products/${id}`, payload({ name: "LAPTOP" }));
			assert.equal(recased.status, 200);
			assert.equal(recased.body.data.name, "LAPTOP");
		});

		it("rejects a name used by another product regardless of case", async () => {
			await create({ name: "Laptop" });
			const other = await create({ name: "Phone" });

			const { status, body } = await app.call("PUT", `/products/${other.body.data.id}`, payload({ name: "laptop" }));

			assert.equal(status, 409);
			assert.equal(body.message, "A product with this name already exists");
		});

		it("returns 404 for an unknown id", async () => {
			const { status } = await app.call("PUT", `/products/${MISSING_ID}`, payload());

			assert.equal(status, 404);
		});

		it("returns 422 for invalid data and leaves the product unchanged", async () => {
			const created = await create();
			const id = created.body.data.id;

			const invalid = await app.call("PUT", `/products/${id}`, { name: "", categories: [] });
			assert.equal(invalid.status, 422);

			const tooLong = await app.call("PUT", `/products/${id}`, payload({ name: "a".repeat(51) }));
			assert.equal(tooLong.status, 422);

			const unknownCategory = await app.call("PUT", `/products/${id}`, payload({ categories: [MISSING_ID] }));
			assert.equal(unknownCategory.status, 422);

			const stored = await app.call("GET", `/products/${id}`);
			assert.equal(stored.body.data.name, "Laptop");
		});

		it("returns 422 for a malformed id", async () => {
			const { status } = await app.call("PUT", "/products/abc", payload());

			assert.equal(status, 422);
		});
	});

	describe("DELETE /products/:id", () => {
		it("deletes a product", async () => {
			const created = await create();
			const id = created.body.data.id;

			const { status, body } = await app.call("DELETE", `/products/${id}`);

			assert.equal(status, 200);
			assert.equal(body.message, "Product deleted");
			assert.equal(body.data, null);
			assert.equal((await app.call("GET", `/products/${id}`)).status, 404);
			assert.equal(await Product.countDocuments(), 0);
		});

		it("frees the name so it can be used again", async () => {
			const created = await create({ name: "Laptop" });
			await app.call("DELETE", `/products/${created.body.data.id}`);

			const { status } = await create({ name: "Laptop" });

			assert.equal(status, 201);
		});

		it("returns 404 when the product is already deleted", async () => {
			const created = await create();
			await app.call("DELETE", `/products/${created.body.data.id}`);

			const { status } = await app.call("DELETE", `/products/${created.body.data.id}`);

			assert.equal(status, 404);
		});

		it("returns 422 for a malformed id", async () => {
			const { status } = await app.call("DELETE", "/products/abc");

			assert.equal(status, 422);
		});
	});
});
