const { PAGINATION } = require("@/config/constants");

module.exports = (query = {}) => {
	const page = Number(query.page) >= 1 ? Math.floor(Number(query.page)) : PAGINATION.DEFAULT_PAGE;
	const requested = Number(query.per_page) >= 1 ? Math.floor(Number(query.per_page)) : PAGINATION.DEFAULT_LIMIT;
	const perPage = Math.min(requested, PAGINATION.MAX_LIMIT);

	return { page, perPage, skip: (page - 1) * perPage };
};
