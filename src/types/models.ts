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
    alt?: string;
  };
  currencies?: Record<string, { name: string; symbol?: string }>;
  languages?: Record<string, string>;
  borders?: string[];
  timezones?: string[];
  latlng?: number[];
}

export interface TravelNote {
  id: string;
  countryCode: string; // matches Country.cca3
  countryName: string;
  title: string;
  body: string;
  visitDate: string;
  photoUris: string[]; // supports gallery & camera images
  isFavorite: boolean;
  updatedAt: string;
}

export type ThemeMode = 'light' | 'dark';