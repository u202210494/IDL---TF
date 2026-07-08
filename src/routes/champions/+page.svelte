<script lang="ts">
	import { groupStore } from '$lib/stores/groups.svelte';
	import { championStore } from '$lib/stores/champions.svelte';
	import { flagUrl } from '$lib/utils/flags';

	const champions = $derived(championStore.champions);
	const loading = $derived(championStore.loading);
	const error = $derived(championStore.error);

	// Same deep-read trick as bracket: a primitive string derived from groupStore.groups
	// that invalidates on any team swap, forcing $effect to re-fire simulate().
	const groupSignature = $derived(
		groupStore.groups.map((g) => `${g.id}:${g.teams.map((t) => t.id).join(',')}`).join('|')
	);

	$effect(() => {
		void groupSignature;
		void championStore.simulate();
	});

	function pctLabel(p: number): string {
		return `${Math.round(p * 100)}%`;
	}

	// dark gray bars on lighter gray track
	const barClass = 'bg-gray-600';

	function titlesLabel(n: number): string {
		if (n === 0) return '—';
		return `${n} ${n === 1 ? 'title' : 'titles'}`;
	}
</script>

<div class="flex h-full flex-col">
	<div class="px-gutter py-4">
		<h1 class="text-2xl font-semibold text-on-surface">Likely Champions</h1>
		<p class="mt-1 text-sm text-on-surface-variant">
			Top 10 teams by probability of winning the 2026 World Cup, from the simulated tournament.
		</p>
	</div>

	{#if error}
		<div class="px-gutter pb-4 text-sm text-red-600">{error}</div>
	{:else if loading && !champions}
		<div class="px-gutter pb-4 text-sm text-on-surface-variant">Simulating tournament…</div>
	{:else if !champions || champions.champions.length === 0}
		<div class="px-gutter pb-4 text-sm text-on-surface-variant">No champion predictions yet.</div>
	{:else}
		{@const rows = champions.champions}
		{@const max = rows[0].win_probability}
		<div class="flex-1 overflow-y-auto px-gutter pb-gutter">
			<div class="space-y-3">
				{#each rows as row, i (row.team_id)}
					<div class="flex items-center gap-3">
						<span class="w-5 text-right text-xs tabular-nums text-on-surface-variant">{i + 1}</span>
						<img
							src={flagUrl(row.team_id)}
							alt="{row.team_name} flag"
							class="h-4 w-5 rounded-sm object-cover"
						/>
						<span class="w-32 truncate text-sm text-on-surface">{row.team_name}</span>
						<div class="relative h-3 flex-1 overflow-hidden rounded bg-gray-200">
							<div
								class="h-full rounded transition-[width] duration-300 {barClass}"
								style="width: {Math.max(2, (row.win_probability / max) * 100)}%"
							></div>
						</div>
						<span class="w-12 text-right text-xs font-semibold tabular-nums text-on-surface">
							{pctLabel(row.win_probability)}
						</span>
						<span class="w-20 text-[11px] text-on-surface-variant">
							{titlesLabel(row.historical_titles)}
						</span>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</div>
