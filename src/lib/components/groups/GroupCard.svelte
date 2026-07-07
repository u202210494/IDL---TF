<script lang="ts">
	import type { Group, Standing } from '$lib/types';
	import { flip } from 'svelte/animate';
	import { dropzone, dragSourceGroupId } from '$lib/utils/dnd';
	import { groupStore } from '$lib/stores/groups.svelte';
	import TeamRow from './TeamRow.svelte';

	let {
		group,
		onswap
	}: {
		group: Group;
		onswap: (fromId: string, fromIdx: number, toId: string, toIdx: number) => void;
	} = $props();

	const isSourceGroup = $derived($dragSourceGroupId === group.id);
	const error = $derived(groupStore.getError(group.id));
	const simulating = $derived(groupStore.isSimulating(group.id));

	function handleDrop(data: string, e: DragEvent) {
		let parsed: { groupId?: string; index?: number };
		try {
			parsed = JSON.parse(data);
		} catch {
			console.warn('GroupCard: invalid drop data', data);
			return;
		}
		if (parsed.groupId === group.id) return;
		const target = e.target as HTMLElement;
		const row = target.closest('[data-index]');
		const targetIndex = row
			? parseInt(row.getAttribute('data-index') ?? '', 10)
			: group.teams.length;
		if (parsed.groupId !== undefined && parsed.index !== undefined && !Number.isNaN(targetIndex)) {
			onswap(parsed.groupId, parsed.index, group.id, targetIndex);
		}
	}

	function handleDragOver(e: DragEvent) {
		if (!e.dataTransfer) return;
		e.dataTransfer.dropEffect = isSourceGroup ? 'none' : 'move';
	}

	const standings = $derived(groupStore.getStandings(group.id));
</script>

<div
	role="group"
	class={[
		'overflow-hidden rounded-(--radius) border border-outline-variant/30 bg-surface transition-colors duration-150',
		isSourceGroup && 'border-red-500/30 bg-red-500/5 opacity-50',
		error && 'border-red-500/40',
		'[&.droppable]:border-primary/40'
	]}
	use:dropzone={{ onDrop: handleDrop, onDragOver: handleDragOver }}
>
	<div
		class="flex items-center px-3 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-on-surface-variant"
	>
		<span>Group {group.id}</span>
		{#if standings.length > 0}
			<div class="ml-auto flex items-center gap-3 text-[10px] font-medium tracking-wider">
				<span class="w-8 text-center">Pts</span>
				<span class="w-6 text-center">W</span>
				<span class="w-6 text-center">D</span>
				<span class="w-6 text-center">L</span>
				<span class="w-6 text-center">GF</span>
				<span class="w-6 text-center">GA</span>
				<span class="w-6 text-center">GD</span>
				<span class="w-8 text-center">Adv%</span>
			</div>
		{/if}
	</div>
	<div class="mx-3 border-t border-outline-variant/40"></div>
	<div class="relative">
		{#if error}
			<div class="flex items-center gap-2 px-3 py-2 text-xs text-red-600">
				<span class="flex-1">{error}</span>
				<button
					class="rounded border border-red-500/40 px-2 py-0.5 hover:bg-red-500/10"
					onclick={() => groupStore.retry(group.id)}>Retry</button
				>
			</div>
		{/if}
		<div class={simulating ? 'opacity-50 pointer-events-none' : ''}>
			{#each group.teams as team, index (team.id)}
				<div animate:flip={{ duration: 200 }}>
					<TeamRow
						{team}
						{index}
						standing={standings.find((s: Standing) => s.team_id === team.id)}
					/>
				</div>
			{/each}
		</div>
		{#if simulating}
			<div
				class="absolute inset-0 flex items-center justify-center text-[10px] text-on-surface-variant"
			>
				Updating…
			</div>
		{/if}
	</div>
</div>
