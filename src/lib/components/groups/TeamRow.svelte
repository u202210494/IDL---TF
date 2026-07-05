<script lang="ts">
	import type { Team, Standing } from '$lib/types';
	import { flagUrl } from '$lib/utils/flags';
	import { draggable, dragSourceGroupId } from '$lib/utils/dnd';

	let {
		team,
		index,
		standing
	}: {
		team: Team;
		index: number;
		standing?: Standing;
	} = $props();

	let dragOver = $state(false);
	const isSourceGroup = $derived($dragSourceGroupId === team.group);

	function handleDragLeave(e: DragEvent) {
		const target = e.currentTarget as HTMLElement;
		if (e.relatedTarget instanceof HTMLElement && target.contains(e.relatedTarget)) return;
		dragOver = false;
	}

	const gd = $derived(standing ? standing.goals_for - standing.goals_against : 0);
</script>

<div
	role="row"
	tabindex="-1"
	data-index={index}
	data-group={team.group}
	use:draggable={JSON.stringify({ groupId: team.group, index })}
	ondragover={(e) => {
		if (isSourceGroup) return;
		e.preventDefault();
		dragOver = true;
	}}
	ondragleave={handleDragLeave}
	class="flex items-center gap-3 border-b border-outline-variant/30 px-3 py-2 transition-colors duration-150 last:border-b-0 cursor-grab active:cursor-grabbing {isSourceGroup
		? 'bg-surface'
		: dragOver
			? 'bg-primary/10'
			: 'bg-surface hover:bg-surface-container-high/50'}"
>
	<img src={flagUrl(team.id)} alt="{team.name} flag" class="h-4 w-5 rounded-sm object-cover" />
	<span class="flex-1 text-sm text-on-surface">{team.name}</span>
	{#if standing}
		<span class="w-8 text-center text-xs font-semibold tabular-nums text-on-surface"
			>{standing.points}</span
		>
		<span class="w-6 text-center text-xs tabular-nums text-on-surface-variant">{standing.won}</span>
		<span class="w-6 text-center text-xs tabular-nums text-on-surface-variant"
			>{standing.drawn}</span
		>
		<span class="w-6 text-center text-xs tabular-nums text-on-surface-variant">{standing.lost}</span
		>
		<span class="w-6 text-center text-xs tabular-nums text-on-surface-variant"
			>{standing.goals_for}</span
		>
		<span class="w-6 text-center text-xs tabular-nums text-on-surface-variant"
			>{standing.goals_against}</span
		>
		<span
			class="w-6 text-center text-xs tabular-nums {gd > 0
				? 'text-green-500'
				: gd < 0
					? 'text-red-500'
					: 'text-on-surface-variant'}"
		>
			{gd > 0 ? '+' : ''}{gd}
		</span>
		<span class="w-8 text-center text-xs tabular-nums text-on-surface-variant">
			{standing.advancement_pct > 0 ? `${Math.round(standing.advancement_pct * 100)}%` : '—'}
		</span>
	{/if}
</div>
