import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Icon from '../../components/Icon';

interface Props {
  duration: number;
  isTimerRunning?: boolean;
  handleTimeUp: () => void;
  setIsTimerRunning: (isRunning: boolean) => void;
  selectedQuestionId: string | undefined;
}

const timerCircleCircumference = Math.round(2 * Math.PI * 45);

export default function Timer({
  duration,
  isTimerRunning = false,
  handleTimeUp,
  setIsTimerRunning,
  selectedQuestionId,
}: Props) {
  const [remainingTime, setRemainingTime] = useState(duration);
  const [circleDasharray, setCircleDasharray] = useState(`${timerCircleCircumference}`);
  const [alert, setAlert] = useState(false);
  const [warning, setWarning] = useState(false);
  const callbacks = useRef({ handleTimeUp, setIsTimerRunning });

  useLayoutEffect(() => {
    callbacks.current = { handleTimeUp, setIsTimerRunning };
  }, [handleTimeUp, setIsTimerRunning]);

  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (isTimerRunning) {
      timer = setTimeout(() => {
        if (remainingTime === 0) {
          callbacks.current.setIsTimerRunning(false);
          callbacks.current.handleTimeUp();
        } else {
          const timeLeft = remainingTime - 1;
          const rawTimeFraction = timeLeft / duration;

          setRemainingTime(timeLeft);
          setCircleDasharray(
            `${((rawTimeFraction - (1 / duration) * (1 - rawTimeFraction)) * timerCircleCircumference).toFixed(
              0,
            )} ${timerCircleCircumference}`,
          );
          setWarning(timeLeft <= duration / 2 && timeLeft > duration / 5);
          setAlert(timeLeft <= duration / 5);
        }
      }, 1000);
    }

    return () => {
      clearTimeout(timer);
    };
  }, [isTimerRunning, remainingTime, duration, selectedQuestionId]);

  useEffect(() => {
    setRemainingTime(duration);
    setCircleDasharray(`${timerCircleCircumference}`);
    setWarning(false);
    setAlert(false);
  }, [selectedQuestionId, duration]);

  function formatTimeLeft(time: number) {
    const minutes = Math.floor(time / 60);
    let seconds = `${time % 60}`;

    if (parseInt(seconds) < 10) {
      seconds = `0${seconds}`;
    }

    return `${minutes}:${seconds}`;
  }

  const remainingPercent = duration > 0 ? Math.min(remainingTime / duration, 1) * 100 : 0;

  return (
    <div
      className={cn(
        'relative flex h-11 items-center gap-1 rounded-md bg-background pl-2 lg:mx-auto lg:my-2.5 lg:block lg:size-[150px] lg:bg-transparent lg:pl-0',
        alert && 'max-lg:text-destructive-text',
      )}
    >
      <svg
        className="pointer-events-none absolute inset-px h-[calc(100%-2px)] w-[calc(100%-2px)] overflow-visible fill-none lg:hidden"
        aria-hidden="true"
      >
        <rect width="100%" height="100%" rx="5" strokeWidth="2" className="stroke-border" />
        <rect
          data-testid="timer-progress-outline"
          width="100%"
          height="100%"
          rx="5"
          strokeWidth="2"
          pathLength="100"
          strokeDasharray="100 100"
          strokeDashoffset={100 - remainingPercent}
          className={cn('motion-safe:transition-[stroke-dashoffset] motion-safe:duration-1000 motion-safe:ease-linear', {
            'stroke-success-text': !alert && !warning,
            'stroke-[var(--points-text-3)]': warning,
            'stroke-destructive-text': alert,
          })}
        />
      </svg>
      <svg
        className="hidden [transform:scaleX(-1)] lg:block"
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <g className="fill-none stroke-none">
          <circle className="stroke-[7px] stroke-timer-track" cx="50" cy="50" r="45" />
          <path
            id="base-timer-path-remaining"
            strokeDasharray={circleDasharray}
            className={cn({
              'stroke-[7px] [stroke-linecap:round] [transform:rotate(90deg)] [transform-origin:center] transition-all duration-1000 stroke-current':
                true,
              'text-correct-color': !alert && !warning,
              'text-warning': warning,
              'text-incorrect-color': alert,
            })}
            d="
              M 50, 50
              m -45, 0
              a 45,45 0 1,0 90,0
              a 45,45 0 1,0 -90,0
            "
          ></path>
        </g>
      </svg>
      <span className="min-w-[3ch] text-center font-semibold tabular-nums lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-center lg:text-4xl lg:font-normal">
        {formatTimeLeft(remainingTime)}
      </span>
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          'h-full w-9 border-0 p-0 before:absolute before:inset-0 lg:absolute lg:left-3 lg:top-3 lg:h-[124px] lg:w-[124px] lg:rounded-full lg:bg-transparent lg:transition-opacity lg:duration-300 lg:before:hidden',
          isTimerRunning && 'lg:opacity-0 lg:hover:opacity-100 lg:focus-visible:opacity-100',
        )}
        aria-label={isTimerRunning ? 'Pause timer' : 'Start timer'}
        onClick={() => setIsTimerRunning(!isTimerRunning)}
      >
        <Icon
          color="currentColor"
          name={isTimerRunning ? 'pause' : 'play'}
          className="size-4 lg:size-[70px]"
          aria-hidden="true"
        />
      </Button>
    </div>
  );
}
