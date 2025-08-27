import * as React from "react";
import { Slot } from "@radix-ui/react-slot@1.1.2";
import { cva, type VariantProps } from "class-variance-authority@0.7.1";

import { cn } from "./utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-3 py-1 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1.5 [&>svg]:pointer-events-none focus-visible:ring-2 focus-visible:ring-offset-1 transition-all duration-200 overflow-hidden",
  {
    variants: {
      variant: {
        // Brain Spark primary badge (pink gradient)
        default: "border-transparent bg-gradient-to-r from-[#e91e63] to-[#ad1457] text-white shadow-md [a&]:hover:shadow-lg [a&]:hover:-translate-y-0.5",
        
        // Secondary glassmorphism badge
        secondary: "border-white/30 bg-white/80 backdrop-blur-sm text-gray-700 shadow-sm [a&]:hover:bg-white/90 [a&]:hover:shadow-md dark:bg-gray-800/80 dark:border-gray-700/30 dark:text-gray-200",
        
        // Status badges based on Figma designs
        new: "border-[#f8c8d4]/50 bg-[#fce4ec] text-[#ad1457] [a&]:hover:bg-[#f8bbd9]",
        popular: "border-yellow-200 bg-yellow-50 text-yellow-700 [a&]:hover:bg-yellow-100",
        trending: "border-red-200 bg-red-50 text-red-700 [a&]:hover:bg-red-100",
        featured: "border-emerald-200 bg-emerald-50 text-emerald-700 [a&]:hover:bg-emerald-100",
        
        // Platform-specific badges
        platform: "border-gray-200 bg-gray-50 text-gray-700 [a&]:hover:bg-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300",
        youtube: "border-red-200 bg-red-50 text-red-700 [a&]:hover:bg-red-100",
        github: "border-gray-300 bg-gray-100 text-gray-800 [a&]:hover:bg-gray-200",
        medium: "border-gray-400 bg-gray-200 text-gray-900 [a&]:hover:bg-gray-300",
        
        // Actionable green badge (from AI suggestions)
        actionable: "border-emerald-200 bg-gradient-to-r from-[#059669] to-[#047857] text-white shadow-md [a&]:hover:shadow-lg [a&]:hover:-translate-y-0.5",
        
        // Outline variant
        outline: "border-[#e91e63]/30 bg-white/50 backdrop-blur-sm text-[#e91e63] [a&]:hover:bg-[#e91e63]/10 [a&]:hover:border-[#e91e63] dark:bg-gray-800/50 dark:text-[#f8c8d4]",
        
        // Destructive variant
        destructive: "border-transparent bg-red-500 text-white [a&]:hover:bg-red-600 shadow-md [a&]:hover:shadow-lg",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
