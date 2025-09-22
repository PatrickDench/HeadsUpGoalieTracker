export interface Goalie {
  id: string;
  name: string;
  number?: string;
  team?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Game {
  id: string;
  date: Date;
  opponent: string;
  location: string;
  goalieId: string;
  goalieName: string;
  shots: number;
  goalsAgainst: number;
  rebounds: Rebound[];
  syncStatus: 'not_uploaded' | 'uploading' | 'uploaded';
  createdAt: Date;
  updatedAt: Date;
}

export interface Rebound {
  id: string;
  category: ReboundCategory;
  shotLocation: ShotLocation;
  timestamp: Date;
}

export type ReboundCategory = 'Possession' | 'Corners' | 'Square' | 'Weakside' | 'Goal';

export interface ShotLocation {
  x: number; // 0-1 normalized position
  y: number; // 0-1 normalized position
  zone: string; // Description of the zone (e.g., "Helmet", "Chest", "Left Leg Pad")
}

export const REBOUND_CATEGORIES: {[key in ReboundCategory]: number} = {
  'Possession': 5,
  'Corners': 4,
  'Square': 3,
  'Weakside': 2,
  'Goal': 1,
};

export interface HeatmapData {
  goalieId: string;
  zones: {
    [zone: string]: {
      count: number;
      totalScore: number;
      averageScore: number;
    };
  };
}
