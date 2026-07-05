const API_BASE = import.meta.env.VITE_API_URL ?? '';
export const USE_MOCK = true;

export class ApiError extends Error {
	status: number;
	constructor(message: string, status: number) {
		super(message);
		this.name = 'ApiError';
		this.status = status;
	}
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
	if (!res.ok) throw new ApiError(res.statusText, res.status);
	return res.json() as Promise<T>;
}
