
export interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeTeamId: number;
  awayTeamId: number;
  homeScore: number | null; // Nullable for upcoming matches
  awayScore: number | null;
  date: string;
  time?: string; // For display
  league: string;
  leagueLogo?: string; // URL for the league logo
  stadium: string;
  status: string; // 'NS' (Not Started), 'FT' (Full Time), 'LIVE', etc.
  possession?: { home: number; away: number };
  tacticalSummary?: string;
  searchQuery: string; // Query used to ground the analysis
}

export interface PlayerPosition {
  id: number;
  x: number; // 0-100 percentage of field width
  y: number; // 0-100 percentage of field height
  name: string;
  number: number;
  heat: number; // 0-1 intensity
}

export interface StructuredTacticalAnalysis {
  winningReason: string;
  keySubstitution: string;
  tacticalRating: number;
  matchNarrative: string;
}

export interface CoachProfile {
  name: string;
  style: string;
  strengths: string;
  suitable_teams: string;
}

export interface FullMatchReport {
  match_story: string;
  tactical_analysis: string;
  home_coach_profile: CoachProfile;
  away_coach_profile: CoachProfile;
}

export interface GeminiAnalysisResult {
  structured: StructuredTacticalAnalysis | null;
  fullReport?: FullMatchReport | null; // Added field for the detailed Arabic report
  markdown: string; // Fallback or full text
  sources: Array<{ title: string; uri: string }>;
}

export interface MatchEvent {
  time: { elapsed: number; extra?: number };
  team: { id: number; logo: string };
  player: { name: string };
  assist: { name: string | null };
  type: "Goal" | "Card" | "subst" | "Var";
  detail: string;
}

export interface LineupPlayer {
  id: number;
  name: string;
  number: number;
  pos: string; // "G", "D", "M", "F"
  grid: string | null; // "3:1" format
}

export interface TeamLineup {
  team: { id: number; name: string; logo: string; colors?: any };
  coach: { id: number; name: string; photo: string };
  formation: string;
  startXI: { player: LineupPlayer }[];
  substitutes: { player: LineupPlayer }[];
}

// New Interfaces for Search & League Stats
export interface StandingItem {
  rank: number;
  team: { id: number; name: string; logo: string };
  points: number;
  goalsDiff: number;
  all: {
    played: number;
    win: number;
    draw: number;
    lose: number;
    goals: { for: number; against: number };
  };
  form: string;
}

export interface TopScorer {
  player: { id: number; name: string; photo: string };
  statistics: {
    team: { id: number; name: string; logo: string };
    goals: { total: number; assists: number };
    games: { appearences: number };
  }[];
}

export interface SearchResult {
  teams: Array<{ team: { id: number; name: string; logo: string } }>;
  leagues: Array<{ league: { id: number; name: string; logo: string }; country: { name: string } }>;
}
