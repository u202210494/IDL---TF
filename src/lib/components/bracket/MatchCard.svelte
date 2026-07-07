<script lang="ts">
	import type { BracketMatch } from '$lib/types';
	import { flagUrl } from '$lib/utils/flags';
	import { TEAMS } from '$lib/data/teams';
	import Gavel from '@lucide/svelte/icons/gavel';

	const TEAM_NAME = new Map(TEAMS.map((t) => [t.id, t.name]));
	function teamName(id: string): string {
		return TEAM_NAME.get(id) ?? id;
	}

	let {
		match,
		onforce,
		onclear
	}: {
		match: BracketMatch;
		onforce: (winner: string, score: [number, number]) => void;
		onclear: () => void;
	} = $props();

	let expanded = $state(false);
	let selectedWinner = $state<string | null>(null);
	let scoreA = $state(1);
	let scoreB = $state(0);

	const aIsWinner = $derived(match.winner === match.team_a);
	const bIsWinner = $derived(match.winner === match.team_b);
	const aPct = $derived(Math.round(match.prob_a * 100));
	const bPct = $derived(Math.round(match.prob_b * 100));
	const isTBD = $derived(
		!match.team_a || !match.team_b || match.team_a === 'TBD' || match.team_b === 'TBD'
	);
	const winnerIsA = $derived(selectedWinner === match.team_a);
	const isInconsistent = $derived(
		selectedWinner !== null &&
			((winnerIsA && scoreB > scoreA) || (!winnerIsA && scoreA > scoreB) || scoreA === scoreB)
	);

	function toggleExpand() {
		if (!expanded) {
			selectedWinner = match.winner;
			if (match.likely_score && match.likely_score.length === 2) {
				scoreA = match.likely_score[0];
				scoreB = match.likely_score[1];
			} else {
				scoreA = 1;
				scoreB = 0;
			}
		}
		expanded = !expanded;
	}

	function cancelForce() {
		expanded = false;
		selectedWinner = null;
	}

	function pickWinner(team: string) {
		// Auto-correct score if the new winner is inconsistent with the current numbers,
		// so the form stays consistent unless the user manually edits the score afterwards.
		if (team === match.team_a && scoreB > scoreA) {
			[scoreA, scoreB] = [scoreB, scoreA];
		} else if (team === match.team_b && scoreA > scoreB) {
			[scoreA, scoreB] = [scoreB, scoreA];
		}
		selectedWinner = team;
	}

	function submitForce() {
		if (!selectedWinner || !match.team_a || !match.team_b) return;
		const winnerIsA = selectedWinner === match.team_a;
		const winnerScore = winnerIsA ? scoreA : scoreB;
		const loserScore = winnerIsA ? scoreB : scoreA;
		onforce(selectedWinner, [winnerScore, loserScore]);
		expanded = false;
	}
</script>

<div
	class="rounded-(--radius) border bg-surface border-outline-variant/30 px-3 py-2 transition-colors duration-150 {match.forced
		? 'border-primary/40'
		: ''}"
