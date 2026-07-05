<script lang="ts">
	import type { Team } from '$lib/types';
	import { flagUrl } from '$lib/utils/flags';
	import { draggable } from '$lib/utils/dnd';

	let { team, index }: { team: Team; index: number } = $props();

	let dragOver = $state(false);

	function handleDragLeave(e: DragEvent) {
		const target = e.currentTarget as HTMLElement;
		if (e.relatedTarget instanceof HTMLElement && target.contains(e.relatedTarget)) return;
		dragOver = false;
	}
</script>

<div
	role="row"
	tabindex="-1"
	data-index={index}
	data-group={team.group}
	use:draggable={JSON.stringify({ groupId: team.group, index })}
	ondragover={(e) => {
		e.preventDefault();
		dragOver = true;
	}}
	ondragleave={handleDragLeave}
	class="flex items-center gap-3 border-b border-outline-variant/30 px-3 py-2 transition-colors duration-150 last:border-b-0 cursor-grab active:cursor-grabbing {dragOver
		? 'bg-primary/10'
		: 'bg-surface hover:bg-surface-container-high/50'}"
>
	<img src={flagUrl(team.id)} alt="{team.name} flag" class="h-4 w-5 rounded-sm object-cover" />
	<span class="flex-1 text-sm text-on-surface">{team.name}</span>
	<span class="text-xs font-medium text-on-surface-variant tabular-nums">#{team.fifaRanking}</span>
</div>
