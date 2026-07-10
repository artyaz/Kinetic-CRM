<script lang="ts">
  /**
   * Link — internal navigation anchor.
   * Uses our custom router (no SvelteKit). Hover-prefetches on mouseover
   * for Linear-style "instant" navigation.
   *
   * Passes through arbitrary HTML anchor attributes (draggable, role, etc.)
   * so it can be used as a card / list item wrapper.
   *
   * Source: research/03-linear-style-ux.md, research/07-svelte-vite-14kb.md
   */
  import { navigate, prefetch, router } from '$lib/router.svelte';
  import type { Snippet } from 'svelte';

  interface Props {
    href: string;
    children: Snippet;
    class?: string;
    activeClassName?: string;
    exact?: boolean;
    title?: string;
    draggable?: boolean;
    role?: string;
    tabindex?: number;
    ariaLabel?: string;
    'data-dragging'?: string | boolean;
    onclick?: (e: MouseEvent) => void;
    ondragstart?: (e: DragEvent) => void;
    ondragend?: (e: DragEvent) => void;
    onkeydown?: (e: KeyboardEvent) => void;
  }

  let {
    href,
    children,
    class: className = '',
    activeClassName = 'is-active',
    exact = false,
    title,
    draggable,
    role,
    tabindex,
    ariaLabel,
    'data-dragging': dataDragging,
    onclick,
    ondragstart,
    ondragend,
    onkeydown,
  }: Props = $props();

  const isActive = $derived(
    exact
      ? router.path === href
      : router.path === href || router.path.startsWith(href + '/'),
  );

  function handleClick(e: MouseEvent) {
    if (onclick) onclick(e);
    if (e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    navigate(href);
  }

  function handleMouseEnter() {
    prefetch(href);
  }
</script>

<a
  {href}
  {title}
  {draggable}
  {role}
  {tabindex}
  aria-label={ariaLabel}
  data-dragging={dataDragging}
  class={`${className} ${isActive ? activeClassName : ''}`.trim()}
  onclick={handleClick}
  onmouseenter={handleMouseEnter}
  {ondragstart}
  {ondragend}
  {onkeydown}
>
  {@render children()}
</a>

<style>
  a {
    color: inherit;
    text-decoration: none;
  }
</style>
