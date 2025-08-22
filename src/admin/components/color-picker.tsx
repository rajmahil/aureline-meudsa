"use client";

import { forwardRef, useMemo, useState } from "react";
import { HexColorPicker } from "react-colorful";
import { clx } from "@medusajs/ui";
import { useForwardedRef } from "./use-forward-ref";
import { Button } from "@medusajs/ui";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Input } from "@medusajs/ui";

interface ColorPickerProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

const ColorPicker = forwardRef<
  HTMLInputElement,
  Omit<any, "value" | "onChange" | "onBlur"> & ColorPickerProps
>(
  (
    { disabled, value, onChange, onBlur, name, className, ...props },
    forwardedRef
  ) => {
    const ref = useForwardedRef(forwardedRef);
    const [open, setOpen] = useState(false);

    const parsedValue = useMemo(() => {
      return value || "#FFFFFF";
    }, [value]);

    return (
      <Popover onOpenChange={setOpen} open={open}>
        <PopoverTrigger asChild disabled={disabled} onBlur={onBlur}>
          <Button
            {...props}
            className={clx(
              "block !p-0 overflow-hidden !rounded-none",
              className
            )}
            name={name}
            variant="transparent"
          >
            <div
              onClick={() => {
                setOpen(true);
              }}
              className="w-10 h-10 border border-ui-border-strong rounded-md "
              style={{
                backgroundColor: parsedValue,
              }}
            />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full flex flex-col gap-2">
          <HexColorPicker color={parsedValue} onChange={onChange} />
          <Input
            maxLength={7}
            onChange={(e) => {
              onChange(e?.currentTarget?.value);
            }}
            ref={ref}
            value={parsedValue}
          />
        </PopoverContent>
      </Popover>
    );
  }
);
ColorPicker.displayName = "ColorPicker";

export { ColorPicker };
