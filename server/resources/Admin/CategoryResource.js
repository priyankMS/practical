const BaseResource = require("@/resources/BaseResource");

class CategoryResource extends BaseResource {
	static toJson(category) {
		return { id: String(category._id), name: category.name };
	}
}

module.exports = CategoryResource;
