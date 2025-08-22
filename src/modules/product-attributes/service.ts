import { MedusaService } from "@medusajs/framework/utils";
import ProductAttribute from "./models/product-attribute";

class ProductAttributeModuleService extends MedusaService({
  ProductAttribute,
}) {}

export default ProductAttributeModuleService;
