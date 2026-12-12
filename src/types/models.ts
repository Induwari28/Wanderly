export type ThemeMode = 'light' | 'dark';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  token: string;
}

export interface Country {
  cca3: string;
  name: {
    common: string;
    official: string;
  };
  capital?: string[];
  region: string;
  subregion?: string;
  population: number;
  area?: number;
  flags: {
    png: string;
    svg?: string;
  };
  currencies?: Record<string, { name: string; symbol?: string }>;
  languages?: Record<string, string>;
  borders?: string[];
  timezones?: string[];
}

export interface TravelNote {
  id: string;
  countryCode: string;
  countryName: string;
  title: string;
  body: string;
  visitDate: string;
  photoUris: string[];
  isFavorite: boolean;
  updatedAt: string;
}