const { STATUS } = require("@/config/constants");

module.exports = (message, statusCode = STATUS.BAD_REQUEST) => Object.assign(new Error(message), { statusCode });
