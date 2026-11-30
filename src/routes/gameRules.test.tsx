import React from 'react';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { useStore } from '../useStore';
import { defaultGameInfo } from '../constants';
import { GameInfo, QuizInfo } from '../types';
import ConfigureGame from './ConfigureGame';
import PlayQuiz from './PlayQuiz';

jest.setTimeout(30000);

jest.mock('../useStore', () => ({ useStore: jest.fn() }));
jest.mock('../helpers/track', () => ({ track: jest.fn() }));
jest.mock('react-confetti-boom', () => () => null);
jest.mock('nanoid', () => ({ nanoid: () => 'test-id' }));

const getQuiz = jest.fn();
const getGameData = jest.fn();
const addGame = jest.fn();
const updateGame = jest.fn();

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

function makeQuiz(questionCount: number): QuizInfo {
  return {
    quizId: 1,
    name: 'Test quiz',
    categories: [
      {
        categoryId: 1,
        categoryName: 'General',
        questions: Array.from({ length: questionCount }, (_, index) => ({
          questionId: `${index + 1}`,
          categoryId: 1,
          text: `Question text ${index + 1}`,
          points: 100,
          options: [
            { optionId: 1, text: 'Right choice', isCorrect: true },
            { optionId: 2, text: 'Wrong choice', isCorrect: false },
          ],
        })),
      },
    ],
  };
}

function makeGame(questionCount: number, overrides: Partial<GameInfo> = {}): GameInfo & { quiz: QuizInfo[] } {
  return {
    ...defaultGameInfo,
    currentTeamId: 1,
    teams: [1, 2, 3].map((teamId) => ({
      teamId,
      name: `Team ${teamId}`,
      score: 0,
      players: '',
      avatarColor: 'blue',
      selectedOptions: [],
    })),
    ...overrides,
    quiz: [makeQuiz(questionCount)],
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  (useStore as unknown as jest.Mock).mockReturnValue({
    getQuiz,
    getGameData,
    addGame,
    updateGame,
    showModal: jest.fn(),
    showAlert: jest.fn(),
    markGameCompleted: jest.fn(),
  });
  addGame.mockResolvedValue({ gameId: 1 });
  updateGame.mockResolvedValue(undefined);
});

afterEach(() => jest.restoreAllMocks());

function renderConfiguration() {
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<ConfigureGame quizId="1" />} />
        <Route path="/play-game/guest/1" element={<div>Game opened</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

function renderGame() {
  return render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<PlayQuiz gameId="1" userName="guest" />} />
        <Route path="/configure-game/guest/1" element={<div>Game configuration</div>} />
        <Route path="/my-quizzes/guest" element={<h1>My quizzes</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function answerQuestion(
  user: ReturnType<typeof userEvent.setup>,
  questionNumber: number,
  correct = true,
  expectedResponses = questionNumber,
) {
  await user.click(screen.getByRole('button', { name: new RegExp(`^Question ${questionNumber}\\b`) }));
  await user.click(screen.getByRole('checkbox', { name: correct ? 'Right choice' : 'Wrong choice' }));
  await user.click(screen.getByText('Submit', { selector: 'button[type="button"]' }));
  await waitFor(() => expect(screen.getByLabelText(correct ? 'Right choice' : 'Wrong choice')).toBeChecked());
  await waitFor(() => expect(updateGame).toHaveBeenCalledTimes(expectedResponses));
}

test('blocks one question and three teams with an explanation, including form submission', async () => {
  const user = userEvent.setup();
  getQuiz.mockResolvedValue(makeQuiz(1));
  renderConfiguration();
  await screen.findByText('Configure game for Test quiz');
  const addTeam = screen.getByRole('button', { name: /Add team/ });
  await user.click(addTeam);
  for (const [index, input] of screen.getAllByPlaceholderText('Enter team name').entries()) {
    await user.type(input, `Team ${index + 1}`);
  }
  expect(screen.getByRole('alert')).toHaveTextContent('fewer questions (1) than teams (3)');
  expect(screen.getByRole('button', { name: /Play Game/ })).toBeDisabled();
  await act(async () => {
    screen.getByRole<HTMLFormElement>('form', { name: /Configure game/ }).requestSubmit();
  });
  expect(addGame).not.toHaveBeenCalled();
  expect(screen.queryByText('Game opened')).not.toBeInTheDocument();
});

test.each([3, 4])('starts a configuration with %i questions and three teams', async (questionCount) => {
  const user = userEvent.setup();
  getQuiz.mockResolvedValue(makeQuiz(questionCount));
  renderConfiguration();
  expect(screen.getByText('Loading...')).toBeInTheDocument();
  await screen.findByText('Configure game for Test quiz');
  await user.click(screen.getByRole('button', { name: /Add team/ }));
  for (const [index, input] of screen.getAllByPlaceholderText('Enter team name').entries()) {
    await user.type(input, `Team ${index + 1}`);
  }
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Play Game/ }));
  expect(await screen.findByText('Game opened')).toBeInTheDocument();
  expect(addGame).toHaveBeenCalledTimes(1);
});

test('lets the user fix a configuration by removing a team', async () => {
  const user = userEvent.setup();
  getQuiz.mockResolvedValue(makeQuiz(2));
  renderConfiguration();
  await screen.findByText('Configure game for Test quiz');
  await user.click(screen.getByRole('button', { name: /Add team/ }));
  expect(screen.getByRole('button', { name: /Play Game/ })).toBeDisabled();
  await user.click(screen.getByRole('button', { name: 'Remove team 3' }));
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Play Game/ })).toBeEnabled();
});

