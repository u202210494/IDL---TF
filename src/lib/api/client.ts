import type {
	BracketMatch,
	BracketSimulation,
	ChampionSimulation,
	ForcedResults
} from '$lib/types';
import { TEAMS } from '$lib/data/teams';

// VITE_API_URL is the absolute upstream URL (e.g. https://...trycloudflare.com).
// We don't fetch it directly from the browser: cross-origin + backend lacks CORS.
// Instead the catch-all at src/routes/api/[...path]/+server.ts proxies same-origin
// /api/* calls to ${VITE_API_URL}/* server-side. So the client always calls /api/*.
// USE_MOCK flips: VITE_API_URL unset -> mock (no proxy, no backend); set -> real.
const UPSTREAM = import.meta.env.VITE_API_URL ?? '';
const API_BASE = UPSTREAM ? '/api' : '';
export const USE_MOCK = !UPSTREAM;

export class ApiError extends Error {
	status: number;
	detail?: string;
	constructor(message: string, status: number, detail?: string) {
		super(message);
		this.name = 'ApiError';
		this.status = status;
		this.detail = detail;
	}
}

function hashCode(s: string): number {
	let h = 0;
	for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
	return Math.abs(h);
}

// Mock uses simplified R32 seeding; real FastAPI backend should implement true FIFA cross-over rules.
function simulateBracket(body?: string): BracketSimulation {
	const empty: BracketSimulation = {
		round_of_32: [],
		round_of_16: [],
		quarterfinals: [],
		semifinals: [],
		final: null
	};
	const req = body ? JSON.parse(body) : {};
	const groups: Record<string, string[]> = req.groups ?? {};
	const forced: ForcedResults = req.forced_results ?? {};

	// Edge case: need 12 groups, each with >=3 teams.
	const groupKeys = Object.keys(groups).sort();
	if (groupKeys.length < 12) return empty;
	for (const k of groupKeys) {
		if (!groups[k] || groups[k].length < 3) return empty;
	}
	const winners = groupKeys.map((k) => groups[k][0]);
	const runnersUp = groupKeys.map((k) => groups[k][1]);
	const thirdPlaces = groupKeys.map((k) => groups[k][2]).slice(0, 8); // A-H

	// R32 pairings (16 matches) per spec.
	const r32Pairs: [string, string][] = [];
	for (let i = 0; i < 6; i++) r32Pairs.push([winners[i], thirdPlaces[i]]);
	for (let i = 0; i < 6; i++) r32Pairs.push([runnersUp[i], runnersUp[i + 6]]);
	for (const i of [6, 8, 10]) r32Pairs.push([winners[i], winners[i + 1]]);
	r32Pairs.push([thirdPlaces[6], thirdPlaces[7]]);

	const matchKey = (a: string, b: string) => [a, b].sort().join('-');

	const buildMatch = (id: string, teamA: string, teamB: string): BracketMatch => {
		const probA = +((hashCode(teamA + teamB) % 1000) / 1000).toFixed(3);
		const probB = +(1 - probA).toFixed(3);
		const key = matchKey(teamA, teamB);
		const f = forced[key];

		let likelyScore: [number, number];
		let winner: string | null;
		let isForced: boolean;

		if (f) {
			isForced = true;
			winner = f.winner;
			// forced.score is [winner_goals, loser_goals] per API contract.
			likelyScore = f.winner === teamA ? [f.score[0], f.score[1]] : [f.score[1], f.score[0]];
		} else {
			isForced = false;
			let scoreA = hashCode(teamA + 'score') % 5;
			const scoreB = hashCode(teamB + 'score') % 5;
			if (scoreA === scoreB) scoreA = (scoreA + 1) % 5;
			likelyScore = [scoreA, scoreB];
			winner = scoreA > scoreB ? teamA : teamB;
		}

		return {
			match_id: id,
			team_a: teamA,
			team_b: teamB,
			prob_a: probA,
			prob_b: probB,
			likely_score: likelyScore,
			winner,
			forced: isForced
		};
	};

	const runRound = (prefix: string, pairs: [string, string][]): BracketMatch[] =>
		pairs.map((p, i) => buildMatch(`${prefix}-${i + 1}`, p[0], p[1]));

	const winnersOf = (ms: BracketMatch[]): string[] => ms.map((m) => m.winner as string);

	const pairPool = (ws: string[]): [string, string][] => {
		const out: [string, string][] = [];
		for (let i = 0; i < ws.length; i += 2) out.push([ws[i], ws[i + 1]]);
		return out;
	};

	const r32 = runRound('R32', r32Pairs);
	const r16 = runRound('R16', pairPool(winnersOf(r32)));
	const qf = runRound('QF', pairPool(winnersOf(r16)));
	const sf = runRound('SF', pairPool(winnersOf(qf)));
	const sfWinners = winnersOf(sf);
	const finalMatch = sfWinners.length === 2 ? buildMatch('F-1', sfWinners[0], sfWinners[1]) : null;

	return {
		round_of_32: r32,
		round_of_16: r16,
		quarterfinals: qf,
		semifinals: sf,
		final: finalMatch
	};
}

