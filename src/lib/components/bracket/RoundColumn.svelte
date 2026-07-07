<script lang="ts">
	import type { BracketMatch } from '$lib/types';
	import MatchCard from './MatchCard.svelte';

	let {
		title,
		matches,
		onforce,
		onclear
	}: {
		title: string;
		matches: BracketMatch[];
		onforce: (match: BracketMatch, winner: string, score: [number, number]) => void;
		onclear: (match: BracketMatch) => void;
	} = $props();
</script>

<div class="flex w-full flex-col gap-3">
	<div class="px-1">
		<div class="text-[11px] font-semibold uppercase tracking-widest text-on-surface-variant">
			{title}
		</div>
		<div class="text-[10px] text-on-surface-variant/70">{matches.length} matches</div>
	</div>
	<div class="flex flex-col gap-2">
		{#each matches as match (match.match_id)}
			<MatchCard
				{match}
				onforce={(winner, score) => onforce(match, winner, score)}
				onclear={() => onclear(match)}
			/>
		{:else}
			<div
				class="rounded-(--radius) border border-outline-variant/30 bg-surface px-3 py-4 text-center text-xs text-on-surface-variant"
			>
				No matches
			</div>
		{/each}
	</div>
</div>
