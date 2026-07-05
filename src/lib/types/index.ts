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

export interface Prediction {
    probWinA: number;
    probDraw: number;
    probWinB: number;
    likelyScore: [number, number];
}

export interface Standing {
    team: Team;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDifference: number;
    points: number;
    advancementPct: number;
}
