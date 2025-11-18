export interface NormalizedTeam {
  team_id: number;
  name: string;
  nickname?: string;
  abbreviation?: string;
  is_away?: boolean;
  is_home?: boolean;
  [key: string]: any;
}

export interface Team extends NormalizedTeam {}

export interface Score {
  event_status?: string;
  score_away?: number;
  score_home?: number;
  [key: string]: any;
}

export interface Event {
  event_id: string;
  sport_id: number;
  event_date: string;
  teams?: Team[];
  teams_normalized?: NormalizedTeam[];
  score?: Score;
  [key: string]: any;
}

export interface Sport {
  sport_id: number;
  key?: string;
  title?: string;
  group?: string;
  active?: boolean;
  [key: string]: any;
}

export type MatchSummary = Event & {
  /** Unikátne id, ktoré používame v UI, napr. `${sportId}_${event_id}` */
  id: string;
  /** Stringová verzia sport_id kvôli URL a localStorage */
  sportId: string;
};