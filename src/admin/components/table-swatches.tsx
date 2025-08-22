import { useEffect, useMemo, useState } from "react";
import { toast, Table as UiTable, usePrompt } from "@medusajs/ui";
import { ActionMenu } from "./action-menu";
import { Pencil, Trash } from "@medusajs/icons";
import ProductVariantSwatchViewDrawer from "../widgets/_parts/product-variant-swatch-view-drawer";
import { ProductOptionDTO } from "@medusajs/types";
import { sdk } from "../../lib/sdk";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type ProductOptionDTOWithSwatch = ProductOptionDTO & {
  swatch?: {
    type: string;
    values: { id: string; value: string }[];
  };
};

export type TableProps = {
  columns: {
    key: string;
    label?: string;
    render?: (value: unknown) => React.ReactNode;
  }[];
  data: Record<string, unknown>[];
  pageSize: number;
  count: number;
  currentPage: number;
  setCurrentPage: (value: number) => void;
  productOptions: ProductOptionDTOWithSwatch[];
  setOpenEdit: (value: boolean) => void;
  selectedProductOption: string | null;
  setSelectedProductOption: (value: string | null) => void;
  productId: string;
};

const handleProductOptionSwatchDelete = async (
  productId: string,
  optionId: string
) => {
  const deleteProductOptionReq: Response = await sdk.client.fetch(
    `/admin/products/${productId}/options/${optionId}`,
    {
      method: "POST",
      body: {
        additional_data: {
          type: "",
          values: [],
        },
      },
    }
  );

  if (!(deleteProductOptionReq as Response).ok) {
    return {
      success: false,
      error: "Failed to update product option",
    };
  }

  return {
    success: true,
    data: deleteProductOptionReq,
  };
};

export const Table = ({
  columns,
  data,
  pageSize,
  count,
  currentPage,
  setCurrentPage,
  productOptions,
  setOpenEdit,
  selectedProductOption,
  setSelectedProductOption,
  productId,
}: TableProps) => {
  const queryClient = useQueryClient();
  const dialog = usePrompt();

  const [swatchViewOpen, setSwatchViewOpen] = useState<boolean>(false);
  const [selectedView, setSelectedView] = useState<string | null>(null);

  const pageCount = useMemo(() => {
    return Math.ceil(count / pageSize);
  }, [data, pageSize]);

  const canNextPage = useMemo(() => {
    return currentPage < pageCount - 1;
  }, [currentPage, pageCount]);
  const canPreviousPage = useMemo(() => {
    return currentPage - 1 >= 0;
  }, [currentPage]);

  const nextPage = () => {
    if (canNextPage) {
      setCurrentPage(currentPage + 1);
    }
  };

  const previousPage = () => {
    if (canPreviousPage) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleSwatchDelete = async (itemId: string) => {
    const confirmed = await dialog({
      title: "Are you sure?",
      description:
        "The swatch will be deleted permanently. This action cannot be undone.",
    });

    if (confirmed) {
      swatchDeleteMutate.mutateAsync({
        productId: productId as string,
        optionId: itemId as string,
      });
    }
  };

  const swatchDeleteMutate = useMutation({
    mutationFn: (data: { productId: string; optionId: string }) => {
      return handleProductOptionSwatchDelete(data.productId, data.optionId);
    },

    onSuccess: (data, variables, context) => {
      const keysToInvalidate = ["product_options"];

      keysToInvalidate.forEach((key) => {
        queryClient.invalidateQueries({ queryKey: [key] });
      });

      toast.success("Swatch deleted successfully!");
      // setLoading(false);
      // handleDiagloClose(true);
    },
    onError: (error) => {
      toast.error("Failed to add swatch");
      // setLoading(false);
    },
  });

  useEffect(() => {
    if (!swatchViewOpen) {
      setSelectedProductOption(null);
    }
  }, [swatchViewOpen]);

  return (
    <>
      <ProductVariantSwatchViewDrawer
        swatchViewOpen={swatchViewOpen}
        setSwatchViewOpen={setSwatchViewOpen}
        selectedOption={
          productOptions.find(
            (option) => option.id === selectedView
          ) as ProductOptionDTOWithSwatch | null
        }
      />
      <div className="flex h-full flex-col overflow-hidden !border-t-0">
        <UiTable>
          <UiTable.Header>
            <UiTable.Row>
              {columns.map((column, index) => (
                <UiTable.HeaderCell key={index}>
                  {column.label || column.key}
                </UiTable.HeaderCell>
              ))}
              <UiTable.HeaderCell key="actions"></UiTable.HeaderCell>
            </UiTable.Row>
          </UiTable.Header>
          <UiTable.Body>
            {data.map((item, index) => {
              const rowIndex = "id" in item ? (item.id as string) : index;
              return (
                <UiTable.Row
                  key={rowIndex}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSwatchViewOpen(true);
                    setSelectedView(item.id as string);
                  }}
                >
                  {columns.map((column, index) => (
                    <UiTable.Cell key={`${rowIndex}-${index}`}>
                      <>
                        {column.render && column.render(item[column.key])}
                        {!column.render && <>{item[column.key] as string}</>}
                      </>
                    </UiTable.Cell>
                  ))}
                  <UiTable.Cell
                    key={`${rowIndex}-actions`}
                    className=" flex items-center justify-end"
                  >
                    <ActionMenu
                      groups={[
                        {
                          actions: [
                            {
                              icon: <Pencil />,
                              label: "Edit",
                              onClick: () => {
                                setOpenEdit(true);
                                setSelectedProductOption(item.id as string);
                              },
                            },
                          ],
                        },
                        {
                          actions: [
                            {
                              icon: <Trash />,
                              label: "Delete",
                              onClick: () => {
                                handleSwatchDelete(item.id as string);
                              },
                            },
                          ],
                        },
                      ]}
                    />
                  </UiTable.Cell>
                </UiTable.Row>
              );
            })}
          </UiTable.Body>
        </UiTable>
        <UiTable.Pagination
          count={count}
          pageSize={pageSize}
          pageIndex={currentPage}
          pageCount={pageCount}
          canPreviousPage={canPreviousPage}
          canNextPage={canNextPage}
          previousPage={previousPage}
          nextPage={nextPage}
        />
      </div>
    </>
  );
};
