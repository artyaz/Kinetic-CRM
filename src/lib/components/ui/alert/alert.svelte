<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import { type VariantProps, tv } from 'tailwind-variants';

  export const alertVariants = tv({
    base: 'relative w-full rounded-lg border p-3 text-sm flex items-start gap-2.5',
    variants: {
      variant: {
        default: 'bg-card text-card-foreground border-border',
        destructive: 'border-destructive/50 text-destructive bg-destructive/5',
        warning: 'border-warning/50 text-warning bg-warning/5',
        info: 'border-info/50 text-info bg-info/5',
        success: 'border-success/50 text-success bg-success/5',
      },
    },
    defaultVariants: { variant: 'default' },
  });

  export type AlertVariant = VariantProps<typeof alertVariants>['variant'];
  export type AlertProps = HTMLAttributes<HTMLDivElement> & {
    variant?: AlertVariant;
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  let {
    class: className,
    variant = 'default',
    children,
    ...rest
  }: AlertProps = $props();
</script>

<div class={cn(alertVariants({ variant }), className)} role="alert" {...rest}>
  {@render children?.()}
</div>
