<script lang="ts">
	import './layout.css';
	import Navbar from '$lib/components/layout/Navbar.svelte';

	let { children } = $props();
</script>

<div class="flex h-screen flex-col">
	<Navbar />
	<main class="flex-1 overflow-y-auto">
		{@render children()}
	</main>
</div>
