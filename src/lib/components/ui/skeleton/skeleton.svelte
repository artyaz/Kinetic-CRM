<script lang="ts" module>
  import type { HTMLAttributes } from 'svelte/elements';

  export type SkeletonProps = HTMLAttributes<HTMLDivElement>;
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  let { class: className, ...restProps }: SkeletonProps = $props();
</script>

<div class={cn('shimmer rounded-md', className)} {...restProps}></div>
