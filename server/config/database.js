const mongoose = require("mongoose");

const connectDatabase = async () => {
	if (!process.env.MONGO_URI) throw new Error("MONGO_URI is not set");

	await mongoose.connect(process.env.MONGO_URI, {
		autoIndex: process.env.APP_MODE !== "production",
		serverSelectionTimeoutMS: 10000,
	});

	const models = require("@/models");
	await Promise.all(Object.values(models).map((model) => model.init()));
};

const disconnectDatabase = () => mongoose.disconnect();

module.exports = { connectDatabase, disconnectDatabase };
