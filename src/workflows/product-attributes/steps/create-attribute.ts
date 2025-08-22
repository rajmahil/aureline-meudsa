import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import ProductAttributeModuleService from "../../../modules/product-attributes/service";
import { PRODUCT_ATTRIBUTE_MODULE } from "../../../modules/product-attributes";

type CreateProductAttributeStepInput = {
  type: string;
  values: { id: string; value: string }[];
};

export const createProductAttributeStep = createStep(
  "create-product-attribute",
  async (data: CreateProductAttributeStepInput, { container }) => {
    if (!data.type || !data.values) {
      return;
    }

    const productAttributeModuleService: ProductAttributeModuleService =
      container.resolve(PRODUCT_ATTRIBUTE_MODULE);

    const custom = await productAttributeModuleService.createProductAttributes(
      data as any
    );

    return new StepResponse(custom, custom);
  },
  async (custom, { container }) => {
    const productAttributeModuleService: ProductAttributeModuleService =
      container.resolve(PRODUCT_ATTRIBUTE_MODULE);

    if (custom) {
      await productAttributeModuleService.deleteProductAttributes(custom.id);
    }
  }
);
