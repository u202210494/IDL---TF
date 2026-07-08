export interface Team {
	id: string;
	name: string;
	group: string;
	fifaRanking: number;
}

export interface Group {
	id: string;
	teams: Team[];
}

export interface Standing {
	team_id: string;
	won: number;
	drawn: number;
	lost: number;
	goals_for: number;
	goals_against: number;
	points: number;
	// advancement_pct is a 0-1 fraction per API_CONTRACT.md:116. UI multiplies by 100.
	advancement_pct: number;
}

export interface BracketMatch {
	match_id: string;
	team_a: string;
	team_b: string;
	prob_a: number;
	prob_b: number;
	likely_score: [number, number];
	winner: string | null;
	forced: boolean;
}

export interface BracketSimulation {
	round_of_32: BracketMatch[];
	round_of_16: BracketMatch[];
	quarterfinals: BracketMatch[];
	semifinals: BracketMatch[];
	final: BracketMatch | null;
}

export interface ForcedResultEntry {
	winner: string;
	score: [number, number];
}

export type ForcedResults = Record<string, ForcedResultEntry>;

export interface Champion {
	team_id: string;
	team_name: string;
	// win_probability is 0-1 fraction per API_CONTRACT.md:411. UI multiplies by 100.
	win_probability: number;
	historical_titles: number;
}

export interface ChampionSimulation {
	champions: Champion[];
}
