import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { PRODUCT_ATTRIBUTE_MODULE } from "../../../modules/product-attributes";
import ProductAttributeModuleService from "../../../modules/product-attributes/service";

type UpdateProductAttributeStepInput = {
  id: string;
  type: string;
  values: { id: string; value: string }[];
};

export const updateProductAttributeStep = createStep(
  "update-product-attribute",
  async (
    { id, type, values }: UpdateProductAttributeStepInput,
    { container }
  ) => {
    const productAttributeModuleService: ProductAttributeModuleService =
      container.resolve(PRODUCT_ATTRIBUTE_MODULE);

    const prevData =
      await productAttributeModuleService.retrieveProductAttribute(id);

    const custom = await productAttributeModuleService.updateProductAttributes({
      id,
      type,
      values,
    } as any);

    return new StepResponse(custom, prevData);
  },
  async (prevData, { container }) => {
    const productAttributeModuleService: ProductAttributeModuleService =
      container.resolve(PRODUCT_ATTRIBUTE_MODULE);

    await productAttributeModuleService.updateProductAttributes(
      prevData as any
    );
  }
);
