import React from 'react';
import { Header, Item, Trigger } from '@radix-ui/react-accordion';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Ellipsis } from 'lucide-react';
import { Accordion, AccordionContent } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Question } from '../../types';
import Icon from '../Icon';
import SanitizedHtml from '../SanitizedHtml';

interface Props {
  questionNum: number;
  question: Question;
  isValidQuestion: boolean;
  editQuestion: () => void;
  deleteQuestion: () => void;
  isExpanded: boolean;
  onExpandedChange: (isExpanded: boolean) => void;
  rearrangeMode: boolean;
  moveQuestion: () => void;
}

const menuItemClassName =
  'flex min-h-10 cursor-pointer items-center rounded-md px-3 py-1.5 outline-none data-[highlighted]:bg-accent';

export default function QuestionView({
  questionNum,
  question,
  isValidQuestion,
  editQuestion,
  deleteQuestion,
  isExpanded,
  onExpandedChange,
  rearrangeMode,
  moveQuestion,
}: Props) {
  const isWithoutOptions = question.options.length === 1;

  return (
    <Accordion
      type="single"
      collapsible
      asChild
      value={isExpanded ? 'question' : ''}
      onValueChange={(value) => onExpandedChange(value === 'question')}
    >
      <Card className="my-3 border bg-[var(--secondary-card-bg)] px-3 py-2.5 text-foreground sm:px-4">
        <Item value="question">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 sm:flex sm:justify-between">
            <div
              className={cn(
                'contents sm:flex sm:min-w-0 sm:flex-1 sm:flex-wrap sm:items-center sm:gap-2 sm:py-2',
                !rearrangeMode && 'cursor-pointer',
              )}
              onClick={rearrangeMode ? undefined : () => onExpandedChange(!isExpanded)}
            >
              <span className="col-start-1 row-start-1 self-center whitespace-nowrap text-sm font-semibold sm:text-base">
                Question {questionNum}
              </span>
              <span className="col-span-2 row-start-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <span className="hidden sm:inline" aria-hidden="true">·</span>
                  <span>{question.points} points</span>
                  {!isExpanded && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{isWithoutOptions ? 'Without options' : 'With options'}</span>
                    </>
                  )}
                </span>
                {!isValidQuestion && (
                  <span className="inline-flex items-center gap-2 whitespace-nowrap">
                    <span aria-hidden="true">·</span>
                    <Badge variant="destructive">Incomplete</Badge>
                  </span>
                )}
              </span>
            </div>
            {rearrangeMode ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Drag question ${questionNum}`}
                className="questionHandle col-start-2 row-start-1 touch-none select-none cursor-grab active:cursor-grabbing"
              >
                <Icon name="drag" className="pointer-events-none text-black dark:text-white" aria-hidden="true" />
              </Button>
            ) : (
              <div className="col-start-2 row-start-1 flex shrink-0 items-center">
                <Button
                  variant="ghost"
                  size="icon"
                  title="Edit question"
                  aria-label={`Edit question ${questionNum}`}
                  onClick={editQuestion}
                >
                  <Icon name="pencil" className="size-4 sm:size-5" aria-hidden="true" />
                </Button>
                <DropdownMenu.Root modal={false}>
                  <DropdownMenu.Trigger asChild>
                    <Button variant="ghost" size="icon" aria-label={`More actions for question ${questionNum}`}>
                      <Ellipsis className="size-5" aria-hidden="true" />
                    </Button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.Content
                      align="end"
                      sideOffset={4}
                      className="z-50 rounded-lg border bg-popover p-1 text-sm text-popover-foreground shadow-md"
                    >
                      <DropdownMenu.Item className={menuItemClassName} onSelect={moveQuestion}>
                        Move to category
                      </DropdownMenu.Item>
                      <DropdownMenu.Separator className="my-1 border-t" />
                      <DropdownMenu.Item
                        className={cn(menuItemClassName, 'text-destructive-text')}
                        onSelect={deleteQuestion}
                      >
                        Delete question
                      </DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
                <Header>
                  <Trigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`${isExpanded ? 'Collapse' : 'Expand'} question ${questionNum}`}
                    >
                      <span
                        className={cn(
                          'motion-safe:transition-transform motion-safe:duration-200',
                          isExpanded && 'rotate-180',
                        )}
                      >
                        <Icon name="caretDown" className="size-4 sm:size-[26px]" aria-hidden="true" />
                      </span>
                    </Button>
                  </Trigger>
                </Header>
              </div>
            )}
          </div>
          <div
            className={cn(
              'mt-2 break-words [&_pre]:overflow-x-auto',
              !isExpanded && !rearrangeMode && 'cursor-pointer',
            )}
            onClick={isExpanded || rearrangeMode ? undefined : () => onExpandedChange(true)}
          >
            {question.text ? (
              <SanitizedHtml className={isExpanded ? undefined : 'line-clamp-2'}>{question.text}</SanitizedHtml>
            ) : (
              <span className="text-sm italic">(No question text)</span>
            )}
          </div>
          <AccordionContent className="pb-0 pt-4 text-base">
            <h5 className="font-semibold">{isWithoutOptions ? 'Correct answer' : 'Options'}</h5>
            <ol className="list-none space-y-3 pt-3">
              {question.options.map((option) => (
                <li
                  className={cn(
                    'break-words rounded-[10px] border-2 border-[var(--border-light)] px-2.5 py-[5px] [&_pre]:overflow-x-auto',
                    option.text && option.isCorrect && 'bg-success-muted',
                  )}
                  key={option.optionId}
                >
                  {option.text ? (
                    <SanitizedHtml>{option.text}</SanitizedHtml>
                  ) : (
                    <span className="text-sm italic">(No option text)</span>
                  )}
                </li>
              ))}
            </ol>
          </AccordionContent>
        </Item>
      </Card>
    </Accordion>
  );
}
