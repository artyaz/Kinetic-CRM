<script lang="ts">
  import { cn } from '$lib/utils';
  let { class: className, ...rest }: { class?: string } = $props();
</script>

<div class={cn('my-1 h-px bg-border', className)} {...rest}></div>
