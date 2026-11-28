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
      <div className="flex flex-wrap items-center justify-between gap-2 lg:grid lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex min-w-0 flex-wrap items-center gap-2 lg:flex-nowrap">
          <div className="flex min-w-0">
            <span className="shrink-0">{questionNum}.</span>
            {question.text ? (
              <SanitizedHtml className="ml-2 min-w-0 overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:1]">
                {question.text}
              </SanitizedHtml>
            ) : (
              <span className="ml-2 text-sm italic">(No question text)</span>
            )}
          </div>
          {!isValidQuestion && <Badge variant="destructive" className="shrink-0">Incomplete</Badge>}
        </div>
        {rearrangeMode ? (
          <Button variant="ghost" size="icon" aria-label={`Drag question ${questionNum}`} className="questionHandle">
            <Icon name="drag" className="text-black dark:text-white" aria-hidden="true" />
          </Button>
        ) : (
          <div className="flex min-w-0 flex-wrap items-center gap-2 lg:flex-nowrap">
            <Button variant="light" color="teal" size="sm" title="Edit" onClick={setActiveQuestion}>
              Edit
            </Button>
            <Button variant="ghost" size="icon" title="Delete" onClick={deleteQuestion}>
              <Icon name="trash" width={18} color="var(--destructive-text)" />
            </Button>
            <Button variant="ghost" size="icon" aria-label={`Expand question ${questionNum}`}>
              <Icon name="caretDown" />
            </Button>
          </div>
        )}
      </div>
      <ul className="ml-6 flex flex-wrap list-disc text-base">
        <li className="mr-6">{question.points} points</li>
        <li>{isWithoutOptions ? 'Without options' : 'With Options'}</li>
      </ul>
    </Card>
  );
}
