import type { Group, Prediction, Standing, Team } from '$lib/types';
import { TEAMS, GROUPS } from '$lib/data/teams';
import { apiClient } from '$lib/api/client';
import { SvelteMap } from 'svelte/reactivity';

function buildGroups(): Group[] {
	return GROUPS.map((id) => ({
		id,
		teams: TEAMS.filter((t) => t.group === id)
	}));
}

function cacheKey(a: string, b: string): string {
	return [a, b].sort().join('-');
}

class GroupStore {
	groups = $state<Group[]>(buildGroups());
	predictions = $state(new SvelteMap<string, Prediction>());

	async swapTeams(fromGroupId: string, fromIdx: number, toGroupId: string, toIdx: number) {
		const fromGroup = this.groups.find((g) => g.id === fromGroupId);
		const toGroup = this.groups.find((g) => g.id === toGroupId);
		if (!fromGroup || !toGroup) return;

		const fromTeam = fromGroup.teams[fromIdx];
		const toTeam = toGroup.teams[toIdx];
		if (!fromTeam || !toTeam) return;

		// Mutate in place - Svelte 5 tracks array index assignments
		fromGroup.teams[fromIdx] = { ...toTeam, group: fromGroupId };
		toGroup.teams[toIdx] = { ...fromTeam, group: toGroupId };

		await Promise.all([this.predictGroupMatches(fromGroupId), this.predictGroupMatches(toGroupId)]);
	}

	async predictMatch(teamA: Team, teamB: Team): Promise<Prediction> {
		const key = cacheKey(teamA.id, teamB.id);
		const cached = this.predictions.get(key);
		if (cached) return cached;

		const prediction = await apiClient<Prediction>('/predict-match', {
			method: 'POST',
			body: JSON.stringify({ team_a: teamA.id, team_b: teamB.id })
		});

		this.predictions.set(key, prediction);
		return prediction;
	}

	async predictGroupMatches(groupId: string): Promise<void> {
		const group = this.groups.find((g) => g.id === groupId);
		if (!group) return;
		await Promise.all(
			group.teams.flatMap((a, i) => group.teams.slice(i + 1).map((b) => this.predictMatch(a, b)))
		);
	}

	async predictAllGroupMatches(): Promise<void> {
		await Promise.all(this.groups.map((g) => this.predictGroupMatches(g.id)));
	}

	getStandings(groupId: string): Standing[] {
		const group = this.groups.find((g) => g.id === groupId);
		if (!group) return [];

		const standings: Record<string, Standing> = {};

		for (const team of group.teams) {
			standings[team.id] = {
				team,
				played: 0,
				won: 0,
				drawn: 0,
				lost: 0,
				goalsFor: 0,
				goalsAgainst: 0,
				goalDifference: 0,
				points: 0,
				advancementPct: 0
			};
		}

		const teams = group.teams;
		for (let i = 0; i < teams.length; i++) {
			for (let j = i + 1; j < teams.length; j++) {
				const key = cacheKey(teams[i].id, teams[j].id);
				const pred = this.predictions.get(key);
				if (!pred) continue;

				const [gA, gB] = pred.likelyScore;
				const sa = standings[teams[i].id];
				const sb = standings[teams[j].id];

				sa.played++;
				sb.played++;
				sa.goalsFor += gA;
				sa.goalsAgainst += gB;
				sb.goalsFor += gB;
				sb.goalsAgainst += gA;

				if (gA > gB) {
					sa.won++;
					sa.points += 3;
					sb.lost++;
				} else if (gA < gB) {
					sb.won++;
					sb.points += 3;
					sa.lost++;
				} else {
					sa.drawn++;
					sb.drawn++;
					sa.points++;
					sb.points++;
				}
			}
		}

		const result = Object.values(standings);
		for (const s of result) {
			s.goalDifference = s.goalsFor - s.goalsAgainst;
		}

		return result.sort(
			(a, b) =>
				b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor
		);
	}
}

export const groupStore = new GroupStore();
