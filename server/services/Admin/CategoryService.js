const { Category } = require("@/models");
const { CategoryResource } = require("@/resources");

module.exports = {
	async list() {
		const categories = await Category.find().sort({ name: 1 }).lean();
		return CategoryResource.collection(categories);
	},
};