// Historical World Cup titles hardcoded per API_CONTRACT.md:430-439. Italy (4) is excluded
// because Italy did not qualify for the 48-team 2026 World Cup pool used by the frontend.
const HISTORICAL_TITLES: Record<string, number> = {
	BRA: 5,
	GER: 4,
	ARG: 3,
	FRA: 2,
	URU: 2,
	ENG: 1,
	ESP: 1
};

// Mock: deterministic top-10 driven by group composition. Backend runs N sims weighted by the model.
function simulateChampions(body?: string): ChampionSimulation {
	const empty: ChampionSimulation = { champions: [] };
	const req = body ? JSON.parse(body) : {};
	const groups: Record<string, string[]> = req.groups ?? {};
	const allTeams = Object.values(groups).flat();
	if (allTeams.length < 48) return empty;

	// deterministic mock. Lower FIFA ranking → higher win prob, with hashCode jitter
	// per group composition so swapping teams visibly changes the top 10.
	// Backend will overwrite this with real simulations per API_CONTRACT.md:418-426.
	const seed = hashCode(allTeams.sort().join(','));
	const ranked = TEAMS.map((t) => ({
		team_id: t.id,
		team_name: t.name,
		win_probability: Math.max(
			0.001,
			0.25 - t.fifaRanking * 0.0025 + (hashCode(t.id + seed) % 100) / 1000
		),
		historical_titles: HISTORICAL_TITLES[t.id] ?? 0
	}))
		.sort((a, b) => b.win_probability - a.win_probability)
		.slice(0, 10);
	// Normalize so the top 10 sums to ~1.0
	const sum = ranked.reduce((s, r) => s + r.win_probability, 0);
	ranked.forEach((r) => (r.win_probability = +(r.win_probability / sum).toFixed(3)));
	return { champions: ranked };
}

function mockResponse<T>(path: string, body?: string): T {
	if (path === '/predict-match') {
		const r = () => Math.random();
		const sum = r() + r() + r();
		const probWinA = r() / sum;
		const probDraw = r() / sum;
		return {
			prob_win_a: +probWinA.toFixed(3),
			prob_draw: +probDraw.toFixed(3),
			prob_win_b: +(1 - probWinA - probDraw).toFixed(3),
			likely_score: [Math.floor(Math.random() * 6), Math.floor(Math.random() * 6)]
		} as T;
	}

	if (path === '/simulate-group') {
		const req = body ? JSON.parse(body) : {};
		const teamIds: string[] = req.teams ?? [];

		const records = teamIds.map((id) => {
			let won = 0;
			let drawn = 0;
			let lost = 0;
			let gf = 0;
			let ga = 0;

			for (let i = 0; i < 3; i++) {
				const goalsA = Math.floor(Math.random() * 5);
				const goalsB = Math.floor(Math.random() * 4);
				gf += goalsA;
				ga += goalsB;
				if (goalsA > goalsB) won++;
				else if (goalsA < goalsB) lost++;
				else drawn++;
			}

			return {
				team_id: id,
				won,
				drawn,
				lost,
				goals_for: gf,
				goals_against: ga,
				points: won * 3 + drawn,
				advancement_pct: +Math.random().toFixed(2)
			};
		});

		records.sort(
			(a, b) =>
				b.points - a.points ||
				b.goals_for - b.goals_against - (a.goals_for - a.goals_against) ||
				b.goals_for - a.goals_for
		);

		return {
			standings: records.map((r) => ({
				team_id: r.team_id,
				won: r.won,
				drawn: r.drawn,
				lost: r.lost,
				goals_for: r.goals_for,
				goals_against: r.goals_against,
				points: r.points,
				advancement_pct: r.advancement_pct
			}))
		} as T;
	}

	if (path === '/simulate-bracket') {
		return simulateBracket(body) as T;
	}

	if (path === '/simulate-champions') {
		return simulateChampions(body) as T;
	}

	console.warn(`mockResponse: no mock for "${path}"`);
	return {} as T;
}

export async function apiClient<T>(path: string, options?: RequestInit): Promise<T> {
	const body = options?.body as string | undefined;
	if (USE_MOCK) return mockResponse<T>(path, body);

	const res = await fetch(`${API_BASE}${path}`, {
		...options,
		headers: { 'Content-Type': 'application/json', ...options?.headers }
	});
	if (!res.ok) {
		// Best-effort parse of {error, detail} per API_CONTRACT.md. Falls back to statusText.
		let message = res.statusText;
		let detail: string | undefined;
		try {
			const err = (await res.json()) as { error?: string; detail?: string };
			if (err.error) message = err.error;
			if (err.detail) detail = err.detail;
		} catch {
			// not JSON or empty; keep statusText
		}
		throw new ApiError(message, res.status, detail);
	}
	return res.json() as Promise<T>;
}
