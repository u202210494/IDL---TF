import type { Team } from '$lib/types';

export const TEAMS: Team[] = [
	// Group A
	{ id: 'MEX', name: 'Mexico', group: 'A', fifaRanking: 14 },
	{ id: 'CZE', name: 'Czechia', group: 'A', fifaRanking: 40 },
	{ id: 'KOR', name: 'South Korea', group: 'A', fifaRanking: 25 },
	{ id: 'RSA', name: 'South Africa', group: 'A', fifaRanking: 60 },

	// Group B
	{ id: 'CAN', name: 'Canada', group: 'B', fifaRanking: 30 },
	{ id: 'BIH', name: 'Bosnia and Herzegovina', group: 'B', fifaRanking: 64 },
	{ id: 'QAT', name: 'Qatar', group: 'B', fifaRanking: 56 },
	{ id: 'SUI', name: 'Switzerland', group: 'B', fifaRanking: 19 },

	// Group C
	{ id: 'BRA', name: 'Brazil', group: 'C', fifaRanking: 5 },
	{ id: 'MAR', name: 'Morocco', group: 'C', fifaRanking: 7 },
	{ id: 'HAI', name: 'Haiti', group: 'C', fifaRanking: 83 },
	{ id: 'SCO', name: 'Scotland', group: 'C', fifaRanking: 42 },

	// Group D
	{ id: 'USA', name: 'United States', group: 'D', fifaRanking: 17 },
	{ id: 'AUS', name: 'Australia', group: 'D', fifaRanking: 27 },
	{ id: 'PAR', name: 'Paraguay', group: 'D', fifaRanking: 41 },
	{ id: 'TUR', name: 'Turkey', group: 'D', fifaRanking: 22 },

	// Group E
	{ id: 'GER', name: 'Germany', group: 'E', fifaRanking: 10 },
	{ id: 'CUW', name: 'Curaçao', group: 'E', fifaRanking: 82 },
	{ id: 'CIV', name: 'Ivory Coast', group: 'E', fifaRanking: 33 },
	{ id: 'ECU', name: 'Ecuador', group: 'E', fifaRanking: 23 },

	// Group F
	{ id: 'NED', name: 'Netherlands', group: 'F', fifaRanking: 8 },
	{ id: 'JPN', name: 'Japan', group: 'F', fifaRanking: 18 },
	{ id: 'SWE', name: 'Sweden', group: 'F', fifaRanking: 38 },
	{ id: 'TUN', name: 'Tunisia', group: 'F', fifaRanking: 45 },

	// Group G
	{ id: 'BEL', name: 'Belgium', group: 'G', fifaRanking: 9 },
	{ id: 'EGY', name: 'Egypt', group: 'G', fifaRanking: 29 },
	{ id: 'IRN', name: 'Iran', group: 'G', fifaRanking: 20 },
	{ id: 'NZL', name: 'New Zealand', group: 'G', fifaRanking: 85 },

	// Group H
	{ id: 'ESP', name: 'Spain', group: 'H', fifaRanking: 2 },
	{ id: 'CPV', name: 'Cape Verde', group: 'H', fifaRanking: 67 },
	{ id: 'KSA', name: 'Saudi Arabia', group: 'H', fifaRanking: 61 },
	{ id: 'URU', name: 'Uruguay', group: 'H', fifaRanking: 16 },

	// Group I
	{ id: 'FRA', name: 'France', group: 'I', fifaRanking: 1 },
	{ id: 'SEN', name: 'Senegal', group: 'I', fifaRanking: 15 },
	{ id: 'IRQ', name: 'Iraq', group: 'I', fifaRanking: 57 },
	{ id: 'NOR', name: 'Norway', group: 'I', fifaRanking: 31 },

	// Group J
	{ id: 'ARG', name: 'Argentina', group: 'J', fifaRanking: 3 },
	{ id: 'ALG', name: 'Algeria', group: 'J', fifaRanking: 28 },
	{ id: 'AUT', name: 'Austria', group: 'J', fifaRanking: 24 },
	{ id: 'JOR', name: 'Jordan', group: 'J', fifaRanking: 63 },

	// Group K
	{ id: 'POR', name: 'Portugal', group: 'K', fifaRanking: 6 },
	{ id: 'COL', name: 'Colombia', group: 'K', fifaRanking: 13 },
	{ id: 'COD', name: 'DR Congo', group: 'K', fifaRanking: 46 },
	{ id: 'UZB', name: 'Uzbekistan', group: 'K', fifaRanking: 50 },

	// Group L
	{ id: 'ENG', name: 'England', group: 'L', fifaRanking: 4 },
	{ id: 'CRO', name: 'Croatia', group: 'L', fifaRanking: 11 },
	{ id: 'GHA', name: 'Ghana', group: 'L', fifaRanking: 73 },
	{ id: 'PAN', name: 'Panama', group: 'L', fifaRanking: 34 }
];

export const GROUPS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'] as const;
