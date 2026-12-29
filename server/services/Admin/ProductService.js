const { Product, Category } = require("@/models");
const { STATUS } = require("@/config/constants");
const { pagination, common } = require("@/helpers");
const httpError = require("@/utils/httpError");
const { ProductResource } = require("@/resources");

const nameCollation = { locale: "en", strength: 2 };

const duplicateName = () => httpError("A product with this name already exists", STATUS.CONFLICT);
const notFound = () => httpError("Product not found", STATUS.NOT_FOUND);

const assertCategoriesExist = async (ids) => {
	const found = await Category.countDocuments({ _id: { $in: ids } });
	if (found !== ids.length) throw httpError("One or more selected categories are invalid", STATUS.VALIDATION);
};

const assertNameAvailable = async (name, excludeId) => {
	const filter = excludeId ? { name, _id: { $ne: excludeId } } : { name };
	const exists = await Product.exists(filter).collation(nameCollation);
	if (exists) throw duplicateName();
};

module.exports = {
	async list(req) {
		const { page, perPage, skip } = pagination(req.query);
		const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
		const categoryIds = common.parseIdList(req.query.categories);

		const filter = {};
		if (search) filter.name = { $regex: common.escapeRegex(search), $options: "i" };
		if (categoryIds.length) filter.categories = { $in: categoryIds };

		const [products, total] = await Promise.all([
			Product.find(filter)
				.sort({ created_at: -1, _id: -1 })
				.skip(skip)
				.limit(perPage)
				.populate("categories", "name")
				.lean(),
			Product.countDocuments(filter),
		]);

		return {
			data: ProductResource.collection(products),
			meta: { page, per_page: perPage, total, total_pages: Math.ceil(total / perPage) },
		};
	},

	async show(req) {
		const product = await Product.findById(req.params.id).populate("categories", "name").lean();
		if (!product) throw notFound();
		return ProductResource.make(product);
	},

	async create(req) {
		const { name, description, quantity } = req.body;
		const categoryIds = common.uniqueStrings(req.body.categories);

		await assertCategoriesExist(categoryIds);
		await assertNameAvailable(name);

		try {
			const product = await Product.create({ name, description, quantity, categories: categoryIds });
			await product.populate("categories", "name");
			return ProductResource.make(product);
		} catch (err) {
			if (err.code === 11000) throw duplicateName();
			throw err;
		}
	},

	async update(req) {
		const { name, description, quantity } = req.body;
		const categoryIds = common.uniqueStrings(req.body.categories);

		const product = await Product.findById(req.params.id);
		if (!product) throw notFound();

		await assertCategoriesExist(categoryIds);
		await assertNameAvailable(name, product._id);

		try {
			product.set({ name, description, quantity, categories: categoryIds });
			await product.save();
			await product.populate("categories", "name");
			return ProductResource.make(product);
		} catch (err) {
			if (err.code === 11000) throw duplicateName();
			throw err;
		}
	},

	async remove(req) {
		const product = await Product.findByIdAndDelete(req.params.id);
		if (!product) throw notFound();
	},
};
