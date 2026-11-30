import { Category } from '../types';

export function hasValidQuestionPoints(value: unknown) {
  if (typeof value !== 'number' && typeof value !== 'string') return false;

  const points = Number(value);
  return Number.isSafeInteger(points) && points > 0 && Number.parseInt(String(value), 10) === points;
}

export const getPointsColor = (points, minQuestionPoint, maxQuestionPoint) => {
  const questionPointsRange = maxQuestionPoint - minQuestionPoint;
  const colorNumber = questionPointsRange > 0 ? Math.ceil(((points - minQuestionPoint) * 4) / questionPointsRange) + 1 : 1;

  return {
    color: `var(--points-color-${colorNumber})`,
    bgColor: `var(--points-bg-color-${colorNumber})`,
    textColor: `var(--points-text-${colorNumber})`,
  };
};

export const getQuestionsCount = (categories: Category[]) => {
  return categories.reduce((count, category) => {
    count += category.questions.length;

    return count;
  }, 0);
};
