const { handle } = require("@/controllers/handle");
const { ProductService } = require("@/services/Admin");
const { STATUS } = require("@/config/constants");

module.exports = {
	list: handle(ProductService.list, "Products fetched"),
	show: handle(ProductService.show, "Product fetched"),
	create: handle(ProductService.create, "Product created", STATUS.CREATED),
	update: handle(ProductService.update, "Product updated"),
	remove: handle(ProductService.remove, "Product deleted"),
};
