<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import { type VariantProps, tv } from 'tailwind-variants';

  export const attachmentVariants = tv({
    base: 'relative flex overflow-hidden rounded-lg border border-border bg-card',
    variants: {
      state: {
        idle: 'border-border',
        uploading: 'border-primary/30',
        processing: 'border-primary/30',
        error: 'border-destructive/50 bg-destructive/5',
        done: 'border-border',
      },
      size: {
        default: 'p-3',
        sm: 'p-2',
        xs: 'p-1.5',
      },
      orientation: {
        horizontal: 'flex-row items-center gap-3',
        vertical: 'flex-col',
      },
    },
    defaultVariants: {
      state: 'done',
      size: 'default',
      orientation: 'horizontal',
    },
  });

  export type AttachmentState = VariantProps<
    typeof attachmentVariants
  >['state'];
  export type AttachmentSize = VariantProps<typeof attachmentVariants>['size'];
  export type AttachmentOrientation = VariantProps<
    typeof attachmentVariants
  >['orientation'];

  export type AttachmentProps = HTMLAttributes<HTMLDivElement> & {
    state?: AttachmentState;
    size?: AttachmentSize;
    orientation?: AttachmentOrientation;
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let {
    class: className,
    state = 'done',
    size = 'default',
    orientation = 'horizontal',
    children,
    ...restProps
  }: AttachmentProps = $props();
</script>

<div
  class={cn(attachmentVariants({ state, size, orientation }), className)}
  {...restProps}
>
  {@render children?.()}
</div>
