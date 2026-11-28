import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { useStore } from '../../useStore';
import AppLayout from './index';

jest.mock('../../useStore', () => ({ useStore: jest.fn() }));
jest.mock('../../helpers/authHelper', () => ({ isValidUser: true }));
jest.mock('../../helpers/track', () => ({ track: jest.fn() }));
jest.mock('@/components/providers/theme-provider', () => ({
  useTheme: () => ({ theme: 'light', canToggleTheme: false, toggleTheme: jest.fn() }),
}));
jest.mock('../Quizzes', () => () => null);
jest.mock('../ConfigureQuiz', () => () => null);
jest.mock('../CreateQuiz', () => () => null);
jest.mock('../ConfigureGame', () => () => null);
jest.mock('../PlayQuiz', () => () => null);
jest.mock('../Catalog', () => () => null);

test('opens mobile quiz search and returns focus on Escape', async () => {
  const user = userEvent.setup();
  const searchQuiz = jest.fn();
  (useStore as unknown as jest.Mock).mockReturnValue({ quizzes: [], searchQuery: '', searchQuiz });
  render(
    <MemoryRouter initialEntries={['/catalog/guest']}>
      <Routes>
        <Route path="/:viewType/:userName" element={<AppLayout />} />
      </Routes>
    </MemoryRouter>,
  );

  expect(screen.queryByRole('button', { name: 'Use dark theme' })).not.toBeInTheDocument();
  const searchButton = screen.getByRole('button', { name: 'Show quiz search' });
  expect(searchButton).toHaveAttribute('aria-expanded', 'false');
  await user.click(searchButton);

  const searchInput = screen.getByRole('searchbox', { name: 'Search by quiz name' });
  expect(screen.getByRole('button', { name: 'Hide quiz search' })).toHaveAttribute('aria-expanded', 'true');
  expect(searchInput).toHaveFocus();
  await user.keyboard('q');
  expect(searchQuiz).toHaveBeenCalledWith('q');

  await user.keyboard('{Escape}');
  expect(searchButton).toHaveAttribute('aria-expanded', 'false');
  expect(searchButton).toHaveFocus();
});
