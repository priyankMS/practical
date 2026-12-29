const { handle } = require("@/controllers/handle");
const { CategoryService } = require("@/services/Admin");

module.exports = {
	list: handle(CategoryService.list, "Categories fetched"),
};
