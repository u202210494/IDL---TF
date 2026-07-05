import type { Group, Standing } from '$lib/types';
import { TEAMS, GROUPS } from '$lib/data/teams';
import { apiClient } from '$lib/api/client';
import { SvelteMap } from 'svelte/reactivity';

function buildGroups(): Group[] {
	return GROUPS.map((id) => ({
		id,
		teams: TEAMS.filter((t) => t.group === id)
	}));
}

class GroupStore {
	groups = $state<Group[]>(buildGroups());
	standings = $state(new SvelteMap<string, Standing[]>());

	async swapTeams(fromGroupId: string, fromIdx: number, toGroupId: string, toIdx: number) {
		const fromGroup = this.groups.find((g) => g.id === fromGroupId);
		const toGroup = this.groups.find((g) => g.id === toGroupId);
		if (!fromGroup || !toGroup) return;

		const fromTeam = fromGroup.teams[fromIdx];
		const toTeam = toGroup.teams[toIdx];
		if (!fromTeam || !toTeam) return;

		fromGroup.teams[fromIdx] = { ...toTeam, group: fromGroupId };
		toGroup.teams[toIdx] = { ...fromTeam, group: toGroupId };

		if (fromGroupId === toGroupId) {
			await this.simulateGroup(fromGroupId);
		} else {
			await Promise.all([this.simulateGroup(fromGroupId), this.simulateGroup(toGroupId)]);
		}
	}

	async simulateGroup(groupId: string): Promise<void> {
		const group = this.groups.find((g) => g.id === groupId);
		if (!group) return;

		const result = await apiClient<{ standings: Standing[] }>('/simulate-group', {
			method: 'POST',
			body: JSON.stringify({ teams: group.teams.map((t) => t.id) })
		});

		this.standings.set(groupId, result.standings);
		this.resortGroupByStandings(groupId);
	}

	resortGroupByStandings(groupId: string): void {
		const group = this.groups.find((g) => g.id === groupId);
		if (!group) return;

		const standings_list = this.standings.get(groupId);
		if (!standings_list) return;

		const statMap = new Map(
			standings_list.map((s) => [
				s.team_id,
				{
					points: s.points,
					gf: s.goals_for,
					ga: s.goals_against,
					gd: s.goals_for - s.goals_against
				}
			])
		);

		group.teams.sort((a, b) => {
			const sa = statMap.get(a.id);
			const sb = statMap.get(b.id);
			if (!sa || !sb) return 0;
			if (sb.points !== sa.points) return sb.points - sa.points;
			if (sb.gd !== sa.gd) return sb.gd - sa.gd;
			return sb.gf - sa.gf;
		});
	}

	async simulateAllGroups(): Promise<void> {
		await Promise.all(this.groups.map((g) => this.simulateGroup(g.id)));
	}

	getStandings(groupId: string): Standing[] {
		return this.standings.get(groupId) ?? [];
	}
}

export const groupStore = new GroupStore();
