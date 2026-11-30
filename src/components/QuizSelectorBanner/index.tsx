import React from 'react';
import { Button } from '@/components/ui/button';
import { plural } from '../../helpers/textHelpers';
import { QuizzesSelectorState } from '../../stores/appStore';

function QuizSelectorBanner({ show, message, selectedQuizzes, onNextClick, onCancelClick }: QuizzesSelectorState) {
  if (!show) return null;

  return (
    <div className="z-50 mx-auto mb-4 max-w-[600px] rounded-lg bg-primary-action p-4 text-on-solid shadow-xl xl:fixed xl:left-1/2 xl:top-[70px] xl:w-[600px] xl:-translate-x-1/2">
      <div className="flex justify-between items-center">
        <div>
          <span className="text-lg">{message}</span>
          {selectedQuizzes.length > 0 ? (
            <span className="ml-2 text-xs font-bold">
              {plural(selectedQuizzes.length, ' (%count quiz selected)', ' (%count quizzes selected)')}
            </span>
          ) : (
            ''
          )}
        </div>
        <div className="flex gap-2">
          {!!onNextClick && (
            <Button
              variant="default"
              size="sm"
              disabled={selectedQuizzes.length === 0}
              onClick={() => onNextClick(selectedQuizzes)}
            >
              Next
            </Button>
          )}
          {!!onCancelClick && (
            <Button variant="ghost" className="text-on-solid hover:bg-on-solid/10" size="sm" onClick={() => onCancelClick()}>
              Cancel
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default QuizSelectorBanner;
