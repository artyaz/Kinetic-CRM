<script lang="ts" module>
  import type { HTMLAttributes } from 'svelte/elements';
  import { type VariantProps, tv } from 'tailwind-variants';

  export const markerVariants = tv({
    base: 'inline-block rounded-full flex-shrink-0',
    variants: {
      tone: {
        default: 'bg-muted-foreground',
        brand: 'bg-primary',
        success: 'bg-success',
        warning: 'bg-warning',
        danger: 'bg-destructive',
        info: 'bg-info',
        ai: 'bg-[#7c5cff]',
      },
      size: {
        xs: 'h-1.5 w-1.5',
        sm: 'h-2 w-2',
        md: 'h-2.5 w-2.5',
        lg: 'h-3 w-3',
      },
      variant: {
        solid: '',
        ring: 'ring-2 ring-offset-2 ring-offset-background',
      },
    },
    defaultVariants: { tone: 'default', size: 'sm', variant: 'solid' },
  });

  export type MarkerTone = VariantProps<typeof markerVariants>['tone'];
  export type MarkerSize = VariantProps<typeof markerVariants>['size'];
  export type MarkerVariant = VariantProps<typeof markerVariants>['variant'];
  export type MarkerProps = HTMLAttributes<HTMLSpanElement> & {
    tone?: MarkerTone;
    size?: MarkerSize;
    variant?: MarkerVariant;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let {
    class: className,
    tone = 'default',
    size = 'sm',
    variant = 'solid',
    ...rest
  }: MarkerProps = $props();
</script>

<span class={cn(markerVariants({ tone, size, variant }), className)} {...rest}
></span>
