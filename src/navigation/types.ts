import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
};

export type ExploreStackParamList = {
  CountryList: undefined;
  CountryDetail: { countryCode: string };
  NoteEditor: {
    countryCode: string;
    countryName: string;
    noteId?: string;
  };
};

export type FavouritesStackParamList = {
  FavouritesHome: undefined;
  CountryDetail: { countryCode: string };
  NoteEditor: {
    countryCode: string;
    countryName: string;
    noteId?: string;
  };
};

export type JournalStackParamList = {
  JournalHome: undefined;
  CountryDetail: { countryCode: string };
  NoteEditor: {
    countryCode: string;
    countryName: string;
    noteId?: string;
  };
};

export type RootTabParamList = {
  ExploreTab: NavigatorScreenParams<ExploreStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
  JournalTab: NavigatorScreenParams<JournalStackParamList>;
  SettingsTab: undefined;
};