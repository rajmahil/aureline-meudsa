import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
  refetchEntity,
} from "@medusajs/framework";
import { AdditionalData, HttpTypes } from "@medusajs/framework/types";
import {
  remapKeysForProduct,
  remapProductResponse,
} from "@medusajs/medusa/api/admin/products/helpers";
import { updateProductOptionsWorkflow } from "@medusajs/medusa/core-flows";
import {
  createSwatchFromProductOptionWorkflow,
  createSwatchFromProductOptionWorkflowInput,
} from "../../../../../../workflows/product-attributes";

export const POST = async (
  req: AuthenticatedMedusaRequest<
    HttpTypes.AdminUpdateProductOption & AdditionalData
  >,
  res: MedusaResponse<HttpTypes.AdminProductResponse>
) => {
  const productId = req.params.id;
  const optionId = req.params.option_id;
  const { additional_data, ...update } = req.validatedBody;

  await updateProductOptionsWorkflow(req.scope).run({
    input: {
      selector: { id: optionId, product_id: productId },
      update,
      additional_data,
    },
  });

  await createSwatchFromProductOptionWorkflow(req.scope).run({
    input: {
      productOption: {
        id: optionId,
      },
      additional_data,
    } as createSwatchFromProductOptionWorkflowInput,
  });

  const product = await refetchEntity(
    "product",
    productId,
    req.scope,
    remapKeysForProduct(req.queryConfig.fields ?? [])
  );

  res.status(200).json({ product: remapProductResponse(product) });
};
