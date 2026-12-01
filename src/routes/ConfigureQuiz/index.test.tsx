import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { getQuizStore } from '../../stores/quizStore';
import { useStore, useStoreValue } from '../../useStore';
import ConfigureQuiz from './index';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

jest.mock('../../useStore', () => ({
  useStore: jest.fn(),
  useStoreValue: jest.fn(),
}));
jest.mock('../../helpers/track', () => ({ track: jest.fn() }));
jest.mock('./QuestionsListPanel', () => ({ onAddQuestion, onEditQuestion, handleMoveQuestions, activeCategory }) => (
  <>
    <button type="button" onClick={onAddQuestion}>
      Add question
    </button>
    <button type="button" onClick={() => onEditQuestion(0)}>
      Edit question
    </button>
    <button type="button" onClick={() => handleMoveQuestions(activeCategory.questions[0].questionId)}>
      Move question
    </button>
    <span>{activeCategory?.questions.length} questions in category</span>
  </>
));
jest.mock('../../components/QuestionEdit', () => ({ question, saveQuestion, ref }) => (
  <form
    ref={ref}
    onSubmit={(event) => {
      event.preventDefault();
      saveQuestion({
        ...question,
        text: 'Valid question',
        options: [{ optionId: 1, text: 'Answer', isCorrect: true }],
      });
    }}
  >
    <span>Question editor</span>
  </form>
));

const exampleQuestion = {
  questionId: 6,
  points: 100,
  text: 'Valid question',
  options: [{ optionId: 1, text: 'Answer', isCorrect: true }],
};

function openQuiz(category, createOrUpdateQuiz = jest.fn(), quizId = '1') {
  const quiz = { name: 'Quiz under review', categories: [category].flat() };
  const store = {
    getQuiz: jest.fn().mockResolvedValue(quiz),
    saveCatalogQuizForPreview: jest.fn().mockResolvedValue(quiz),
    sendBeaconPost: jest.fn(),
    createOrUpdateQuiz,
    showAlert: jest.fn(),
    modal: null,
    showModal: jest.fn(),
  };
  (useStore as unknown as jest.Mock).mockReturnValue(store);
  (useStoreValue as jest.Mock).mockImplementation((key) => store[key]);
  renderQuiz(quizId, quizId === 'preview' ? '/?quizName=Quiz%20under%20review' : '/');
}

function renderQuiz(quizId: string, initialEntry: string) {
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/" element={<ConfigureQuiz quizId={quizId} userName="guest" />} />
        <Route path="/my-quizzes/guest" element={<h1>My quizzes</h1>} />
        <Route path="/catalog/guest" element={<h1>Catalog</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

function renderCatalogPreview(search: string) {
  const store = getQuizStore((update) => update(store), () => store);
  (useStore as unknown as jest.Mock).mockReturnValue(store);
  (useStoreValue as jest.Mock).mockImplementation((key) => store[key]);
  renderQuiz('preview', `/?${search}`);
}

test.each([
  ['slug=science-quiz', 'Science and Nature'],
  ['quizName=Science%20Quiz', 'Science Quiz'],
])('opens a catalog preview from %s', async (search, title) => {
  const originalFetch = global.fetch;
  global.fetch = jest.fn(async (url: string) => {
    if (url.endsWith('catalogList.json')) {
      return {
        ok: true,
        json: async () => [{ slug: 'science-quiz', name: 'Science and Nature', csvFile: 'Science Quiz.csv' }],
      };
    }

    if (url.endsWith('Science%20Quiz.csv')) {
      return {
        ok: true,
        text: async () => 'Category name,Science\nQuestion 1,Points,Option 1 ✅,Option 2\nWhich is a planet?,100,Mars,Sun',
      };
    }

    return { ok: false, status: 404 };
  }) as jest.Mock;

  try {
    renderCatalogPreview(search);

    expect(await screen.findByRole('heading', { name: title })).toBeVisible();
    expect(screen.getByText('1 questions in category')).toBeVisible();
  } finally {
    global.fetch = originalFetch;
  }
});

test('shows an error when the catalog has no quiz with the requested slug', async () => {
  const originalFetch = global.fetch;
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [] });

  try {
    renderCatalogPreview('slug=unknown');

    expect(await screen.findByRole('alert')).toHaveTextContent('Catalog quiz not found.');
  } finally {
    global.fetch = originalFetch;
  }
});

