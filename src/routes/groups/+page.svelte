<script lang="ts">
	import { onMount } from 'svelte';
	import { groupStore } from '$lib/stores/groups.svelte';
	import GroupGrid from '$lib/components/groups/GroupGrid.svelte';

	let loading = $state(true);
	let error = $state<string | null>(null);

	onMount(async () => {
		try {
			await groupStore.predictAllGroupMatches();
		} catch (e) {
			console.error('Failed to load predictions', e);
			error = 'Failed to load predictions. Please try again.';
		} finally {
			loading = false;
		}
	});
</script>

{#if error}
	<p class="px-gutter text-red-600">{error}</p>
{:else if loading}
	<p class="px-gutter text-on-surface-variant">Loading predictions...</p>
{:else}
	<GroupGrid />
{/if}
