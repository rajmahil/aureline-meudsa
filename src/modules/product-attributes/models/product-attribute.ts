import { model } from "@medusajs/framework/utils";

const ProductAttribute = model.define("product_attribute", {
  id: model.id().primaryKey(),
  values: model.json(), //kv pars {opt_id, img url or hex}
  type: model.text(), //color or image
});

export default ProductAttribute;
