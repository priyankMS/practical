const mongoose = require("mongoose");
const { PRODUCT } = require("@/config/constants");

const productSchema = new mongoose.Schema(
	{
		name: { type: String, required: true, trim: true, maxlength: PRODUCT.NAME_MAX },
		description: { type: String, required: true, trim: true, maxlength: PRODUCT.DESCRIPTION_MAX },
		quantity: {
			type: Number,
			required: true,
			min: 0,
			max: PRODUCT.QUANTITY_MAX,
			validate: { validator: Number.isInteger, message: "Quantity must be a whole number" },
		},
		categories: {
			type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Category" }],
			validate: { validator: (value) => value.length > 0, message: "At least one category is required" },
		},
	},
	{ timestamps: { createdAt: "created_at", updatedAt: "updated_at" }, versionKey: false }
);

productSchema.index({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });
productSchema.index({ created_at: -1, _id: -1 });
productSchema.index({ categories: 1, created_at: -1, _id: -1 });

module.exports = mongoose.model("Product", productSchema);
