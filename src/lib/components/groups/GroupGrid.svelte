<script lang="ts">
	import { groupStore } from '$lib/stores/groups.svelte';
	import GroupCard from './GroupCard.svelte';
</script>

<div class="grid grid-cols-1 gap-4 p-gutter md:grid-cols-3 xl:grid-cols-4">
	{#each groupStore.groups as group (group.id)}
		<GroupCard {group} onswap={(...args) => groupStore.swapTeams(...args)} />
	{/each}
</div>