test('offers configuration instead of declaring a draw for an existing undersized game', async () => {
  const user = userEvent.setup();
  getGameData.mockResolvedValue(makeGame(1));
  renderGame();
  expect(await screen.findByRole('alert')).toHaveTextContent('fewer questions (1) than teams (3)');
  expect(screen.queryByText(/It is a draw/)).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Question 1/ })).not.toBeInTheDocument();
  expect(updateGame).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Configure a new game' }));
  expect(await screen.findByText('Game configuration')).toBeInTheDocument();
});

test('returns to the top when a question is opened from its category', async () => {
  const user = userEvent.setup();
  getGameData.mockResolvedValue(makeGame(6));
  renderGame();

  const questionButton = await screen.findByRole('button', { name: /^Question 6\b/ });
  expect(window.scrollTo).not.toHaveBeenCalled();
  await user.click(questionButton);

  expect(screen.getByText('Question text 6')).toBeInTheDocument();
  expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
});

test('returns to My quizzes while playing', async () => {
  const user = userEvent.setup();
  getGameData.mockResolvedValue(makeGame(3));
  renderGame();

  await user.click(await screen.findByRole('button', { name: 'Back to My quizzes' }));

  expect(screen.getByRole('heading', { name: 'My quizzes' })).toBeVisible();
});

test('opens the mobile scoreboard with the latest scores and returns focus when it closes', async () => {
  const user = userEvent.setup();
  getGameData.mockResolvedValue(makeGame(3));
  renderGame();

  const scoresButton = await screen.findByRole('button', { name: 'Scores' });
  await answerQuestion(user, 1);
  await user.click(scoresButton);

  const scores = within(screen.getByRole('dialog', { name: 'Scores' }));
  expect(scores.getByText('Team 1')).toBeInTheDocument();
  expect(scores.getByText('100.00')).toBeInTheDocument();
  expect(scores.getAllByText('0.00')).toHaveLength(2);

  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog', { name: 'Scores' })).not.toBeInTheDocument();
  expect(scoresButton).toHaveFocus();
});

test.each([3, 4, 6, 7])(
  'plays full rounds with %i questions, preserving scores and leaving extra questions',
  async (questionCount) => {
    const user = userEvent.setup();
    getGameData.mockResolvedValue(makeGame(questionCount, { negativePointsMultiplier: -0.25 }));
    renderGame();
    await screen.findByText('Play game for Test quiz');
    const playableQuestionCount = Math.floor(questionCount / 3) * 3;
    for (let question = 1; question <= playableQuestionCount; question++) {
      expect(screen.queryByText(/has won|have won|It is a draw/)).not.toBeInTheDocument();
      await answerQuestion(user, question, question !== 2);
      if (question < playableQuestionCount) {
        await user.click(screen.getByRole('button', { name: 'Continue' }));
      }
    }
    expect(screen.getByText(/Team 1 and Team 3 have won the game/)).toBeInTheDocument();
    expect(screen.getAllByText(`${questionCount >= 6 ? '200' : '100'}.00`)).toHaveLength(2);
    expect(screen.getByText(questionCount >= 6 ? '75.00' : '-25.00')).toBeInTheDocument();
    expect(updateGame).toHaveBeenLastCalledWith(expect.objectContaining({ isComplete: true, nextTeamId: 0 }));
    await user.click(screen.getByRole('button', { name: 'Show question list' }));
    await user.click(screen.getByRole('button', { name: new RegExp(`^Question ${questionCount}\\b`) }));
    expect(screen.queryAllByText('Unanswered')).toHaveLength(questionCount - playableQuestionCount);
    expect(screen.queryByRole('button', { name: 'Continue' })).not.toBeInTheDocument();
    expect(updateGame).toHaveBeenCalledTimes(playableQuestionCount);
  },
);

test('resumes the last answered question and completes the current round', async () => {
  const user = userEvent.setup();
  const game = makeGame(4);
  game.currentTeamId = 2;
  game.teams[0].score = 100;
  game.teams[0].selectedOptions = [{ questionId: '1', selectedOptionIds: [1] }];
  getGameData.mockResolvedValue(game);
  renderGame();
  expect(await screen.findByText('Question text 1')).toBeInTheDocument();
  expect(screen.queryByText(/has won|It is a draw/)).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await answerQuestion(user, 2, true, 1);
  expect(screen.queryByText(/has won|It is a draw/)).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await answerQuestion(user, 3, true, 2);
  expect(screen.getByText(/It is a draw/)).toBeInTheDocument();
});

test.each([1, 4])('preserves the results of a completed game with %i questions', async (questionCount) => {
  const game = makeGame(questionCount, { isComplete: true, currentTeamId: 0 });
  game.teams[0].score = 100;
  getGameData.mockResolvedValue(game);
  renderGame();
  expect(await screen.findByText(/Team 1 has won the game with 100 points/)).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(updateGame).not.toHaveBeenCalled();
});

test('resumes before the last turn of a round without ending early', async () => {
  const user = userEvent.setup();
  const game = makeGame(3);
  game.currentTeamId = 3;
  game.teams[0].score = 100;
  game.teams[0].selectedOptions = [{ questionId: '1', selectedOptionIds: [1] }];
  game.teams[1].selectedOptions = [{ questionId: '2', selectedOptionIds: [2] }];
  getGameData.mockResolvedValue(game);
  renderGame();
  expect(await screen.findByText('Question text 2')).toBeInTheDocument();
  expect(screen.queryByText(/has won|have won|It is a draw/)).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await answerQuestion(user, 3, false, 1);
  expect(screen.getByText(/Team 1 has won the game with 100 points/)).toBeInTheDocument();
});
