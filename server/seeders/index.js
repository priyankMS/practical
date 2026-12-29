require("module-alias/register");
require("dotenv").config();

const { connectDatabase, disconnectDatabase } = require("@/config/database");
const { Category } = require("@/models");
const categories = require("@/config/categories");

const seedCategories = () =>
	Category.bulkWrite(
		categories.map((name) => ({
			updateOne: { filter: { name }, update: { $setOnInsert: { name } }, upsert: true },
		}))
	);

const run = async () => {
	await connectDatabase();
	await seedCategories();
	console.log(`Seeded ${categories.length} categories`);
};

run()
	.catch((err) => {
		console.error(err.message);
		process.exitCode = 1;
	})
	.finally(disconnectDatabase);
