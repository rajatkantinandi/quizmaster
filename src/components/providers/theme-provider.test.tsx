import React from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, useTheme } from './theme-provider';

function ThemeControl() {
  const { theme, toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>Use {theme === 'dark' ? 'light' : 'dark'} theme</button>;
}

function renderTheme() {
  return render(
    <ThemeProvider>
      <ThemeControl />
    </ThemeProvider>,
  );
}

function setMediaPreferences({ isDesktop = true, prefersDark = true } = {}) {
  const mediaQuery = (media: string, matches: boolean) =>
    Object.assign(new EventTarget(), { media, matches, onchange: null, addListener: jest.fn(), removeListener: jest.fn() });
  const desktop = mediaQuery('(min-width: 768px)', isDesktop);
  const systemDark = mediaQuery('(prefers-color-scheme: dark)', prefersDark);
  window.matchMedia = jest.fn((query) => (query === desktop.media ? desktop : systemDark));
  return { desktop, systemDark };
}

function changeMediaPreference(query: EventTarget & { matches: boolean }, matches: boolean) {
  act(() => {
    query.matches = matches;
    query.dispatchEvent(new Event('change'));
  });
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
  setMediaPreferences();
});

test('uses the system dark preference without a saved choice', () => {
  renderTheme();
  expect(screen.getByRole('button', { name: 'Use light theme' })).toBeInTheDocument();
  expect(document.documentElement).toHaveClass('dark');
  expect(document.documentElement.style.colorScheme).toBe('dark');
});

test('keeps an explicit light choice when the system prefers dark', () => {
  localStorage.setItem('theme', 'light');
  renderTheme();
  expect(document.documentElement).toHaveClass('light');
  expect(screen.getByRole('button', { name: 'Use dark theme' })).toBeInTheDocument();
});

test('ignores an invalid saved theme', () => {
  localStorage.setItem('theme', 'invalid');
  renderTheme();
  expect(document.documentElement).toHaveClass('dark');
});

test('follows live system changes on a phone with a saved desktop theme', () => {
  const { desktop, systemDark } = setMediaPreferences({ isDesktop: false });
  localStorage.setItem('theme', 'light');
  renderTheme();

  expect(document.documentElement).toHaveClass('dark');

  changeMediaPreference(systemDark, false);
  expect(document.documentElement).toHaveClass('light');
  expect(document.documentElement.style.colorScheme).toBe('light');

  changeMediaPreference(systemDark, true);
  expect(document.documentElement).toHaveClass('dark');

  changeMediaPreference(desktop, true);
  expect(document.documentElement).toHaveClass('light');
});

test('follows system changes on desktop until the user chooses a theme', async () => {
  const { systemDark } = setMediaPreferences();
  const user = userEvent.setup();
  renderTheme();

  changeMediaPreference(systemDark, false);
  expect(document.documentElement).toHaveClass('light');
  await user.click(screen.getByRole('button', { name: 'Use dark theme' }));
  expect(document.documentElement).toHaveClass('dark');

  changeMediaPreference(systemDark, true);
  changeMediaPreference(systemDark, false);
  expect(document.documentElement).toHaveClass('dark');
});

test('remembers a theme change after the app is mounted again', async () => {
  const user = userEvent.setup();
  const { unmount } = renderTheme();
  await user.click(screen.getByRole('button', { name: 'Use light theme' }));
  expect(document.documentElement).toHaveClass('light');
  expect(localStorage.getItem('theme')).toBe('light');
  unmount();

  renderTheme();
  expect(screen.getByRole('button', { name: 'Use dark theme' })).toBeInTheDocument();
  expect(document.documentElement).toHaveClass('light');
});
