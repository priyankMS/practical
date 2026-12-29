const { response } = require("@/helpers");
const { STATUS } = require("@/config/constants");

module.exports = (req, res) => response.failure(res, STATUS.NOT_FOUND, "Service not available");
