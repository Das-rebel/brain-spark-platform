/* Brain Spark Knowledge Management Platform - Utility Functions */
/* Class name utility for conditional CSS classes */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combines and merges CSS classes using clsx and tailwind-merge
 * @param inputs - Class values to combine
 * @returns Merged class string
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Creates a component class name with base classes and variants
 * @param base - Base class name
 * @param variants - Object with variant key-value pairs
 * @param selected - Selected variants
 * @returns Combined class string
 */
export function createClassName(
  base: string,
  variants: Record<string, Record<string, string | string[]>>,
  selected: Record<string, string>
) {
  const variantClasses = Object.entries(selected)
    .map(([key, value]) => variants[key]?.[value])
    .filter(Boolean)
    .flat();

  return cn(base, variantClasses);
}

/**
 * Conditionally applies classes based on a condition
 * @param condition - Boolean condition
 * @param trueClasses - Classes to apply when true
 * @param falseClasses - Classes to apply when false (optional)
 * @returns Class string or empty string
 */
export function conditionalClass(
  condition: boolean,
  trueClasses: string,
  falseClasses: string = ''
) {
  return condition ? trueClasses : falseClasses;
}
