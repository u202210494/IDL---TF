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

export interface Match {
	id: string;
	teamA: string;
	teamB: string;
	groupStage: boolean;
}

export interface Standing {
	team_id: string;
	won: number;
	drawn: number;
	lost: number;
	goals_for: number;
	goals_against: number;
	points: number;
	advancement_pct: number;
}
