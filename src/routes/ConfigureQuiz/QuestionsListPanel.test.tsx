import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import QuestionsListPanel from './QuestionsListPanel';
import type { ConfigureQuizFormValues } from './index';

jest.mock('../../useStore', () => ({ useStore: () => ({}) }));

const categories = ['Science', 'History'].map((categoryName, categoryId) => ({
  categoryName,
  categoryId,
  questions: [
    {
      questionId: categoryId + 1,
      categoryId,
      points: 100,
      text: `${categoryName} question`,
      options: [{ optionId: 1, text: 'Answer', isCorrect: true }],
    },
  ],
}));

function QuizEditor() {
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const { control } = useForm<ConfigureQuizFormValues>({ defaultValues: { categories } });
  const [questionBeingEdited, setQuestionBeingEdited] = useState('');

  return (
    <>
      <button onClick={() => setActiveCategoryIndex(1)}>Select History</button>
      <QuestionsListPanel
        activeCategory={categories[activeCategoryIndex]}
        activeCategoryIndex={activeCategoryIndex}
        control={control}
        expandedQuestionIndex={null}
        activeQuestionIndex={null}
        setActiveQuestionIndex={jest.fn()}
        isValidQuestion={() => true}
        setExpandedQuestionIndex={jest.fn()}
        handleRearrangeQuestions={jest.fn()}
        rearrangeMode={false}
        handleMoveQuestions={jest.fn()}
        onAddQuestion={jest.fn()}
        onEditQuestion={(index) => setQuestionBeingEdited(categories[activeCategoryIndex].questions[index].text)}
      />
      {questionBeingEdited && <p>Editing {questionBeingEdited}</p>}
    </>
  );
}

test('switches to the new category and edits its question', async () => {
  const user = userEvent.setup();
  render(<QuizEditor />);
  expect(screen.getByText('Science question')).toBeVisible();

  await user.click(screen.getByRole('button', { name: 'Select History' }));
  expect(await screen.findByText('History question')).toBeVisible();
  expect(screen.queryByText('Science question')).not.toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Edit question 1' }));
  expect(screen.getByText('Editing History question')).toBeVisible();
});
