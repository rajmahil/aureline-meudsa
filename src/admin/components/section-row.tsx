import { Badge, Text, clx } from "@medusajs/ui";

export type SectionRowProps = {
  title: string;
  value?: React.ReactNode | string | null;
  actions?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  isShipping?: boolean;
  isbilling?: boolean;
  address?: boolean;
  className?: string;
};

export const SectionRow = ({
  title,
  value,
  actions,
  size = "md",
  isShipping,
  isbilling,
  address,
  className,
}: SectionRowProps) => {
  const isValueString = typeof value === "string" || !value;

  return (
    <div
      className={clx(
        className,
        `text-ui-fg-subtle grid grid-cols-2 items-center w-full overflow-hidden `,
        {
          "grid-cols-[1fr_1fr_28px]": !!actions,
        },
        {
          "px-4 py-2": size === "sm",
          "px-6 py-4": size === "md",
          "px-8 py-6": size === "lg",
        }
      )}
    >
      <div className="flex flex-col gap-2">
        <Text
          size="small"
          weight="plus"
          leading="compact"
          className="flex items-center gap-3"
        >
          {title}
        </Text>
        <div className="flex items-center gap-2">
          {address && (
            <>
              {isbilling && (
                <Badge size="2xsmall" className="w-fit" color="blue">
                  Default Billing
                </Badge>
              )}
              {isShipping && (
                <Badge size="2xsmall" className="w-fit" color="green">
                  Default Shipping
                </Badge>
              )}
            </>
          )}
        </div>
      </div>
      {isValueString ? (
        <Text
          size="small"
          leading="compact"
          className="whitespace-pre-line text-pretty "
        >
          {value ?? "-"}
        </Text>
      ) : (
        <div className="flex flex-wrap gap-1">{value}</div>
      )}
      {actions && <div>{actions}</div>}
    </div>
  );
};
