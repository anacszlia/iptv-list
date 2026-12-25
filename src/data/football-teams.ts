export type FootballTeam = {
  id: string;
  name: string;
  aliases: string[];
};

export const FOOTBALL_TEAMS: FootballTeam[] = [
  { id: 'flamengo', name: 'Flamengo', aliases: ['flamengo', 'cr flamengo', 'mengao'] },
  { id: 'corinthians', name: 'Corinthians', aliases: ['corinthians', 'sc corinthians', 'timao'] },
  { id: 'palmeiras', name: 'Palmeiras', aliases: ['palmeiras', 'se palmeiras', 'verdao'] },
  { id: 'sao-paulo', name: 'São Paulo', aliases: ['sao paulo', 'sao paulo fc', 'tricolor paulista'] },
  { id: 'santos', name: 'Santos', aliases: ['santos fc', 'santos'] },
  { id: 'vasco', name: 'Vasco', aliases: ['vasco', 'vasco da gama', 'cr vasco'] },
  { id: 'botafogo', name: 'Botafogo', aliases: ['botafogo', 'botafogo fr'] },
  { id: 'fluminense', name: 'Fluminense', aliases: ['fluminense', 'flu'] },
  { id: 'gremio', name: 'Grêmio', aliases: ['gremio', 'gremio fbpa', 'tricolor gaucho'] },
  { id: 'internacional', name: 'Internacional', aliases: ['internacional', 'sc internacional', 'inter de porto alegre', 'colorado'] },
  { id: 'atletico-mg', name: 'Atlético-MG', aliases: ['atletico mg', 'atletico mineiro', 'galo'] },
  { id: 'cruzeiro', name: 'Cruzeiro', aliases: ['cruzeiro', 'cruzeiro ec'] },
  { id: 'athletico-pr', name: 'Athletico-PR', aliases: ['athletico pr', 'athletico paranaense', 'atletico pr', 'furacao'] },
  { id: 'bahia', name: 'Bahia', aliases: ['bahia', 'ec bahia', 'esquadrao'] },
  { id: 'fortaleza', name: 'Fortaleza', aliases: ['fortaleza', 'fortaleza ec', 'leao do pici'] },
  { id: 'bragantino', name: 'Bragantino', aliases: ['bragantino', 'red bull bragantino', 'rb bragantino'] },
  { id: 'vitoria', name: 'Vitória', aliases: ['vitoria', 'ec vitoria'] },
  { id: 'sport', name: 'Sport', aliases: ['sport recife', 'sport club do recife'] },
  { id: 'ceara', name: 'Ceará', aliases: ['ceara', 'ceara sc', 'vozão', 'vozao'] },
  { id: 'juventude', name: 'Juventude', aliases: ['juventude', 'ec juventude'] },
  { id: 'cuiaba', name: 'Cuiabá', aliases: ['cuiaba', 'cuiaba ec'] },
  { id: 'atletico-go', name: 'Atlético-GO', aliases: ['atletico go', 'atletico goianiense'] },
  { id: 'america-mg', name: 'América-MG', aliases: ['america mg', 'america mineiro'] },
  { id: 'coritiba', name: 'Coritiba', aliases: ['coritiba', 'coxa'] },
  { id: 'goias', name: 'Goiás', aliases: ['goias', 'goias ec'] },
  { id: 'criciuma', name: 'Criciúma', aliases: ['criciuma'] },
  { id: 'mirassol', name: 'Mirassol', aliases: ['mirassol'] },
  { id: 'novorizontino', name: 'Novorizontino', aliases: ['novorizontino'] },
  { id: 'chapecoense', name: 'Chapecoense', aliases: ['chapecoense', 'chape'] },
  { id: 'avai', name: 'Avaí', aliases: ['avai'] },
  { id: 'ponte-preta', name: 'Ponte Preta', aliases: ['ponte preta'] },
  { id: 'guarani', name: 'Guarani', aliases: ['guarani'] },
  { id: 'nautico', name: 'Náutico', aliases: ['nautico'] },
  { id: 'remo', name: 'Remo', aliases: ['remo', 'clube do remo'] },
  { id: 'paysandu', name: 'Paysandu', aliases: ['paysandu', 'papao'] },
  { id: 'crb', name: 'CRB', aliases: ['crb'] },
  { id: 'csa', name: 'CSA', aliases: ['csa'] },
  { id: 'vila-nova', name: 'Vila Nova', aliases: ['vila nova'] },
  { id: 'operario-pr', name: 'Operário-PR', aliases: ['operario pr', 'operario ferroviario'] },
  { id: 'amazonas', name: 'Amazonas', aliases: ['amazonas fc'] },
];

export const FOOTBALL_TEAM_BY_ID = Object.fromEntries(FOOTBALL_TEAMS.map((team) => [team.id, team]));
