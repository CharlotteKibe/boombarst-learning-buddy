import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export const kidButtonVariants = cva(
  "chunky inline-flex select-none items-center justify-center gap-2 rounded-full font-display font-semibold tracking-wide outline-none focus-visible:ring-4 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        coral: "bg-coral text-on-color [--chunk:var(--coral-shade)]",
        sunny: "bg-sunny text-ink [--chunk:var(--sunny-shade)]",
        sky: "bg-sky text-ink [--chunk:var(--sky-shade)]",
        leaf: "bg-leaf text-on-color [--chunk:var(--leaf-shade)]",
        shield: "bg-shield text-on-color [--chunk:var(--shield-shade)]",
        berry: "bg-berry text-on-color [--chunk:var(--berry-shade)]",
        soft: "border-2 border-border bg-card text-ink [--chunk:var(--border)]",
      },
      size: {
        sm: "h-11 px-5 text-base [&_svg]:size-5",
        md: "h-14 px-7 text-lg [&_svg]:size-6",
        lg: "h-16 px-9 text-xl [&_svg]:size-7",
        icon: "size-14 [&_svg]:size-7",
      },
    },
    defaultVariants: { variant: "coral", size: "md" },
  },
);

interface KidButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof kidButtonVariants> {
  asChild?: boolean;
}

export function KidButton({ className, variant, size, asChild, ...props }: KidButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(kidButtonVariants({ variant, size }), className)} {...props} />;
}
