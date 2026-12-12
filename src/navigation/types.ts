import { NavigatorScreenParams } from '@react-navigation/native';

export type ExploreStackParamList = {
  CountryList: undefined;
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
  JournalTab: NavigatorScreenParams<JournalStackParamList>;
  SettingsTab: undefined;
};