test.each([
  [404, 'Catalog quiz not found.'],
  [503, 'Could not load this catalog quiz. Please try again.'],
])('shows an error and a way back to the catalog when the quiz request returns %s', async (status, message) => {
  const originalFetch = global.fetch;
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status });

  try {
    renderCatalogPreview('quizName=Unavailable%20quiz');

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    await userEvent.click(screen.getByRole('button', { name: 'Back to Catalog' }));
    expect(screen.getByRole('heading', { name: 'Catalog' })).toBeVisible();
  } finally {
    global.fetch = originalFetch;
  }
});

test.each([
  ['1', 'My quizzes'],
  ['preview', 'Catalog'],
])('returns from quiz %s to %s', async (quizId, destination) => {
  const user = userEvent.setup();
  openQuiz({ categoryId: 8, categoryName: 'General', questions: [exampleQuestion] }, undefined, quizId);

  await user.click(await screen.findByRole('button', { name: `Back to ${destination}` }));

  expect(screen.getByRole('heading', { name: destination })).toBeVisible();
});

test('opens the question dialog before loading the editor', async () => {
  let finishOpening: () => void;
  const opening = new Promise<void>((resolve) => {
    finishOpening = resolve;
  });
  const originalGetAnimations = Object.getOwnPropertyDescriptor(Element.prototype, 'getAnimations');
  Object.defineProperty(Element.prototype, 'getAnimations', {
    configurable: true,
    value: () => [{ finished: opening }],
  });

  try {
    openQuiz({ categoryId: 8, categoryName: 'General', questions: [] });
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Add question' }));

    expect(screen.getByRole('dialog', { name: 'Add new question' })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('Loading editor');
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    expect(screen.queryByText('Question editor')).not.toBeInTheDocument();

    await act(async () => finishOpening());
    expect(screen.getByText('Question editor')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
  } finally {
    if (originalGetAnimations) {
      Object.defineProperty(Element.prototype, 'getAnimations', originalGetAnimations);
    } else {
      Reflect.deleteProperty(Element.prototype, 'getAnimations');
    }
  }
});

test('saves a new question once while the write is pending', async () => {
  let finishSave: () => void;
  const persist = jest.fn().mockReturnValue(
    new Promise<void>((resolve) => {
      finishSave = resolve;
    }),
  );
  openQuiz({ categoryId: 8, categoryName: 'General', questions: [] }, persist);
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'Add question' }));
  const save = await screen.findByRole('button', { name: 'Save' });
  await user.click(save);
  expect(save).toBeDisabled();
  await user.click(save);
  expect(persist).toHaveBeenCalledTimes(1);

  await act(async () => finishSave());
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByText('1 questions in category')).toBeVisible();
});

test.each([undefined, 0])('opens and saves existing questions for category id %s', async (categoryId) => {
  const persist = jest.fn();
  openQuiz({ categoryId, categoryName: 'Older category', questions: [exampleQuestion] }, persist);
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'Edit question' }));
  expect(screen.getByText('Question editor')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(persist).toHaveBeenCalledWith(
    expect.objectContaining({
      categories: [
        expect.objectContaining({
          categoryId: 0,
          questions: [expect.objectContaining({ questionId: 6, categoryId: 0 })],
        }),
      ],
    }),
  );
});

test('blocks completion when a question has fractional points', async () => {
  const persist = jest.fn();
  openQuiz({ categoryId: 8, categoryName: 'General', questions: [{ ...exampleQuestion, points: 0.5 }] }, persist);
  const user = userEvent.setup();
  await screen.findByText('Question editor');
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  await user.click(screen.getByRole('button', { name: 'Complete quiz' }));
  expect(persist).not.toHaveBeenCalled();
});

test('moves only the selected question and saves both categories together', async () => {
  const persist = jest.fn();
  const remainingQuestion = { ...exampleQuestion, questionId: 7, categoryId: 8 };
  openQuiz(
    [
      { categoryId: 8, categoryName: 'Source', questions: [{ ...exampleQuestion, categoryId: 8 }, remainingQuestion] },
      { categoryId: 0, categoryName: 'Destination', questions: [] },
    ],
    persist,
  );
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'Move question' }));
  await user.click(screen.getByRole('button', { name: 'Move' }));
  expect(persist).toHaveBeenCalledTimes(1);
  expect(persist).toHaveBeenCalledWith(
    expect.objectContaining({
      categories: [
        expect.objectContaining({ categoryId: 8, questions: [remainingQuestion] }),
        expect.objectContaining({ categoryId: 0, questions: [{ ...exampleQuestion, categoryId: 0 }] }),
      ],
    }),
  );
});
