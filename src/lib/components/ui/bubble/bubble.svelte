<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import { type VariantProps, tv } from 'tailwind-variants';

  export const bubbleVariants = tv({
    base: 'relative inline-flex max-w-[80%] rounded-2xl text-sm',
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground rounded-br-md',
        secondary: 'bg-secondary text-secondary-foreground rounded-br-md',
        muted: 'bg-muted text-muted-foreground rounded-br-md',
        tinted: 'bg-primary/10 text-primary rounded-br-md',
        outline:
          'border border-border bg-card text-card-foreground rounded-br-md',
        ghost: 'bg-transparent text-foreground max-w-none',
        destructive: 'bg-destructive text-destructive-foreground rounded-br-md',
      },
      align: {
        start: 'self-start',
        end: 'self-end',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      align: 'start',
    },
  });

  export type BubbleVariant = VariantProps<typeof bubbleVariants>['variant'];
  export type BubbleAlign = VariantProps<typeof bubbleVariants>['align'];

  export type BubbleProps = HTMLAttributes<HTMLDivElement> & {
    variant?: BubbleVariant;
    align?: BubbleAlign;
    children?: Snippet;
  };

  export type BubbleContentProps = HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
  };

  export type BubbleReactionsProps = HTMLAttributes<HTMLDivElement> & {
    side?: 'top' | 'bottom';
    align?: 'start' | 'end';
    children?: Snippet;
  };

  export type BubbleGroupProps = HTMLAttributes<HTMLDivElement> & {
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    variant = 'secondary',
    align = 'start',
    children,
    ...restProps
  }: BubbleProps = $props();
</script>

<div
  class={cn(
    bubbleVariants({ variant, align }),
    'flex flex-col gap-1',
    className,
  )}
  {...restProps}
>
  {@render children?.()}
</div>

<style>
  :global([data-bubble-content]) {
    padding: 0.5rem 0.75rem;
    line-height: 1.4;
    word-break: break-word;
  }
</style>
