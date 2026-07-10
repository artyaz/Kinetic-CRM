<script lang="ts">
  let { id }: { id: string } = $props();
</script>

<svelte:head><title>Deal · Kinetic-CRM</title></svelte:head>
<section>
  <h1>Deal detail</h1>
  <p>Deal ID: {id}</p>
</section>
