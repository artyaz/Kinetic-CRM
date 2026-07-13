<script lang="ts" module>
  import type { HTMLAttributes } from 'svelte/elements';
  export type PaginationProps = HTMLAttributes<HTMLDivElement> & {
    page?: number;
    totalPages?: number;
    onPageChange?: (p: number) => void;
  };
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  import { ChevronLeft, ChevronRight } from '@lucide/svelte';
  let {
    class: className,
    page = $bindable(1),
    totalPages = 1,
    onPageChange,
    ...rest
  }: PaginationProps = $props();
  function go(p: number) {
    const clamped = Math.max(1, Math.min(totalPages, p));
    page = clamped;
    onPageChange?.(clamped);
  }
</script>

<div class={cn('flex items-center gap-1', className)} {...rest}>
  <button
    class="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent disabled:opacity-40"
    disabled={page <= 1}
    onclick={() => go(page - 1)}
    aria-label="Previous page"
  >
    <ChevronLeft size={14} strokeWidth={1.75} />
  </button>
  <span class="text-xs text-muted-foreground px-2">{page} / {totalPages}</span>
  <button
    class="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent disabled:opacity-40"
    disabled={page >= totalPages}
    onclick={() => go(page + 1)}
    aria-label="Next page"
  >
    <ChevronRight size={14} strokeWidth={1.75} />
  </button>
</div>
