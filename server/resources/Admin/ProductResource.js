const BaseResource = require("@/resources/BaseResource");
const CategoryResource = require("@/resources/Admin/CategoryResource");

class ProductResource extends BaseResource {
	static toJson(product) {
		return {
			id: String(product._id),
			name: product.name,
			description: product.description,
			quantity: product.quantity,
			categories: CategoryResource.collection(product.categories),
			created_at: product.created_at,
		};
	}
}

module.exports = ProductResource;