>
	<div class="text-[10px] uppercase tracking-widest text-on-surface-variant/70">
		{match.match_id}{#if match.forced}
			· forced{/if}
	</div>

	{#if isTBD}
		<div class="py-1 text-center text-xs text-on-surface-variant">{match.match_id} · TBD</div>
	{:else}
		<div class="mt-0.5 space-y-0.5">
			<!-- Team A row -->
			<div class="flex items-center gap-2 rounded-sm px-1 py-0.5 {aIsWinner ? 'bg-primary/5' : ''}">
				<img
					src={flagUrl(match.team_a)}
					alt="{teamName(match.team_a)} flag"
					class="h-4 w-5 rounded-sm object-cover"
				/>
				<span
					class="flex-1 text-sm {aIsWinner
						? 'font-semibold text-on-surface'
						: 'text-on-surface-variant'}"
				>
					{teamName(match.team_a)}
				</span>
				<span
					class="text-sm tabular-nums {aIsWinner
						? 'font-semibold text-on-surface'
						: 'text-on-surface-variant'}"
				>
					{match.likely_score[0]}
				</span>
			</div>

			<!-- Probability bars -->
			<div class="flex w-full items-center gap-1 py-0.5">
				<div class="h-1.5 bg-primary" style="width: {aPct}%"></div>
				<span class="text-[10px] tabular-nums text-on-surface-variant">{aPct}%</span>
				<span class="text-[10px] text-on-surface-variant/50">vs</span>
				<span class="text-[10px] tabular-nums text-on-surface-variant">{bPct}%</span>
				<div class="h-1.5 bg-on-surface-variant/30" style="width: {bPct}%"></div>
			</div>

			<!-- Team B row -->
			<div class="flex items-center gap-2 rounded-sm px-1 py-0.5 {bIsWinner ? 'bg-primary/5' : ''}">
				<img
					src={flagUrl(match.team_b)}
					alt="{teamName(match.team_b)} flag"
					class="h-4 w-5 rounded-sm object-cover"
				/>
				<span
					class="flex-1 text-sm {bIsWinner
						? 'font-semibold text-on-surface'
						: 'text-on-surface-variant'}"
				>
					{teamName(match.team_b)}
				</span>
				<span
					class="text-sm tabular-nums {bIsWinner
						? 'font-semibold text-on-surface'
						: 'text-on-surface-variant'}"
				>
					{match.likely_score[1]}
				</span>
			</div>
		</div>

		{#if match.forced}
			<div class="mt-1 flex items-center justify-between text-[10px] text-on-surface-variant">
				<span>Forced: {teamName(match.winner ?? '')}</span>
				<button
					class="cursor-pointer text-on-surface underline hover:no-underline"
					type="button"
					onclick={() => onclear()}>Clear</button
				>
			</div>
		{:else if expanded}
			<div class="mt-2 space-y-1.5 border-t border-outline-variant/30 pt-2">
				<div class="text-[10px] uppercase tracking-widest text-on-surface-variant/70">
					Force result
				</div>
				<div class="flex items-center gap-2">
					<button
						type="button"
						class="cursor-pointer flex-1 rounded-(--radius) border px-2 py-1 text-xs {selectedWinner ===
						match.team_a
							? 'border-primary bg-primary/5 text-on-surface'
							: 'border-outline-variant/40 text-on-surface-variant hover:border-primary/40'}"
						onclick={() => pickWinner(match.team_a)}>{teamName(match.team_a)}</button
					>
					<button
						type="button"
						class="cursor-pointer flex-1 rounded-(--radius) border px-2 py-1 text-xs {selectedWinner ===
						match.team_b
							? 'border-primary bg-primary/5 text-on-surface'
							: 'border-outline-variant/40 text-on-surface-variant hover:border-primary/40'}"
						onclick={() => pickWinner(match.team_b)}>{teamName(match.team_b)}</button
					>
				</div>
				<div class="flex items-center gap-2">
					<label for="score-a-{match.match_id}" class="text-[10px] text-on-surface-variant"
						>Score</label
					>
					<input
						id="score-a-{match.match_id}"
						type="number"
						min="0"
						max="20"
						bind:value={scoreA}
						class="w-12 rounded-(--radius) border border-outline-variant/40 px-1.5 py-0.5 text-xs tabular-nums"
					/>
					<span class="text-xs text-on-surface-variant">-</span>
					<input
						id="score-b-{match.match_id}"
						type="number"
						min="0"
						max="20"
						bind:value={scoreB}
						class="w-12 rounded-(--radius) border border-outline-variant/40 px-1.5 py-0.5 text-xs tabular-nums"
					/>
				</div>
				{#if isInconsistent}
					<div class="text-[10px] text-red-600">
						{scoreA === scoreB ? 'No draws in knockout' : "Score doesn't match picked winner"}
					</div>
				{/if}
				<div class="flex items-center justify-end gap-2">
					<button
						type="button"
						class="cursor-pointer text-[10px] text-on-surface-variant hover:text-on-surface"
						onclick={cancelForce}>Cancel</button
					>
					<button
						type="button"
						class="cursor-pointer inline-flex items-center gap-1 rounded-(--radius) bg-primary px-2 py-1 text-[10px] font-medium text-on-primary disabled:cursor-not-allowed {selectedWinner ===
							null || isInconsistent
							? 'opacity-50'
							: ''}"
						disabled={selectedWinner === null || isInconsistent}
						onclick={submitForce}><Gavel size={12} strokeWidth={1.5} /> Force</button
					>
				</div>
			</div>
		{:else}
			<button
				type="button"
				class="cursor-pointer mt-1 inline-flex w-full items-center justify-center gap-1 text-[10px] text-on-surface-variant underline underline-offset-2 hover:text-on-surface"
				onclick={toggleExpand}><Gavel size={12} strokeWidth={1.5} /> Force winner</button
			>
		{/if}
	{/if}
</div>
