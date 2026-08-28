import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function PixelPanel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "border-4 border-outline bg-panel/90 p-3 shadow-[6px_6px_0_0_var(--color-outline)] backdrop-blur-[1px]",
        className,
      )}
      {...props}
    />
  );
}

export function PanelTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("mb-2 text-[10px] uppercase text-gold text-pixel-shadow sm:text-xs", className)} {...props} />;
}
