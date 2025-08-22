import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { InferTypeOf } from "@medusajs/framework/types";
import ProductAttributeModuleService from "../../../modules/product-attributes/service";
import { PRODUCT_ATTRIBUTE_MODULE } from "../../../modules/product-attributes";
import ProductAttribute from "../../../modules/product-attributes/models/product-attribute";

type DeleteProductAttributeStepInput = {
  productAttribute: InferTypeOf<typeof ProductAttribute>;
};

export const deleteProductAttributeStep = createStep(
  "delete-product-attribute",
  async (
    { productAttribute }: DeleteProductAttributeStepInput,
    { container }
  ) => {
    const productAttributeModuleService: ProductAttributeModuleService =
      container.resolve(PRODUCT_ATTRIBUTE_MODULE);

    await productAttributeModuleService.deleteProductAttributes(
      productAttribute.id
    );

    return new StepResponse(productAttribute, productAttribute);
  },
  async (custom, { container }) => {
    const productAttributeModuleService: ProductAttributeModuleService =
      container.resolve(PRODUCT_ATTRIBUTE_MODULE);

    await productAttributeModuleService.createProductAttributes(custom as any);
  }
);
