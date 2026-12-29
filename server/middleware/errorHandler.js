const { response } = require("@/helpers");
const { STATUS } = require("@/config/constants");

module.exports = (err, req, res, next) => {
	if (err.type === "entity.parse.failed") return response.failure(res, STATUS.BAD_REQUEST, "Invalid request format");
	if (err.type === "entity.too.large") return response.failure(res, STATUS.PAYLOAD_TOO_LARGE, "Request body is too large");
	if (err.statusCode) return response.failure(res, err.statusCode, err.message);
	return response.failure(res, STATUS.SERVER_ERROR, "Something went wrong", err);
};
