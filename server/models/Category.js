const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
	{
		name: { type: String, required: true, trim: true, unique: true },
	},
	{ timestamps: { createdAt: "created_at", updatedAt: "updated_at" }, versionKey: false }
);

module.exports = mongoose.model("Category", categorySchema);
