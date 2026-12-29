const router = require("express").Router();
const { Admin } = require("@/controllers");

router.get("/", Admin.CategoryController.list);

module.exports = router;
