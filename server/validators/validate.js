const { validationResult } = require("express-validator");
const { response } = require("@/helpers");
const { STATUS } = require("@/config/constants");

module.exports = (req, res, next) => {
	const errors = validationResult(req);

	if (!errors.isEmpty()) {
		const messages = errors.array().map((error) => error.msg);
		return response.failure(res, STATUS.VALIDATION, messages[0], messages);
	}

	next();
};
