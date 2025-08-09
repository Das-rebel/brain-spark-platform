"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress@1.1.2";

import { cn } from "./utils";

interface ProgressProps extends React.ComponentProps<typeof ProgressPrimitive.Root> {
  variant?: "default" | "pink" | "actionable";
  size?: "sm" | "md" | "lg";
}

function Progress({
  className,
  value,
  variant = "default",
  size = "md",
  ...props
}: ProgressProps) {
  const variantClasses = {
    default: "bg-gradient-to-r from-[#e91e63] to-[#ad1457]",
    pink: "bg-gradient-to-r from-[#e91e63] via-[#c2185b] to-[#8e24aa]",
    actionable: "bg-gradient-to-r from-[#059669] to-[#047857]"
  };
  
  const sizeClasses = {
    sm: "h-2",
    md: "h-3",
    lg: "h-4"
  };

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        "bg-gray-100 relative w-full overflow-hidden rounded-full dark:bg-gray-700",
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "h-full w-full flex-1 transition-all duration-500 ease-out rounded-full",
          variantClasses[variant]
        )}
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
