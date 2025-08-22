import React, { useEffect, useState } from "react";
import {
  Badge,
  Button,
  clx,
  FocusModal,
  Heading,
  Label,
  ProgressTabs,
  Select,
  toast,
  usePrompt,
  Text,
} from "@medusajs/ui";
import * as zod from "zod";
import { useForm } from "react-hook-form";
import { FormProvider, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ProductOptionDTO } from "@medusajs/types";
import { ColorPicker } from "../../components/color-picker";
import { ArrowUpTray, ExclamationCircle, Loader } from "@medusajs/icons";
import { sdk } from "../../../lib/sdk";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash } from "lucide-react";

type ProductOptionDTOWithSwatch = ProductOptionDTO & {
  swatch?: {
    type: string;
    values: { id: string; value: string }[];
  };
};

const schema = zod.object({
  option_title: zod.string().min(1, { message: "Option is required." }),
  swatch_type: zod
    .string({ required_error: "Swatch type is required." })
    .min(1, { message: "Swatch type is required." }),
});

const handleImageUpload = async (
  event: React.ChangeEvent<HTMLInputElement>
) => {
  const file = event.target.files?.[0];
  if (!file) return;

  const newFileName = `new-file-name-${Date.now()}${file.name.substring(
    file.name.lastIndexOf(".")
  )}`;
  const renamedFile = new File([file], newFileName, { type: file.type });

  const reader = new FileReader();
  reader.onload = (e) => {};
  reader.readAsDataURL(renamedFile);

  const formData = new FormData();
  formData.append("files", renamedFile);

  try {
    const response = await fetch(`/admin/uploads`, {
      method: "POST",
      headers: {
        credentials: "include",
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Upload failed");
    }

    const { files } = await response.json();
    const uploadedFile = files[0];

    return uploadedFile;
  } catch (err) {
    console.error(err);
    return err;
  }
};

const handleProductOptionSwatchUpdate = async (
  productId: string,
  optionId: string,
  type: string,
  values: { id: string; value: string }[]
) => {
  const updateProductOptionReq: Response = await sdk.client.fetch(
    `/admin/products/${productId}/options/${optionId}?fields=product_attribute.*`,
    {
      method: "POST",
      body: {
        additional_data: {
          type,
          values,
        },
      },
    }
  );

  if (!(updateProductOptionReq as Response).ok) {
    return {
      success: false,
      error: "Failed to update product option",
    };
  }

  return {
    success: true,
    data: updateProductOptionReq,
  };
};

const ProductVariantSwatchDrawer = ({
  open,
  setOpen,
  data,
  productId,
  selectedOption,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  data: ProductOptionDTOWithSwatch[];
  productId: string;
  selectedOption?: ProductOptionDTOWithSwatch | null | "";
}) => {
  const dialog = usePrompt();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<string>("details");
  const [loading, setLoading] = useState<boolean>(false);
  const [optionValues, setOptionValues] = useState<ProductOptionDTO>();
  const [swatchValues, setSwatchValues] = useState<
    { id: string; value: string | null }[]
  >([]);
  const [swatchErorr, setSwatchError] = useState<string | null>(null);

  const form = useForm<zod.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      option_title: "",
      swatch_type: "",
    },
  });

  const swatchMutate = useMutation({
    mutationFn: (data: {
      productId: string;
      optionId: string;
      type: string;
      values: { id: string; value: string }[];
    }) => {
      return handleProductOptionSwatchUpdate(
        data.productId,
        data.optionId,
        data.type,
        data.values
      );
    },

    onSuccess: (data, variables, context) => {
      const keysToInvalidate = ["product_options"];

      keysToInvalidate.forEach((key) => {
        queryClient.invalidateQueries({ queryKey: [key] });
      });

      toast.success("Swatch added successfully!");
      setLoading(false);
      handleDiagloClose(true);
    },
    onError: (error) => {
      toast.error("Failed to add swatch");
      setLoading(false);
    },
  });

  const handleSubmit = form.handleSubmit(({ option_title, swatch_type }) => {
    setLoading(true);
    const missingSwatchValues = swatchValues
      .filter((swatch) => !swatch.value)
      .map((swatch) => {
        return {
          ...optionValues?.values.find((value) => value.id === swatch.id),
        };
      });
    if (missingSwatchValues?.length > 0) {
      setSwatchError(
        `Please add swatches for ${missingSwatchValues
          .map((value) => value.value)
          .join(", ")
          .replace(/, ([^,]*)$/, ", and $1")}`
      );
      setLoading(false);
    } else {
      setSwatchError(null);
      swatchMutate.mutateAsync({
        productId: productId,
        optionId: option_title,
        type: swatch_type,
        values: swatchValues as { id: string; value: string }[],
      });
    }
  });

  const handleStepChange = async (value: string) => {
    const isValid = await form.trigger(["option_title", "swatch_type"]);
    const optionTitleValue = form.getValues("option_title");

    if (isValid) {
      setStep(value);

      if (data) {
        setOptionValues(
          data.find(
            (option) => option.id === optionTitleValue
          ) as ProductOptionDTO
        );
        const idsAndValues =
          data
            .find((option) => option.id === optionTitleValue)
            ?.values?.map((value, valueIndex) => {
              return {
                id: value.id,
                value: swatchValues[valueIndex]?.value,
              };
            }) || [];
        setSwatchValues(idsAndValues as { id: string; value: string }[]);
      }
    }
  };

  const exitConfirmFunction = async () => {
    const confirmed = await dialog({
      title: "Are you sure you want to leave this form?",
      description:
        "You have unsaved changes that will be lost if you exit this form.",
    });

    return confirmed;
  };

  const handleDiagloClose = async (noPrompt = false) => {
    if (!noPrompt) {
      const userHasConfimed = await exitConfirmFunction();
      if (userHasConfimed) {
        form.reset();
        form.clearErrors();
        setStep("details");
        setSwatchValues([]);
        setSwatchError(null);
        setOpen && setOpen(false);
      }
    } else {
      form.reset();
      form.clearErrors();
      setStep("details");
      setSwatchValues([]);
      setSwatchError(null);
      setOpen && setOpen(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: any) => {
      if (event.key === "Escape" && open) {
        handleDiagloClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (selectedOption) {
      form.setValue("option_title", selectedOption.id);
      form.setValue("swatch_type", selectedOption.swatch?.type as string);

      setOptionValues(selectedOption);
      setSwatchValues(
        selectedOption.swatch?.values as { id: string; value: string }[]
      );
    }
  }, [selectedOption]);

  console.log(swatchValues);

  return (
    <FocusModal
      open={open}
      onOpenChange={() => {
        handleDiagloClose();
      }}
    >
      <ProgressTabs defaultValue="details" value={step}>
        <FocusModal.Content className="">
          <FormProvider {...form}>
            <form
              onSubmit={handleSubmit}
              className="flex h-full flex-col overflow-hidden"
            >
              <FocusModal.Header className=" !justify-start">
                <div className="-my-2 w-full max-w-[600px] border-l">
                  <ProgressTabs.List>
                    <ProgressTabs.Trigger
                      value="details"
                      disabled={loading}
                      onClick={() => handleStepChange("details")}
                    >
                      Details
                    </ProgressTabs.Trigger>
                    <ProgressTabs.Trigger
                      value="values"
                      disabled={loading}
                      onClick={() => handleStepChange("values")}
                    >
                      Values
                    </ProgressTabs.Trigger>
                  </ProgressTabs.List>
                </div>
              </FocusModal.Header>
              <FocusModal.Body className="flex-1 size-full overflow-y-auto">
                <div className="flex flex-1 flex-col items-center ">
                  <div className="flex w-full max-w-[720px] flex-col gap-y-8 px-8 py-16">
                    <ProgressTabs.Content value="details">
                      <div className="flex flex-col gap-y-8 gap-4 ">
                        {selectedOption ? (
                          <Heading level="h1">
                            Edit option swatches for{" "}
                            <span className="lowercase">
                              {selectedOption.title}
                            </span>
                          </Heading>
                        ) : (
                          <Heading level="h1">
                            Select option & swatch type
                          </Heading>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2  gap-4">
                          <Controller
                            control={form.control}
                            name="option_title"
                            render={({ field }) => {
                              return (
                                <div className="flex flex-col space-y-2">
                                  <div className="flex flex-col items-start gap-1 gap-x-1">
                                    <Label size="small" weight="plus">
                                      Select option
                                    </Label>
                                    <Text className="text-xs text-ui-fg-subtle">
                                      Choose the product attribute (e.g., color,
                                      size) that you want to assign a swatch to.
                                    </Text>
                                  </div>
                                  <Select
                                    onValueChange={(e) => {
                                      field.onChange(e);
                                      form.clearErrors("option_title");
                                    }}
                                    disabled={
                                      loading || Boolean(selectedOption)
                                    }
                                    value={field.value}
                                  >
                                    <Select.Trigger
                                      className={clx(
                                        form.formState.errors["option_title"] &&
                                          "border border-ui-border-error"
                                      )}
                                    >
                                      <Select.Value placeholder="" />
                                    </Select.Trigger>
                                    <Select.Content>
                                      {data &&
                                        data
                                          .filter(
                                            (opt) =>
                                              selectedOption || !opt.swatch
                                          )
                                          .map((opt, index) => (
                                            <Select.Item
                                              key={opt.id}
                                              value={opt.id}
                                              className="capitalize"
                                            >
                                              {opt.title}
                                            </Select.Item>
                                          ))}
                                    </Select.Content>
                                  </Select>

                                  <p className="text-xs text-ui-fg-error">
                                    {
                                      form.formState.errors["option_title"]
                                        ?.message
                                    }
                                  </p>
                                </div>
                              );
                            }}
                          />
                          <Controller
                            control={form.control}
                            name="swatch_type"
                            render={({ field }) => {
                              return (
                                <div className="flex flex-col space-y-2">
                                  <div className="flex flex-col items-start gap-1 gap-x-1">
                                    <Label size="small" weight="plus">
                                      Select swatch type
                                    </Label>
                                    <Text className="text-xs text-ui-fg-subtle">
                                      Decide whether the swatch should appear as
                                      a color chip or an image.
                                    </Text>
                                  </div>
                                  <Select
                                    disabled={loading}
                                    onValueChange={(e) => {
                                      field.onChange(e);
                                      setSwatchValues([]);
                                      form.clearErrors("swatch_type");
                                    }}
                                    value={field.value}
                                  >
                                    <Select.Trigger
                                      className={clx(
                                        form.formState.errors["swatch_type"] &&
                                          "border border-ui-border-error"
                                      )}
                                    >
                                      <Select.Value placeholder="" />
                                    </Select.Trigger>
                                    <Select.Content>
                                      <Select.Item
                                        value="color"
                                        className="capitalize"
                                      >
                                        Color
                                      </Select.Item>
                                      <Select.Item
                                        value="image"
                                        className="capitalize"
                                      >
                                        Image
                                      </Select.Item>
                                    </Select.Content>
                                  </Select>
                                  <p className="text-xs text-ui-fg-error">
                                    {
                                      form.formState.errors["swatch_type"]
                                        ?.message
                                    }
                                  </p>
                                </div>
                              );
                            }}
                          />
                        </div>
                      </div>
                    </ProgressTabs.Content>
                    <ProgressTabs.Content value="values">
                      <div className="flex flex-col gap-y-8 gap-4 ">
                        <Heading level="h1">Match swatches to values</Heading>
                        {swatchErorr && (
                          <div className="flex flex-row gap-2 items-center">
                            <div className="w-5">
                              <ExclamationCircle className="text-ui-fg-error" />
                            </div>
                            <p className="text-sm text-ui-fg-error">
                              {swatchErorr}
                            </p>
                          </div>
                        )}
                        <div className="w-full border rounded-md overflow-hidden">
                          <div className="border-b grid grid-cols-3 md:grid-cols-2 items-center justify-start bg-ui-bg-subtle">
                            <div className="px-2 md:px-5 py-2  md:py-3 border-r">
                              <h3 className="capitalize font-medium text-sm text-ui-fg-muted">
                                {optionValues?.title} Values
                              </h3>
                            </div>
                            <div className="px-2 md:px-5 py-2  md:py-3 md:col-span-1 col-span-2">
                              <p className="capitalize font-medium text-sm text-ui-fg-muted">
                                Swatch
                              </p>
                            </div>
                          </div>
                          {swatchValues?.length > 0 &&
                            optionValues?.values.map((value, valueIndex) => (
                              <div
                                className={clx(
                                  valueIndex !==
                                    optionValues?.values.length - 1 &&
                                    "border-b",
                                  " grid grid-cols-3 md:grid-cols-2 items-center justify-start"
                                )}
                                key={`option-value-${valueIndex}`}
                              >
                                <div className="px-2 md:px-5 py-2  md:py-3 border-r h-full flex items-center justify-start">
                                  <p className="capitalize text-sm">
                                    {value.value}
                                  </p>
                                </div>
                                <div className="py-3 px-5 flex flex-row items-center gap-3 md:col-span-1 col-span-2">
                                  {form.getValues("swatch_type") === "color" ? (
                                    <ColorPicker
                                      value={swatchValues[valueIndex].value}
                                      onChange={(value: string) => {
                                        const newSwatchValues = [
                                          ...swatchValues,
                                        ];

                                        newSwatchValues[valueIndex].value =
                                          value;
                                        setSwatchValues(newSwatchValues);
                                      }}
                                    />
                                  ) : (
                                    <div className="relative">
                                      <input
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.gif"
                                        disabled={loading}
                                        onChange={(e) => {
                                          handleImageUpload(e).then((res) => {
                                            if (res && res.url) {
                                              const newSwatchValues = [
                                                ...swatchValues,
                                              ];

                                              newSwatchValues[
                                                valueIndex
                                              ].value = res.url;

                                              console.log(newSwatchValues);
                                              setSwatchValues(newSwatchValues);
                                            }
                                          });
                                        }}
                                        className="hidden"
                                        id={`image-upload-${valueIndex}`}
                                      />
                                      {swatchValues[valueIndex].value ? (
                                        <div
                                          key={swatchValues[valueIndex].value}
                                          className=" w-24 h-24 border rounded-md overflow-hidden relative"
                                        >
                                          <img
                                            key={swatchValues[valueIndex].value}
                                            src={swatchValues[valueIndex].value}
                                            className="object-cover w-full h-full"
                                          />
                                        </div>
                                      ) : (
                                        <label
                                          htmlFor={`image-upload-${valueIndex}`}
                                          className="flex items-center justify-center w-24 h-24   border-2 border-dashed hover:bg-ui-bg-component rounded-md cursor-pointer"
                                        >
                                          <ArrowUpTray className="text-ui-fg-disabled" />
                                        </label>
                                      )}
                                    </div>
                                  )}

                                  {form.getValues("swatch_type") === "color" ? (
                                    <Badge size="xsmall">
                                      {swatchValues[valueIndex]?.value ||
                                        "No color selected"}
                                    </Badge>
                                  ) : swatchValues[valueIndex]?.value ? (
                                    <Badge
                                      size="xsmall"
                                      className="flex flex-row gap-2"
                                    >
                                      <p> Swatch added!</p>
                                      <button
                                        className=""
                                        type="button"
                                        onClick={() => {
                                          const newSwatchValues = [
                                            ...swatchValues,
                                          ];
                                          newSwatchValues[valueIndex] = {
                                            ...newSwatchValues[valueIndex],
                                            value: null,
                                          };
                                          setSwatchValues(newSwatchValues);
                                        }}
                                      >
                                        <Trash className="h-3.5 w-3.5" />
                                      </button>
                                    </Badge>
                                  ) : (
                                    <Badge size="xsmall">No image added</Badge>
                                  )}
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    </ProgressTabs.Content>
                  </div>
                </div>
              </FocusModal.Body>
              <FocusModal.Footer>
                <Button
                  variant="secondary"
                  disabled={loading}
                  type="button"
                  onClick={() => handleDiagloClose()}
                >
                  Cancel
                </Button>
                {step === "details" && (
                  <Button
                    type="button"
                    disabled={loading}
                    onClick={() => handleStepChange("values")}
                  >
                    Continue
                  </Button>
                )}
                {step === "values" && (
                  <Button disabled={loading} type="submit">
                    {loading ? <Loader className="animate-spin" /> : "Save"}
                  </Button>
                )}
              </FocusModal.Footer>
            </form>
          </FormProvider>
        </FocusModal.Content>
      </ProgressTabs>
    </FocusModal>
  );
};

export default ProductVariantSwatchDrawer;
