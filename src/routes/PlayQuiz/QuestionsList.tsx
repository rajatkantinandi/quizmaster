import React from 'react';
import TeamAvatar from '../../components/TeamAvatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { cn } from '@/lib/utils';
import { Question as IQuestion } from '../../types';
import { getPointsColor } from '../../helpers';

export function PointsLegend({ className }: { className: string }) {
  return (
    <div
      className={cn('flex items-center gap-1.5 text-xs lg:gap-2.5 lg:text-base', className)}
      role="group"
      aria-label="Question points"
    >
      <span className="lg:hidden">Low</span>
      <span className="hidden lg:inline">Lowest point</span>
      <div
        aria-hidden="true"
        className="h-1.5 w-14 min-w-4 rounded-full bg-[linear-gradient(to_right,var(--points-color-1),var(--points-color-2),var(--points-color-3),var(--points-color-4),var(--points-color-5))] lg:h-[35px] lg:w-[200px] lg:rounded-none"
      />
      <span className="lg:hidden">High</span>
      <span className="hidden lg:inline">Highest point</span>
    </div>
  );
}

export default function QuestionsList({
  categories,
  selectedOptionsData,
  teams,
  attemptedQuestionIds,
  selectedQuestion,
  isQuestionPointsHidden,
  shouldEnableQuestion,
  showQuestion,
  minQuestionPoint,
  maxQuestionPoint,
}) {
  function getAvatarProps(question) {
    const team = teams.find((team) => team.selectedOptions.some((x) => x.questionId === question.questionId));
    const shouldShowAvatar = attemptedQuestionIds.includes(question.questionId) && !!team;

    return {
      shouldShowAvatar,
      size: 'small',
      team,
    };
  }

  function getQuestionBackgroundColor(question: IQuestion) {
    if (attemptedQuestionIds.includes(question.questionId)) {
      const correctOptionIds = question.options.filter((x) => x.isCorrect).map((x) => x.optionId);
      const selectedOptionIds = selectedOptionsData.find(
        (x) => x.questionId === question.questionId,
      )?.selectedOptionIds;

      return correctOptionIds.length === selectedOptionIds.length &&
        !correctOptionIds.some((x) => !selectedOptionIds.includes(x))
        ? 'var(--success)'
        : 'var(--destructive)';
    } else {
      return getPointsColor(question.points, minQuestionPoint, maxQuestionPoint).bgColor;
    }
  }

  function getQuestionColor(question: IQuestion) {
    if (attemptedQuestionIds.includes(question.questionId)) {
      return 'var(--on-solid)';
    } else {
      return getPointsColor(question.points, minQuestionPoint, maxQuestionPoint).textColor;
    }
  }

  return (
    <>
      <PointsLegend className="my-5 hidden lg:flex" />
      <Accordion
        type="multiple"
        defaultValue={categories.map((x) => `${x.categoryId}`)}
        className="grid grid-cols-1 items-start justify-start gap-5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2 motion-safe:duration-200 sm:grid-cols-2 xl:grid-cols-3"
      >
        {categories.map((category) => (
          <AccordionItem
            className="border-0 bg-muted px-5"
            key={category.categoryId}
            value={`${category.categoryId}`}
          >
            <AccordionTrigger>
              <h6 className="text-base font-semibold">{category.categoryName}</h6>
            </AccordionTrigger>
            <AccordionContent className="pb-9">
              <div className="flex flex-col gap-2">
                {category.questions.map((question) => (
                  <Button
                    key={question.questionId}
                    className="w-full hover:opacity-90 my-2"
                    style={{
                      display: 'inherit',
                      color: getQuestionColor(question),
                      backgroundColor: getQuestionBackgroundColor(question),
                    }}
                    disabled={!shouldEnableQuestion(question)}
                    variant={selectedQuestion?.questionId === question.questionId ? 'default' : 'light'}
                    onClick={() => showQuestion(question.questionId, category.categoryId)}
                  >
                    <div className="flex justify-between items-center w-full">
                      {isQuestionPointsHidden &&
                      !attemptedQuestionIds.includes(question.questionId) &&
                      selectedQuestion?.questionId !== question.questionId ? (
                        <span>Question {question.questionNum}</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span>Question {question.questionNum}</span>
                          <Badge
                            variant="secondary"
                            className="font-bold uppercase"
                            style={
                              attemptedQuestionIds.includes(question.questionId)
                                ? { backgroundColor: 'var(--neutral-action)', color: 'var(--on-solid)' }
                                : {
                                    backgroundColor: getPointsColor(question.points, minQuestionPoint, maxQuestionPoint)
                                      .color,
                                    color: 'var(--on-light)',
                                  }
                            }
                          >
                            {question.points} PTS
                          </Badge>
                        </div>
                      )}
                      <TeamAvatar {...getAvatarProps(question)} />
                    </div>
                  </Button>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </>
  );
}
