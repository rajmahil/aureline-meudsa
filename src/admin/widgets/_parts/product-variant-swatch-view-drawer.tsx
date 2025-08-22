import { ProductOptionDTO } from "@medusajs/types";
import { Button, clx, Drawer, Text } from "@medusajs/ui";

type ProductOptionDTOWithSwatch = ProductOptionDTO & {
  product_attribute?: {
    type: string;
    values: { id: string; value: string }[];
  };
};

const ProductVariantSwatchViewDrawer = ({
  swatchViewOpen,
  setSwatchViewOpen,
  selectedOption,
}: {
  swatchViewOpen: boolean;
  setSwatchViewOpen: (value: boolean) => void;
  selectedOption: ProductOptionDTOWithSwatch | null;
}) => {
  console.log(selectedOption, "selected option in swatch view drawer");
  if (!selectedOption) {
    return null;
  }
  return (
    <Drawer open={swatchViewOpen} onOpenChange={setSwatchViewOpen}>
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title>
            Option swatches for{" "}
            <span className="lowercase">{selectedOption.title}</span>
          </Drawer.Title>
        </Drawer.Header>
        <Drawer.Body className="p-4 flex-1 overflow-y-auto">
          <div className="w-full border rounded-md overflow-hidden">
            <div className="grid grid-cols-2 border-b bg-ui-bg-subtle">
              <div className="py-2 px-4 border-r">
                <Text className="text-sm text-ui-fg-muted">Value</Text>
              </div>
              <div className="py-2 px-4">
                <Text className="text-sm text-ui-fg-muted">Swatch</Text>
              </div>
            </div>
            {selectedOption.values.map((value, index) => {
              return (
                <div
                  key={value.id}
                  className={clx(
                    selectedOption.values?.length - 1 !== index && "border-b",
                    "grid grid-cols-2"
                  )}
                >
                  <div className="py-2 px-4 border-r h-full flex items-center justify-start ">
                    <Text className="!capitalize">{value.value}</Text>
                  </div>
                  <div className="py-2 px-4">
                    {selectedOption.product_attribute?.type === "color" ? (
                      <div className="flex flex-row gap-2 items-center">
                        <div
                          style={{
                            backgroundColor:
                              selectedOption.product_attribute?.values.find(
                                (v) => v.id === value.id
                              )?.value,
                          }}
                          className="w-8 h-8 rounded-md"
                        ></div>
                        <p className="text-sm">
                          {
                            selectedOption.product_attribute?.values.find(
                              (v) => v.id === value.id
                            )?.value
                          }
                        </p>
                      </div>
                    ) : (
                      <div>
                        <img
                          src={
                            selectedOption.product_attribute?.values.find(
                              (v) => v.id === value.id
                            )?.value
                          }
                          alt="swatch"
                          className="w-12 h-12 rounded-md"
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.Close asChild>
            <Button variant="secondary">Cancel</Button>
          </Drawer.Close>
          <Button>Save</Button>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer>
  );
};

export default ProductVariantSwatchViewDrawer;
