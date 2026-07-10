<script lang="ts">
  /**
   * Link — internal navigation anchor.
   * Uses our custom router (no SvelteKit). Hover-prefetches on mouseover
   * for Linear-style "instant" navigation.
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
  }

  let {
    href,
    children,
    class: className = '',
    activeClassName = 'is-active',
    exact = false,
    title,
  }: Props = $props();

  const isActive = $derived(
    exact
      ? router.path === href
      : router.path === href || router.path.startsWith(href + '/'),
  );

  function handleClick(e: MouseEvent) {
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
  class={`${className} ${isActive ? activeClassName : ''}`.trim()}
  onclick={handleClick}
  onmouseenter={handleMouseEnter}
>
  {@render children()}
</a>

<style>
  a {
    color: inherit;
    text-decoration: none;
  }
</style>
