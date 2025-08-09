import * as React from "react";
import { Slot } from "@radix-ui/react-slot@1.1.2";
import { cva, type VariantProps } from "class-variance-authority@0.7.1";

import { cn } from "./utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-250 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 relative overflow-hidden",
  {
    variants: {
      variant: {
        // Brain Spark primary gradient button (pink gradient from Figma)
        default: "bg-gradient-to-r from-[#e91e63] to-[#ad1457] text-white hover:from-[#d81b60] hover:to-[#880e4f] focus-visible:ring-[#e91e63] shadow-lg hover:shadow-xl hover:shadow-pink-500/25 transform hover:-translate-y-0.5",
        
        // Brain Spark secondary button (glass effect with pink accent)
        secondary: "bg-white/80 backdrop-blur-md border border-white/30 text-gray-700 hover:bg-white/90 hover:border-[#e91e63]/30 focus-visible:ring-[#e91e63] shadow-md hover:shadow-lg",
        
        // Outline variant with pink accent
        outline: "border-2 border-[#e91e63]/30 bg-white/50 backdrop-blur-sm text-[#e91e63] hover:bg-[#e91e63]/10 hover:border-[#e91e63] focus-visible:ring-[#e91e63] dark:bg-gray-800/50 dark:text-[#f8c8d4] dark:hover:bg-[#e91e63]/20",
        
        // Actionable green variant (from AI suggestions in Figma)
        actionable: "bg-gradient-to-r from-[#059669] to-[#047857] text-white hover:from-[#10b981] hover:to-[#059669] focus-visible:ring-[#059669] shadow-lg hover:shadow-xl hover:shadow-emerald-500/25 transform hover:-translate-y-0.5",
        
        // Ghost variant with Brain Spark theming
        ghost: "text-[#e91e63] hover:bg-[#e91e63]/10 hover:text-[#d81b60] focus-visible:ring-[#e91e63] dark:text-[#f8c8d4] dark:hover:bg-[#e91e63]/20",
        
        // Destructive variant
        destructive: "bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 focus-visible:ring-red-500 shadow-lg hover:shadow-xl hover:shadow-red-500/25 transform hover:-translate-y-0.5",
        
        // Link variant
        link: "text-[#e91e63] hover:text-[#d81b60] underline-offset-4 hover:underline focus-visible:ring-[#e91e63] dark:text-[#f8c8d4] dark:hover:text-[#e91e63]",
        
        // Glass variant for floating elements
        glass: "bg-white/70 backdrop-blur-lg border border-white/20 text-gray-700 hover:bg-white/80 hover:border-white/40 focus-visible:ring-[#e91e63] shadow-lg hover:shadow-xl dark:bg-gray-800/70 dark:text-gray-200 dark:hover:bg-gray-800/80",
      },
      size: {
        sm: "h-8 px-3 py-1.5 text-xs gap-1.5 rounded-md has-[>svg]:px-2",
        default: "h-10 px-4 py-2.5 text-sm gap-2 has-[>svg]:px-3",
        lg: "h-12 px-6 py-3 text-base gap-2.5 rounded-xl has-[>svg]:px-4",
        xl: "h-14 px-8 py-4 text-lg gap-3 rounded-xl has-[>svg]:px-6",
        icon: "size-10 rounded-lg",
        "icon-sm": "size-8 rounded-md",
        "icon-lg": "size-12 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
