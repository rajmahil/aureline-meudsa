import { defineWidgetConfig } from "@medusajs/admin-sdk";
import { ExclamationCircle, Plus } from "@medusajs/icons";
import { Text, Container, Heading, Badge } from "@medusajs/ui";
import { Table } from "../components/table-swatches.tsx";
import { useEffect, useState } from "react";
import { ActionMenu } from "../components/action-menu.tsx";
import ProductVariantSwatchDrawer from "./_parts/product-variant-swatch-drawer.tsx";
import { AdminProduct, ProductOptionDTO } from "@medusajs/types";
import { sdk } from "../../lib/sdk";
import { useQueries } from "@tanstack/react-query";

type ProductOptionDTOWithSwatch = ProductOptionDTO & {
  product_attribute?: {
    type: string;
    values: { id: string; value: string }[];
  };
};

const useProductOptionSwatches = (product: AdminProduct) => {
  const fetchProductOptionSwatches = async (): Promise<any> => {
    return await sdk.admin.product.listOptions(product.id, {
      fields: "id,title,values.*,product_attribute.*",
    });
  };

  const results = useQueries({
    queries: [
      {
        queryKey: ["product_options", product.id],
        queryFn: () => fetchProductOptionSwatches(),
      },
    ],
  });

  const [product_options] = results;

  return {
    productOptions: product_options.data
      ?.product_options as ProductOptionDTOWithSwatch[],
    isLoading: results.some((result) => result.isLoading),
    isError: results.some((result) => result.isError),
    error: results.find((result) => result.error)?.error,
  };
};

const ProductVariantSwatches = ({ data }: { data: AdminProduct }) => {
  const [open, setOpen] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [selectedOption, setSelectedOption] =
    useState<ProductOptionDTOWithSwatch | null>(null);
  const [selectedProductOption, setSelectedProductOption] = useState<
    string | null
  >(null);

  const { productOptions, isLoading, isError, error } =
    useProductOptionSwatches(data);

  console.log(productOptions, "product options");

  useEffect(() => {
    if (open && selectedProductOption) {
      const selected = productOptions.find(
        (option) => option.id === selectedProductOption
      ) as ProductOptionDTOWithSwatch | null;
      setSelectedOption(selected);
    } else {
      setSelectedOption(null);
      setSelectedProductOption(null);
    }

    return () => {
      setSelectedOption(null);
    };
  }, [open, selectedProductOption]);

  if (isLoading) {
    return;
  }

  return (
    <Container className="p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Product Variant Attributes</Heading>
        <ActionMenu
          groups={[
            {
              actions: [
                {
                  icon: <Plus />,
                  label: "Create",
                  onClick: () => {
                    setOpen(true);
                  },
                },
              ],
            },
          ]}
        />
      </div>
      <ProductVariantSwatchDrawer
        open={open}
        setOpen={setOpen}
        data={productOptions}
        productId={data.id}
        selectedOption={selectedOption}
      />
      {productOptions &&
      productOptions?.filter((option) => option?.product_attribute)?.length >
        0 ? (
        <Table
          productId={data.id}
          selectedProductOption={selectedProductOption}
          setSelectedProductOption={setSelectedProductOption}
          setOpenEdit={setOpen}
          columns={[
            {
              key: "title",
              label: "Option Title",
            },
            {
              key: "swatch_type",
              label: "Swatch Type",
              render: (value: unknown) => {
                console.log(value, "this value");
                return (
                  <Badge size="2xsmall" className="capitalize">
                    {value as string}
                  </Badge>
                );
              },
            },
            {
              key: "values",
              label: "# of attributes",
              render: (value: unknown) => {
                const values = value as any[];

                console.log(values);

                return <p>{values?.length || 0}</p>;
              },
            },
          ]}
          data={productOptions
            ?.filter((option) => option?.product_attribute)
            ?.map((option) => {
              return {
                id: option.id,
                title: option.title,
                swatch_type: option.product_attribute?.type,
                values: option.product_attribute?.values,
              };
            })}
          productOptions={productOptions}
          pageSize={10}
          count={
            productOptions?.filter((option) => option?.product_attribute)
              ?.length
          }
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      ) : (
        <div className="flex h-[250px] w-full flex-col items-center justify-center gap-y-4">
          <div className="flex flex-col items-center gap-y-3">
            <ExclamationCircle className="text-ui-fg-subtle" />

            <div className="flex flex-col items-center justify-center">
              <Text className="font-medium font-sans txt-compact-small">
                No records
              </Text>
              <Text className=" txt-small text-ui-fg-muted">
                There are no attributes for this product.
              </Text>
            </div>
          </div>
        </div>
      )}
    </Container>
  );
};

export const config = defineWidgetConfig({
  zone: "product.details.after",
});
export default ProductVariantSwatches;
