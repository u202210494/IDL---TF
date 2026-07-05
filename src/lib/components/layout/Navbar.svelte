<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import Users from '@lucide/svelte/icons/users';
	import Swords from '@lucide/svelte/icons/swords';
	import Trophy from '@lucide/svelte/icons/trophy';

	const tabs = [
		{ href: '/groups', label: 'Groups', icon: Users },
		{ href: '/bracket', label: 'Bracket', icon: Swords },
		{ href: '/champions', label: 'Champions', icon: Trophy }
	] as const;
</script>

<nav
	class="flex h-12 shrink-0 items-center justify-center border-b border-outline-variant bg-surface px-gutter"
>
	{#each tabs as tab (tab.href)}
		{@const isActive = page.url.pathname.startsWith(tab.href)}
		<a
			href={resolve(tab.href)}
			class="flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium transition-colors
				{isActive
				? 'border-on-surface text-on-surface'
				: 'border-transparent text-on-surface-variant hover:text-on-surface'}"
		>
			<tab.icon size={16} strokeWidth={1.5} />
			{tab.label}
		</a>
	{/each}
</nav>
