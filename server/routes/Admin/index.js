const express = require("express");
const router = express.Router();

router.use("/products", require("@/routes/Admin/products"));
router.use("/categories", require("@/routes/Admin/categories"));

module.exports = router;
