<script lang="ts">
  let { id }: { id: string } = $props();
</script>

<svelte:head><title>Company · Kinetic-CRM</title></svelte:head>
<section>
  <h1>Company detail</h1>
  <p>Company ID: {id}</p>
</section>
