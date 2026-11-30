import React, { useDeferredValue } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Icon from '../../components/Icon';
import QuestionView from '../../components/QuestionView';
import { Control, useFieldArray } from 'react-hook-form';
import { useStore } from '../../useStore';
import { Category, Question } from '../../types';
import { ReactSortable } from 'react-sortablejs';
import type { ConfigureQuizFormValues } from './index';

type Props = {
  activeCategory?: Category;
  activeCategoryIndex: number;
  control: Control<ConfigureQuizFormValues>;
  expandedQuestionIndex: number | null | 'all';
  activeQuestionIndex: number | null;
  setActiveQuestionIndex: (idx: number | null) => void;
  isValidQuestion: (question: Question) => boolean;
  setExpandedQuestionIndex: (idx: number | null | 'all') => void;
  handleRearrangeQuestions: () => void;
  rearrangeMode: boolean;
  handleMoveQuestions: (questionId: Question['questionId']) => void;
  onAddQuestion: () => void;
  onEditQuestion: (idx: number) => void;
};

export default function QuestionsListPanel({
  activeCategory,
  activeCategoryIndex,
  control,
  expandedQuestionIndex,
  activeQuestionIndex,
  setActiveQuestionIndex,
  isValidQuestion,
  setExpandedQuestionIndex,
  handleRearrangeQuestions,
  rearrangeMode,
  handleMoveQuestions,
  onAddQuestion,
  onEditQuestion,
}: Props) {
  const { remove, replace } = useFieldArray({
    control,
    name: `categories.${activeCategoryIndex}.questions` as const,
  });
  const { showAlert, showModal } = useStore();
  const questions = activeCategory?.questions || [];
  const deferredCategoryIndex = useDeferredValue(activeCategoryIndex);
  const isSwitchingCategory = deferredCategoryIndex !== activeCategoryIndex;
  const visibleQuestions = isSwitchingCategory ? [] : questions;
  const activeCategoryName = activeCategory?.categoryName || '';
  const expandButtonLabel = expandedQuestionIndex === 'all' ? 'Collapse' : 'Expand';

  const addQuestion = () => {
    if (!activeCategoryName) {
      showAlert({
        message: 'Please enter a category name before adding a new question!',
        type: 'warning',
      });
      return;
    }

    onAddQuestion();
  };

  function handleDeleteQuestion(index: number) {
    const question = questions[index];

    if (isValidQuestion(question)) {
      showModal({
        title: 'Delete Question',
        body: 'Are you sure you want to delete this question?',
        okCallback: () => deleteQuestion(index),
        okText: 'Delete Question',
        cancelText: 'Cancel',
      });
    } else {
      deleteQuestion(index);
    }
  }

  function deleteQuestion(index) {
    remove(index);

    if (index === activeQuestionIndex) {
      setActiveQuestionIndex(null);
    }
  }

  function onQuestionSwap(data) {
    if (isSwitchingCategory) return;

    const updatedQuestionIds = data.map((x) => x.questionId).join(',');
    const initialQuestionIds = questions.map((x) => x.questionId).join(',');

    if (initialQuestionIds !== updatedQuestionIds) {
      replace(
        data.map((x) => {
          delete x.id;
          return x;
        }),
      );
    }
  }

  return (
    <Card
      aria-busy={isSwitchingCategory}
      className="w-full min-w-0 max-w-[1300px] flex-1 bg-[var(--primary-card-bg)] px-3 py-5 text-foreground sm:px-6 lg:h-[calc(100vh-180px)] lg:overflow-auto"
    >
      <div className="mb-[5px] flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-lg font-semibold">{activeCategoryName || 'Unnamed Category'}</h4>
        <div className="flex items-center gap-2">
          {rearrangeMode ? (
            <Button
              size="sm"
              className="h-9 w-[150px] rounded-[10px] px-4 text-sm"
              disabled={isSwitchingCategory}
              onClick={handleRearrangeQuestions}
            >
              Done
            </Button>
          ) : (
            <>
              <Button
                size="sm"
                className="h-9 rounded-[10px] border border-input bg-background px-3 text-sm text-foreground hover:bg-accent lg:mr-[5px] lg:min-w-[180px] lg:px-4"
                disabled={isSwitchingCategory}
                onClick={() => setExpandedQuestionIndex(expandedQuestionIndex === 'all' ? null : 'all')}
                aria-label={`${expandButtonLabel} questions`}
                leftIcon={<Icon name={expandedQuestionIndex === 'all' ? 'minus' : 'plus'} width={14} aria-hidden="true" />}
              >
                <span>
                  {expandButtonLabel}
                  <span className="hidden lg:inline"> questions</span>
                </span>
              </Button>
              <Button
                size="sm"
                color="green"
                className="h-9 rounded-[10px] px-3 text-sm lg:px-5"
                disabled={isSwitchingCategory}
                onClick={handleRearrangeQuestions}
                aria-label="Rearrange questions"
              >
                <span>
                  Rearrange<span className="hidden lg:inline"> Questions</span>
                </span>
              </Button>
            </>
          )}
        </div>
      </div>
      {rearrangeMode && (
        <p className="mb-[5px]">
          Drag the questions using the drag handle on the right corner of each question to rearrange them. Click the
          "Done" button above, after rearranging them.
        </p>
      )}
      {isSwitchingCategory && <p role="status">Loading questions…</p>}
      {/* @ts-expect-error - react-sortablejs types are incompatible with React 18/19 */}
      <ReactSortable
        list={visibleQuestions.map((item, idx) => ({ ...item, id: idx + 1, name: item.text }))}
        chosenClass="bg-[var(--dragging-question-bg)]"
        handle=".questionHandle"
        setList={onQuestionSwap}
      >
        {visibleQuestions.map((item, idx) => (
          <QuestionView
            questionNum={idx + 1}
            question={item}
            key={item.questionId}
            isValidQuestion={isValidQuestion(item)}
            editQuestion={() => onEditQuestion(idx)}
            deleteQuestion={() => handleDeleteQuestion(idx)}
            isExpanded={expandedQuestionIndex === 'all' || expandedQuestionIndex === idx}
            onExpandedChange={(isExpanded) => setExpandedQuestionIndex(isExpanded ? idx : null)}
            rearrangeMode={rearrangeMode}
            moveQuestion={() => handleMoveQuestions(item.questionId)}
          />
        ))}
      </ReactSortable>
      {!rearrangeMode && !isSwitchingCategory && (
        <Button className="mt-5" onClick={addQuestion} variant="default" leftIcon={<Icon name="plus" width={18} />}>
          Add Question
        </Button>
      )}
    </Card>
  );
}
