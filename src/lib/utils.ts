/**
 * Shared utilities for shadcn-svelte components.
 * Source: research/shadcn-*.md (Wave 3 research)
 */
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind class names intelligently — resolves conflicts,
 * handles conditionals. Used by every shadcn-svelte component.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
