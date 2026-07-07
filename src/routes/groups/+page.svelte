<script lang="ts">
	import { onMount } from 'svelte';
	import { groupStore } from '$lib/stores/groups.svelte';
	import GroupGrid from '$lib/components/groups/GroupGrid.svelte';

	let loading = $state(true);

	onMount(async () => {
		await groupStore.simulateAllGroups();
		loading = false;
	});
</script>

{#if loading}
	<p class="px-gutter text-on-surface-variant">Loading predictions...</p>
{:else}
	<GroupGrid />
{/if}
