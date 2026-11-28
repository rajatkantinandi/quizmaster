import React from 'react';
import { Question as IQuestion } from '../../types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Icon from '../Icon';
import SanitizedHtml from '../SanitizedHtml';

interface Props {
  questionNum: number;
  question: IQuestion;
  isValidQuestion: boolean;
  setActiveQuestion: any;
  deleteQuestion: any;
  setExpandedQuestionIndex: Function;
  handleMoveQuestions: Function;
}

export default function ExpandedView({
  questionNum,
  question,
  isValidQuestion,
  setActiveQuestion,
  deleteQuestion,
  setExpandedQuestionIndex,
  handleMoveQuestions,
}: Props) {
  const isWithoutOptions = question.options.length === 1;

  const getQuestionTextStyles = (isCorrect = false) =>
    isCorrect
      ? {
          backgroundColor: 'var(--correct-answer-bg)',
          borderRadius: '4px',
        }
      : {};

  return (
    <Card className="my-3 border bg-[var(--secondary-card-bg)] p-5 text-foreground shadow-sm">
      <div
        className="grid cursor-pointer grid-cols-[minmax(0,1fr)_auto_auto] items-center"
        onClick={() => setExpandedQuestionIndex(null)}
      >
        <div className="col-start-1 col-end-3 row-start-1 mr-2 flex min-w-0 flex-wrap items-center gap-3 lg:col-end-2">
          <h4 className="text-lg font-semibold">Question {questionNum}</h4>
          <span className="text-sm">{question.points} points</span>
          {!isValidQuestion && <Badge variant="destructive">Incomplete</Badge>}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="col-start-3 row-start-1 justify-self-end max-lg:self-start"
          aria-label={`Collapse question ${questionNum}`}
        >
          <Icon name="caretUp" aria-hidden="true" />
        </Button>
        <div className="col-start-1 col-end-4 row-start-2 flex flex-wrap items-center justify-end gap-2 lg:col-start-2 lg:col-end-3 lg:row-start-1 lg:mr-2">
          <Button
            variant="filled"
            color="dark"
            size="sm"
            onClick={(ev) => {
              ev.stopPropagation();
              handleMoveQuestions(question.questionId);
            }}
          >
            Move question
          </Button>
          <Button variant="light" color="teal" size="sm" title="Edit" onClick={setActiveQuestion}>
            Edit
          </Button>
          <Button variant="ghost" size="icon" className="size-7" title="Delete" onClick={deleteQuestion}>
            <Icon name="trash" width={18} color="var(--destructive-text)" aria-hidden="true" />
          </Button>
        </div>
      </div>
      <div className="my-2">
        {question.text ? (
          <SanitizedHtml>{question.text}</SanitizedHtml>
        ) : (
          <span className="italic text-sm">(No question text)</span>
        )}
      </div>
      <h6 className="text-base font-semibold mt-6">{isWithoutOptions ? 'Correct Answer' : 'Options'}</h6>
      <ol className="list-none">
        {question.options.map((option) => (
          <li
            className="mb-4 mt-3 rounded-[10px] border-2 border-[var(--border-light)] px-[10px] py-[5px]"
            key={option.optionId}
            style={getQuestionTextStyles(!!option.text && option.isCorrect)}
          >
            {option.text ? (
              <SanitizedHtml>{option.text}</SanitizedHtml>
            ) : (
              <span className="italic text-sm">(No option text)</span>
            )}
          </li>
        ))}
      </ol>
    </Card>
  );
}
