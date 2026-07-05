<script lang="ts">
	import type { Group } from '$lib/types';
	import { flip } from 'svelte/animate';
	import { dropzone } from '$lib/utils/dnd';
	import TeamRow from './TeamRow.svelte';

	let {
		group,
		onswap
	}: {
		group: Group;
		onswap: (fromId: string, fromIdx: number, toId: string, toIdx: number) => void;
	} = $props();

	function handleDrop(data: string, e: DragEvent) {
		let parsed: { groupId?: string; index?: number };
		try {
			parsed = JSON.parse(data);
		} catch {
			console.warn('GroupCard: invalid drop data', data);
			return;
		}
		const target = e.target as HTMLElement;
		const row = target.closest('[data-index]');
		const targetIndex = row
			? parseInt(row.getAttribute('data-index') ?? '', 10)
			: group.teams.length - 1;
		if (parsed.groupId !== undefined && parsed.index !== undefined) {
			onswap(parsed.groupId, parsed.index, group.id, targetIndex);
		}
	}
</script>

<div
	role="group"
	class="overflow-hidden rounded-(--radius) border border-outline-variant/30 bg-surface transition-colors duration-150 [&.droppable]:border-primary/40"
	use:dropzone={{ onDrop: handleDrop }}
>
	<div class="px-3 py-2.5">
		<span class="text-[11px] font-semibold uppercase tracking-widest text-on-surface-variant">
			Group {group.id}
		</span>
	</div>
	<div class="mx-3 border-t border-outline-variant/40"></div>
	<div>
		{#each group.teams as team, index (team.id)}
			<div animate:flip={{ duration: 200 }}>
				<TeamRow {team} {index} />
			</div>
		{/each}
	</div>
</div>
