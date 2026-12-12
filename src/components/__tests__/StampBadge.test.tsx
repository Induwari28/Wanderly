import { describe, expect, it, jest } from '@jest/globals';
import React from 'react';
import { render } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { store } from '../../app/store';
import { StampBadge } from '../StampBadge';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(() => Promise.resolve(null)),
  setItemAsync: jest.fn(() => Promise.resolve()),
}));

describe('StampBadge', () => {
  it('renders uppercase postmark label text', async () => {
    const { getByText } = await render(
      <Provider store={store}>
        <StampBadge label="Asia" variant="primary" />
      </Provider>
    );
    expect(getByText('ASIA')).toBeTruthy();
  });
});