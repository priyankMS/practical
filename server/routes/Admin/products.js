const router = require("express").Router();
const { Admin } = require("@/controllers");
const { AdminValidation, validate } = require("@/validators");

router.get("/", AdminValidation.product.list, validate, Admin.ProductController.list);
router.get("/:id", AdminValidation.product.show, validate, Admin.ProductController.show);
router.post("/", AdminValidation.product.create, validate, Admin.ProductController.create);
router.put("/:id", AdminValidation.product.update, validate, Admin.ProductController.update);
router.delete("/:id", AdminValidation.product.remove, validate, Admin.ProductController.remove);

module.exports = router;
