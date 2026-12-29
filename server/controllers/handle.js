const { response } = require("@/helpers");
const { STATUS } = require("@/config/constants");

const fail = (res, err) =>
	err.statusCode
		? response.failure(res, err.statusCode, err.message)
		: response.failure(res, STATUS.SERVER_ERROR, "Something went wrong", err);

const handle = (fn, message, status = STATUS.SUCCESS) => async (req, res) => {
	try {
		return response.success(res, status, message, (await fn(req)) ?? null);
	} catch (err) {
		return fail(res, err);
	}
};

module.exports = { handle };
