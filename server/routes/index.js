const express = require("express");
const router = express.Router();

router.use("/admin", require("@/routes/Admin"));

module.exports = router;
