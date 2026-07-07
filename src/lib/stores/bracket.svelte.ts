import { SvelteMap } from 'svelte/reactivity';
import type { BracketMatch, BracketSimulation, ForcedResultEntry, ForcedResults } from '$lib/types';
import { apiClient, ApiError } from '$lib/api/client';
import { groupStore } from './groups.svelte';

class BracketStore {
	bracket = $state<BracketSimulation | null>(null);
	forcedResults = $state(new SvelteMap<string, ForcedResultEntry>());
	loading = $state(false);
	error = $state<string | null>(null);
	// in-flight token, simpler than AbortController for last-write-wins.
	private inFlight = 0;

	private buildGroupsPayload(): Record<string, string[]> {
		const out: Record<string, string[]> = {};
		for (const g of groupStore.groups) out[g.id] = g.teams.map((t) => t.id);
		return out;
	}

	private matchKey(teamA: string, teamB: string): string {
		return [teamA, teamB].sort().join('-');
	}

	private buildForcedPayload(): ForcedResults {
		const out: ForcedResults = {};
		for (const [k, v] of this.forcedResults) out[k] = v;
		return out;
	}

	private pruneForced(bracket: BracketSimulation): void {
		// After a re-simulation, drop any forced entries whose canonical matchup key no longer
		// matches any reachable match in the bracket. This happens when an upstream forced
		// result changes who advances, making downstream forced entries reference teams that
		// didn't reach that round. The mock would silently ignore them anyway; pruning keeps
		// the forcedCount badge honest and prevents stale entries from being sent on the next
		// simulate() call.
		const allMatches: BracketMatch[] = [
			...bracket.round_of_32,
			...bracket.round_of_16,
			...bracket.quarterfinals,
			...bracket.semifinals,
			...(bracket.final ? [bracket.final] : [])
		];
		const validKeys = new Set(allMatches.map((m) => this.matchKey(m.team_a, m.team_b)));
		for (const key of [...this.forcedResults.keys()]) {
			if (!validKeys.has(key)) this.forcedResults.delete(key);
		}
	}

	async simulate(): Promise<void> {
		const token = ++this.inFlight;
		this.loading = true;
		this.error = null;
		try {
			const result = await apiClient<BracketSimulation>('/simulate-bracket', {
				method: 'POST',
				body: JSON.stringify({
					groups: this.buildGroupsPayload(),
					forced_results: this.buildForcedPayload()
				})
			});
			// Race guard: a newer simulate() superseded this one. Drop our result.
			if (token !== this.inFlight) return;
			this.bracket = result;
			this.pruneForced(result);
		} catch (e) {
			if (token !== this.inFlight) return;
			let msg = 'Failed to simulate bracket';
			if (e instanceof ApiError) msg = e.detail ? `${e.message}: ${e.detail}` : e.message;
			else if (e instanceof Error) msg = e.message;
			this.error = msg;
		} finally {
			if (token === this.inFlight) this.loading = false;
		}
	}

	forceResult(teamA: string, teamB: string, winner: string, score: [number, number]): boolean {
		if (winner !== teamA && winner !== teamB) return false;
		const key = this.matchKey(teamA, teamB);
		this.forcedResults.set(key, { winner, score });
		return true;
	}

	clearForced(teamA: string, teamB: string): void {
		this.forcedResults.delete(this.matchKey(teamA, teamB));
	}

	clearAllForced(): void {
		this.forcedResults.clear();
	}

	get forcedCount(): number {
		return this.forcedResults.size;
	}
}

export const bracketStore = new BracketStore();
