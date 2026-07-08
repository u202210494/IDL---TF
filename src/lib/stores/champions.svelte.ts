import type { ChampionSimulation } from '$lib/types';
import { apiClient, ApiError } from '$lib/api/client';
import { groupStore } from './groups.svelte';

class ChampionsStore {
	champions = $state<ChampionSimulation | null>(null);
	loading = $state(false);
	error = $state<string | null>(null);
	// in-flight token, simpler than AbortController for last-write-wins.
	private inFlight = 0;

	private buildGroupsPayload(): Record<string, string[]> {
		const out: Record<string, string[]> = {};
		for (const g of groupStore.groups) out[g.id] = g.teams.map((t) => t.id);
		return out;
	}

	async simulate(): Promise<void> {
		const token = ++this.inFlight;
		this.loading = true;
		this.error = null;
		try {
			const result = await apiClient<ChampionSimulation>('/simulate-champions', {
				method: 'POST',
				body: JSON.stringify({ groups: this.buildGroupsPayload() })
			});
			// Race guard: a newer simulate() superseded this one. Drop our result.
			if (token !== this.inFlight) return;
			this.champions = result;
		} catch (e) {
			if (token !== this.inFlight) return;
			let msg = 'Failed to load champions';
			if (e instanceof ApiError) msg = e.detail ? `${e.message}: ${e.detail}` : e.message;
			else if (e instanceof Error) msg = e.message;
			this.error = msg;
		} finally {
			if (token === this.inFlight) this.loading = false;
		}
	}
}

export const championStore = new ChampionsStore();
