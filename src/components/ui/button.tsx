import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-neutral-800",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-input bg-background hover:bg-neutral-800 hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "  hover:bg-accent hover:text-accent-foreground",
        link: "underline-offset-4 hover:underline",
        gold: "bg-amber-500 text-black hover:bg-amber-400 border border-amber-600 shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all duration-300",
        premium:
          "bg-black text-white border border-amber-500/50 hover:border-amber-500 hover:shadow-[0_0_20px_rgba(245,158,11,0.2)] transition-all duration-300",
        keycap:
          "relative overflow-hidden bg-linear-to-b from-[#242629] via-[#141517] to-[#0a0a0c] text-neutral-200 border border-white/15 hover:border-white/35 hover:text-white shadow-[0_3px_6px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.25)] active:translate-y-0.5 active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)] transition-all duration-150 before:absolute before:top-0 before:inset-x-0 before:h-1/2 before:bg-linear-to-b before:from-white/20 before:via-white/5 before:to-transparent before:pointer-events-none before:rounded-t-[inherit]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
