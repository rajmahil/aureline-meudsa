import { defineLink } from "@medusajs/framework/utils";
import ProductAttributes from "../modules/product-attributes";
import ProductModule from "@medusajs/medusa/product";

export default defineLink(
  ProductModule.linkable.productOption,
  ProductAttributes.linkable.productAttribute
);
