import React from 'react';
import { Question as IQuestion } from '../../types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Icon from '../Icon';
import SanitizedHtml from '../SanitizedHtml';

interface Props {
  questionNum: number;
  question: IQuestion;
  isValidQuestion: boolean;
  setActiveQuestion: any;
  deleteQuestion: any;
  setExpandedQuestionIndex: Function;
  rearrangeMode: boolean;
}

export default function CollapsedView({
  questionNum,
  question,
  isValidQuestion,
  setActiveQuestion,
  deleteQuestion,
  setExpandedQuestionIndex,
  rearrangeMode,
}: Props) {
  const isWithoutOptions = question.options.length === 1;

  return (
    <Card
      className="my-3 cursor-pointer border bg-[var(--secondary-card-bg)] p-5 text-foreground shadow-sm"
      onClick={() => setExpandedQuestionIndex(questionNum - 1)}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-y-2">
        <div className="col-start-1 col-end-3 row-start-1 mr-2 flex min-w-0 flex-wrap items-center gap-2 lg:col-end-2 lg:flex-nowrap">
          <div className="flex min-w-0">
            <span className="shrink-0">{questionNum}.</span>
            {question.text ? (
              <SanitizedHtml className="ml-2 line-clamp-2 min-w-0 break-words">
                {question.text}
              </SanitizedHtml>
            ) : (
              <span className="ml-2 text-sm italic">(No question text)</span>
            )}
          </div>
          {!isValidQuestion && <Badge variant="destructive" className="shrink-0">Incomplete</Badge>}
        </div>
        {rearrangeMode ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Drag question ${questionNum}`}
            className="questionHandle col-start-3 row-start-1 self-start justify-self-end"
          >
            <Icon name="drag" className="text-black dark:text-white" aria-hidden="true" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            className="col-start-3 row-start-1 justify-self-end max-lg:self-start"
            aria-label={`Expand question ${questionNum}`}
          >
            <Icon name="caretDown" aria-hidden="true" />
          </Button>
        )}
        <ul className="col-start-1 col-end-2 row-start-2 ml-6 mr-2 flex min-w-0 flex-wrap list-disc gap-x-6 text-base lg:col-end-4">
          <li>{question.points} points</li>
          <li>{isWithoutOptions ? 'Without options' : 'With Options'}</li>
        </ul>
        {!rearrangeMode && (
          <div className="col-start-2 col-end-4 row-start-2 flex items-center justify-end gap-2 lg:col-end-3 lg:row-start-1 lg:mr-2">
            <Button variant="light" color="teal" size="sm" title="Edit" onClick={setActiveQuestion}>
              Edit
            </Button>
            <Button variant="ghost" size="icon" className="size-7" title="Delete" onClick={deleteQuestion}>
              <Icon name="trash" width={18} color="var(--destructive-text)" aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
