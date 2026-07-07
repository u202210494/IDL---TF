<script lang="ts">
	import { bracketStore } from '$lib/stores/bracket.svelte';
	import type { BracketMatch } from '$lib/types';
	import RoundColumn from './RoundColumn.svelte';

	const bracket = $derived(bracketStore.bracket);
	const loading = $derived(bracketStore.loading);
	const error = $derived(bracketStore.error);
	const forcedCount = $derived(bracketStore.forcedCount);

	function handleForce(match: BracketMatch, winner: string, score: [number, number]) {
		bracketStore.forceResult(match.team_a, match.team_b, winner, score);
		bracketStore.simulate();
	}

	function handleClear(match: BracketMatch) {
		bracketStore.clearForced(match.team_a, match.team_b);
		bracketStore.simulate();
	}

	async function resetAll() {
		bracketStore.clearAllForced();
		await bracketStore.simulate();
	}
</script>

<div class="flex h-full flex-col">
	{#if error}
		<div class="px-gutter py-4 text-sm text-red-600">{error}</div>
	{:else if loading && !bracket}
		<div class="px-gutter py-4 text-sm text-on-surface-variant">Simulating bracket…</div>
	{:else if !bracket}
		<div class="px-gutter py-4 text-sm text-on-surface-variant">No bracket yet.</div>
	{:else}
		{#if forcedCount > 0}
			<div class="flex justify-end px-gutter pt-3">
				<button
					type="button"
					class="cursor-pointer rounded-(--radius) border border-outline-variant/40 bg-surface px-3 py-1.5 text-xs font-medium text-on-surface-variant hover:border-primary/40 hover:text-on-surface"
					onclick={resetAll}
				>
					Reset {forcedCount} forced {forcedCount === 1 ? 'result' : 'results'}
				</button>
			</div>
		{/if}
		<div class="grid grid-cols-1 gap-4 p-gutter sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
			<RoundColumn
				title="Round of 32"
				matches={bracket.round_of_32}
				onforce={handleForce}
				onclear={handleClear}
			/>
			<RoundColumn
				title="Round of 16"
				matches={bracket.round_of_16}
				onforce={handleForce}
				onclear={handleClear}
			/>
			<RoundColumn
				title="Quarterfinals"
				matches={bracket.quarterfinals}
				onforce={handleForce}
				onclear={handleClear}
			/>
			<RoundColumn
				title="Semifinals"
				matches={bracket.semifinals}
				onforce={handleForce}
				onclear={handleClear}
			/>
			<RoundColumn
				title="Final"
				matches={bracket.final ? [bracket.final] : []}
				onforce={handleForce}
				onclear={handleClear}
			/>
		</div>
	{/if}
</div>
