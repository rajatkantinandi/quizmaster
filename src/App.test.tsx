import { StrictMode } from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./routes/AppLayout', () => () => <h1>My quizzes</h1>);
jest.mock('./helpers/track', () => ({ track: jest.fn() }));

test('opens My quizzes with Strict Mode enabled', () => {
  window.history.replaceState(null, '', '/my-quizzes/guest');

  render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

  expect(screen.getByRole('heading', { name: 'My quizzes' })).toBeVisible();
});
