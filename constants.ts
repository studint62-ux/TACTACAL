
import { Match, PlayerPosition } from './types';

export const MOCK_MATCHES: Match[] = [
  {
    id: 'm1',
    homeTeam: 'Man City',
    awayTeam: 'Arsenal',
    homeTeamId: 33,
    awayTeamId: 42,
    homeScore: 2,
    awayScore: 2,
    date: 'Sep 22, 2024',
    league: 'Premier League',
    stadium: 'Etihad Stadium',
    status: 'FT',
    possession: { home: 61, away: 39 },
    searchQuery: 'Manchester City vs Arsenal September 2024 match report stats',
  },
  {
    id: 'm2',
    homeTeam: 'Real Madrid',
    awayTeam: 'Barcelona',
    homeTeamId: 541,
    awayTeamId: 529,
    homeScore: 0,
    awayScore: 4,
    date: 'Oct 26, 2024',
    league: 'La Liga',
    stadium: 'Santiago Bernabéu',
    status: 'FT',
    possession: { home: 58, away: 42 },
    searchQuery: 'Real Madrid vs Barcelona October 2024 el clasico stats tactical analysis',
  },
  {
    id: 'm3',
    homeTeam: 'Liverpool',
    awayTeam: 'Leverkusen',
    homeTeamId: 40,
    awayTeamId: 168, // Bayer Leverkusen ID
    homeScore: 4,
    awayScore: 0,
    date: 'Nov 5, 2024',
    league: 'Champions League',
    stadium: 'Anfield',
    status: 'FT',
    possession: { home: 47, away: 53 },
    searchQuery: 'Liverpool vs Bayer Leverkusen November 2024 tactical analysis',
  }
];

// Procedural-like mock positions for visual effect
// In a real app, this would be derived from XY coordinate data from an API
export const getMockPositions = (matchId: string): PlayerPosition[] => {
    const base = [
        // Home Team (Blue/Neon) - Roughly 4-3-3
        { id: 0, x: 50, y: 95, name: "GK", number: 1, heat: 0.2 },
        { id: 2, x: 20, y: 80, name: "LB", number: 3, heat: 0.7 },
        { id: 4, x: 40, y: 85, name: "CB", number: 4, heat: 0.4 },
        { id: 6, x: 60, y: 85, name: "CB", number: 5, heat: 0.4 },
        { id: 8, x: 80, y: 80, name: "RB", number: 2, heat: 0.8 },
        { id: 10, x: 35, y: 60, name: "CM", number: 8, heat: 0.9 },
        { id: 12, x: 65, y: 60, name: "CM", number: 10, heat: 0.9 },
        { id: 14, x: 50, y: 70, name: "CDM", number: 6, heat: 0.6 },
        { id: 16, x: 20, y: 40, name: "LW", number: 11, heat: 0.8 },
        { id: 18, x: 80, y: 40, name: "RW", number: 7, heat: 0.8 },
        { id: 20, x: 50, y: 30, name: "ST", number: 9, heat: 0.9 },

        // Away Team (White/Electric) - Roughly 4-4-2
        { id: 1, x: 50, y: 5, name: "GK", number: 1, heat: 0.2 },
        { id: 3, x: 80, y: 20, name: "LB", number: 3, heat: 0.6 },
        { id: 5, x: 60, y: 15, name: "CB", number: 5, heat: 0.5 },
        { id: 7, x: 40, y: 15, name: "CB", number: 4, heat: 0.5 },
        { id: 9, x: 20, y: 20, name: "RB", number: 2, heat: 0.6 },
        { id: 11, x: 80, y: 45, name: "LM", number: 11, heat: 0.7 },
        { id: 13, x: 60, y: 35, name: "CM", number: 8, heat: 0.8 },
        { id: 15, x: 40, y: 35, name: "CM", number: 6, heat: 0.8 },
        { id: 17, x: 20, y: 45, name: "RM", number: 7, heat: 0.7 },
        { id: 19, x: 45, y: 25, name: "ST", number: 9, heat: 0.5 },
        { id: 21, x: 55, y: 25, name: "ST", number: 10, heat: 0.5 },
    ];
    
    // Scramble positions slightly based on match ID to simulate different games
    return base.map(p => ({
        ...p,
        x: Math.max(5, Math.min(95, p.x + (Math.random() * 10 - 5))),
        y: Math.max(5, Math.min(95, p.y + (Math.random() * 10 - 5))),
    }));
};
