import ProductAttributeModuleService from "./service";
import { Module } from "@medusajs/framework/utils";

export const PRODUCT_ATTRIBUTE_MODULE = "product_attribute";

export default Module(PRODUCT_ATTRIBUTE_MODULE, {
  service: ProductAttributeModuleService,
});
