// FIFA alpha-3 → ISO alpha-2 for flagcdn.com
const FIFA_TO_ISO: Record<string, string> = {
	// Group A
	MEX: 'mx',
	CZE: 'cz',
	KOR: 'kr',
	RSA: 'za',
	// Group B
	CAN: 'ca',
	BIH: 'ba',
	QAT: 'qa',
	SUI: 'ch',
	// Group C
	BRA: 'br',
	MAR: 'ma',
	HAI: 'ht',
	SCO: 'gb-sct',
	// Group D
	USA: 'us',
	AUS: 'au',
	PAR: 'py',
	TUR: 'tr',
	// Group E
	GER: 'de',
	CUW: 'cw',
	CIV: 'ci',
	ECU: 'ec',
	// Group F
	NED: 'nl',
	JPN: 'jp',
	SWE: 'se',
	TUN: 'tn',
	// Group G
	BEL: 'be',
	EGY: 'eg',
	IRN: 'ir',
	NZL: 'nz',
	// Group H
	ESP: 'es',
	CPV: 'cv',
	KSA: 'sa',
	URU: 'uy',
	// Group I
	FRA: 'fr',
	SEN: 'sn',
	IRQ: 'iq',
	NOR: 'no',
	// Group J
	ARG: 'ar',
	ALG: 'dz',
	AUT: 'at',
	JOR: 'jo',
	// Group K
	POR: 'pt',
	COL: 'co',
	COD: 'cd',
	UZB: 'uz',
	// Group L
	ENG: 'gb-eng',
	CRO: 'hr',
	GHA: 'gh',
	PAN: 'pa'
};

export function flagUrl(fifaCode: string): string {
	const code = FIFA_TO_ISO[fifaCode] ?? fifaCode.toLowerCase();
	return `https://flagcdn.com/w40/${code}.png`;
}
