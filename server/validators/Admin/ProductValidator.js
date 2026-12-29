const { body, query, param } = require("express-validator");
const { PRODUCT, PAGINATION, SEARCH_MAX, OBJECT_ID_REGEX } = require("@/config/constants");

const idList = (value) => value.split(",").map((id) => id.trim()).filter(Boolean).every((id) => OBJECT_ID_REGEX.test(id));

const id = param("id").isMongoId().withMessage("Invalid product id");

const fields = [
	body("name")
		.exists({ values: "null" }).withMessage("Name is required").bail()
		.isString().withMessage("Name must be text").bail()
		.trim().notEmpty().withMessage("Name is required").bail()
		.isLength({ max: PRODUCT.NAME_MAX }).withMessage(`Name must not exceed ${PRODUCT.NAME_MAX} characters`),
	body("description")
		.exists({ values: "null" }).withMessage("Description is required").bail()
		.isString().withMessage("Description must be text").bail()
		.trim().notEmpty().withMessage("Description is required").bail()
		.isLength({ max: PRODUCT.DESCRIPTION_MAX }).withMessage(`Description must not exceed ${PRODUCT.DESCRIPTION_MAX} characters`),
	body("quantity")
		.exists({ values: "null" }).withMessage("Quantity is required").bail()
		.not().isArray().withMessage("Quantity must be a whole number").bail()
		.isInt({ min: 0, max: PRODUCT.QUANTITY_MAX }).withMessage("Quantity must be a whole number of 0 or more").bail()
		.toInt(),
	body("categories")
		.isArray({ min: 1 }).withMessage("Select at least one category"),
	body("categories.*")
		.isMongoId().withMessage("One or more selected categories are invalid"),
];

module.exports = {
	list: [
		query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive whole number"),
		query("per_page").optional().isInt({ min: 1, max: PAGINATION.MAX_LIMIT }).withMessage(`Per page must be between 1 and ${PAGINATION.MAX_LIMIT}`),
		query("search").optional().isString().withMessage("Search must be text").bail().isLength({ max: SEARCH_MAX }).withMessage(`Search must not exceed ${SEARCH_MAX} characters`),
		query("categories").optional().isString().withMessage("Categories filter is invalid").bail().custom(idList).withMessage("Categories filter is invalid"),
	],
	show: [id],
	create: fields,
	update: [id, ...fields],
	remove: [id],
};
