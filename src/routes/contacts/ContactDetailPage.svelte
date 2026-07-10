<script lang="ts">
  let { id }: { id: string } = $props();
</script>

<svelte:head><title>Contact · Kinetic-CRM</title></svelte:head>
<section>
  <h1>Contact detail</h1>
  <p>Contact ID: {id}</p>
</section>
