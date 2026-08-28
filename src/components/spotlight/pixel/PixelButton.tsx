import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const pixelButton = cva(
  "relative inline-flex select-none items-center justify-center gap-2 border-4 border-outline uppercase transition-transform duration-75 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground shadow-[5px_5px_0_0_var(--color-outline)] hover:-translate-y-0.5",
        gold: "bg-gold text-accent-foreground shadow-[5px_5px_0_0_var(--color-outline)] hover:-translate-y-0.5",
        violet: "bg-violet text-foreground shadow-[5px_5px_0_0_var(--color-outline)] hover:-translate-y-0.5",
        ghost: "bg-panel text-foreground shadow-[4px_4px_0_0_var(--color-outline)] hover:-translate-y-0.5",
      },
      size: {
        sm: "px-3 py-2 text-[10px]",
        md: "px-4 py-3 text-[11px] sm:text-xs",
        lg: "px-6 py-4 text-xs sm:text-sm",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type PixelButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof pixelButton>;

export function PixelButton({ className, variant, size, ...props }: PixelButtonProps) {
  return <button className={cn(pixelButton({ variant, size }), className)} {...props} />;
}
