<script lang="ts">
	import { groupStore } from '$lib/stores/groups.svelte';
	import { bracketStore } from '$lib/stores/bracket.svelte';
	import BracketView from '$lib/components/bracket/BracketView.svelte';

	// Track any change to the group composition (team swaps, reordering) by reading a deep
	// serialization of all team IDs across all groups. This forces $effect to re-run when
	// any team is moved between groups via drag-and-drop, so the bracket re-simulates.
	// Reading `groupStore.groups` alone only catches reassignment, not in-place element
	// mutations. This string concatenation forces a deep read.
	const groupSignature = $derived(
		groupStore.groups.map((g) => `${g.id}:${g.teams.map((t) => t.id).join(',')}`).join('|')
	);

	$effect(() => {
		// Read groupSignature so this effect re-runs whenever it changes.
		void groupSignature;
		void bracketStore.simulate();
	});
</script>

<div class="h-full">
	<BracketView />
</div>
