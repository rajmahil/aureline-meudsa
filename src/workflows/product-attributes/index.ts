import {
  createWorkflow,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { InferTypeOf, ProductOptionDTO } from "@medusajs/framework/types";
import {
  createRemoteLinkStep,
  dismissRemoteLinkStep,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows";
import { Modules } from "@medusajs/framework/utils";
import { PRODUCT_ATTRIBUTE_MODULE } from "../../modules/product-attributes";
import { createProductAttributeStep } from "./steps/create-attribute";
import { deleteProductAttributeStep } from "./steps/delete-attribute";
import { updateProductAttributeStep } from "./steps/update-attribute";
import ProductAttribute from "../../modules/product-attributes/models/product-attribute";

export type createSwatchFromProductOptionWorkflowInput = {
  productOption: ProductOptionDTO;
  additional_data?: {
    values: { id: string; value: string }[] | [];
    type: string;
  };
};

type ProductOptionDTOWithSwatch = ProductOptionDTO & {
  product_attribute?: InferTypeOf<typeof ProductAttribute>;
};

export const createSwatchFromProductOptionWorkflow = createWorkflow(
  "update-swatch-from-product-option",
  (input: createSwatchFromProductOptionWorkflowInput) => {
    //@ts-expect error
    const { data: optionWithSwatch } = useQueryGraphStep({
      entity: "product_option",
      fields: ["id", "title", "product_id", "product_attribute.*"],
      filters: {
        id: input.productOption.id,
      },
    }) as { data: ProductOptionDTOWithSwatch[] };

    const created = when(
      "create-swatch-product-link",
      {
        input,
        optionWithSwatch,
      },
      (data) =>
        !data.optionWithSwatch[0]?.product_attribute &&
        (data.input.additional_data?.values?.length ?? 0) > 0 &&
        data.input.additional_data?.type !== undefined
    ).then(() => {
      const custom = createProductAttributeStep({
        values: input.additional_data?.values as {
          id: string;
          value: string;
        }[],
        type: input.additional_data?.type as string,
      });

      createRemoteLinkStep([
        {
          [Modules.PRODUCT]: {
            product_option_id: optionWithSwatch[0].id,
          },
          [PRODUCT_ATTRIBUTE_MODULE]: {
            product_attribute_id: custom.id,
          },
        },
      ]);

      return custom;
    });

    const deleted = when(
      "delete-swatch-product-link",
      {
        input,
        optionWithSwatch,
      },
      (data) =>
        Boolean(data.optionWithSwatch[0]?.product_attribute?.id) &&
        (!data.input.additional_data?.values?.length ||
          data.input.additional_data?.type === "")
    ).then(() => {
      deleteProductAttributeStep({
        productAttribute: optionWithSwatch[0]?.product_attribute as InferTypeOf<
          typeof ProductAttribute
        >,
      });

      dismissRemoteLinkStep({
        [Modules.PRODUCT]: {
          product_option_id: optionWithSwatch[0].id,
        },
        [PRODUCT_ATTRIBUTE_MODULE]: {
          product_attribute_id: optionWithSwatch[0]?.product_attribute?.id,
        },
      });

      return optionWithSwatch[0]?.product_attribute?.id;
    });

    const updated = when(
      {
        input,
        optionWithSwatch,
      },
      (data) =>
        Boolean(data.optionWithSwatch[0]?.product_attribute?.id) &&
        (data.input.additional_data?.values?.length ?? 0) > 0 &&
        data.input.additional_data?.type !== ""
    ).then(() => {
      return updateProductAttributeStep({
        id: optionWithSwatch[0]?.product_attribute?.id as string,
        type: input.additional_data?.type as string,
        values: input.additional_data?.values as {
          id: string;
          value: string;
        }[],
      });
    });

    return new WorkflowResponse({
      updated,
      deleted,
      created,
    });
  }
);
