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

function setSystemTheme(prefersDark = true) {
  const systemDark = Object.assign(new EventTarget(), { matches: prefersDark });
  window.matchMedia = jest.fn().mockReturnValue(systemDark);
  return systemDark;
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
  setSystemTheme();
});

test('uses the system dark preference without a saved choice', () => {
  renderTheme();
  expect(screen.getByRole('button', { name: 'Use light theme' })).toBeInTheDocument();
  expect(document.documentElement).toHaveClass('dark');
  expect(document.documentElement.style.colorScheme).toBe('dark');
});

test('keeps an explicit light choice when the system prefers dark', () => {
  localStorage.setItem('themePreference', 'light');
  renderTheme();
  expect(document.documentElement).toHaveClass('light');
  expect(screen.getByRole('button', { name: 'Use dark theme' })).toBeInTheDocument();
});

test('ignores an invalid saved theme', () => {
  localStorage.setItem('themePreference', 'invalid');
  renderTheme();
  expect(document.documentElement).toHaveClass('dark');
});

test('follows the system when an older version saved a theme', () => {
  const systemDark = setSystemTheme();
  localStorage.setItem('theme', 'light');
  renderTheme();

  expect(document.documentElement).toHaveClass('dark');

  changeMediaPreference(systemDark, false);
  expect(document.documentElement).toHaveClass('light');
  expect(document.documentElement.style.colorScheme).toBe('light');

  changeMediaPreference(systemDark, true);
  expect(document.documentElement).toHaveClass('dark');
});

test('follows system changes until the user chooses a theme', async () => {
  const systemDark = setSystemTheme();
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
  unmount();

  renderTheme();
  expect(screen.getByRole('button', { name: 'Use dark theme' })).toBeInTheDocument();
  expect(document.documentElement).toHaveClass('light');
});
