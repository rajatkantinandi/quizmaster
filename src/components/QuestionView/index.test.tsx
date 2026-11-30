import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import QuestionView from './index';

const question = {
  questionId: 1,
  categoryId: 1,
  points: 100,
  text: 'What is the capital of France?',
  options: [
    { optionId: 1, text: 'Paris', isCorrect: true },
    { optionId: 2, text: 'Lyon', isCorrect: false },
  ],
};

function renderQuestion() {
  const editQuestion = jest.fn();
  const moveQuestion = jest.fn();
  const deleteQuestion = jest.fn();

  function QuestionRow() {
    const [isExpanded, setIsExpanded] = useState(false);
    return (
      <QuestionView
        questionNum={1}
        question={question}
        isValidQuestion
        editQuestion={editQuestion}
        moveQuestion={moveQuestion}
        deleteQuestion={deleteQuestion}
        rearrangeMode={false}
        isExpanded={isExpanded}
        onExpandedChange={setIsExpanded}
      />
    );
  }

  render(<QuestionRow />);
  return { editQuestion, moveQuestion, deleteQuestion };
}

test('keeps the same header controls when a question expands and collapses', async () => {
  const user = userEvent.setup();
  renderQuestion();
  const edit = screen.getByRole('button', { name: 'Edit question 1' });
  const menu = screen.getByRole('button', { name: 'More actions for question 1' });
  const caret = screen.getByRole('button', { name: 'Expand question 1' });

  expect(screen.getByText('With options')).toBeVisible();
  await user.click(caret);
  expect(screen.getByText('Paris')).toBeVisible();
  expect(screen.queryByText('With options')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Edit question 1' })).toBe(edit);
  expect(screen.getByRole('button', { name: 'More actions for question 1' })).toBe(menu);
  expect(screen.getByRole('button', { name: 'Collapse question 1' })).toBe(caret);

  await user.keyboard('{Enter}');
  expect(screen.queryByText('Paris')).not.toBeInTheDocument();
  expect(screen.getByText('With options')).toBeVisible();
  expect(caret).toHaveAccessibleName('Expand question 1');
});

test('edits and moves a collapsed question and deletes an expanded question', async () => {
  const user = userEvent.setup();
  const { editQuestion, moveQuestion, deleteQuestion } = renderQuestion();
  const menu = screen.getByRole('button', { name: 'More actions for question 1' });

  await user.click(screen.getByRole('button', { name: 'Edit question 1' }));
  expect(editQuestion).toHaveBeenCalledTimes(1);
  await user.click(menu);
  await user.click(screen.getByRole('menuitem', { name: 'Move to category' }));
  expect(moveQuestion).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Paris')).not.toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Expand question 1' }));
  menu.focus();
  await user.keyboard('{Enter}');
  await user.keyboard('{End}{Enter}');
  expect(deleteQuestion).toHaveBeenCalledTimes(1);
  expect(screen.getByText('Paris')).toBeVisible();
});
