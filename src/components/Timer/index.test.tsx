import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import Timer from './index';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test('counts down and reports when time is up', () => {
  const handleTimeUp = jest.fn();
  const setIsTimerRunning = jest.fn();
  render(
    <Timer
      duration={2}
      isTimerRunning
      handleTimeUp={handleTimeUp}
      setIsTimerRunning={setIsTimerRunning}
      selectedQuestionId="first"
    />,
  );
  const progressOutline = screen.getByTestId('timer-progress-outline');
  expect(screen.getByText('0:02')).toBeInTheDocument();
  expect(progressOutline).toHaveAttribute('stroke-dashoffset', '0');
  act(() => {
    jest.advanceTimersByTime(1000);
  });
  expect(screen.getByText('0:01')).toBeInTheDocument();
  expect(progressOutline).toHaveAttribute('stroke-dashoffset', '50');
  act(() => {
    jest.advanceTimersByTime(1000);
  });
  expect(screen.getByText('0:00')).toBeInTheDocument();
  expect(progressOutline).toHaveAttribute('stroke-dashoffset', '100');
  act(() => {
    jest.advanceTimersByTime(1000);
  });
  expect(handleTimeUp).toHaveBeenCalledTimes(1);
  expect(setIsTimerRunning).toHaveBeenCalledWith(false);
});

test('offers a start control while paused and resets for a new question', () => {
  const props = { duration: 30, handleTimeUp: jest.fn(), setIsTimerRunning: jest.fn() };
  const { rerender } = render(<Timer {...props} isTimerRunning={false} selectedQuestionId="first" />);
  fireEvent.click(screen.getByRole('button', { name: 'Start timer' }));
  expect(props.setIsTimerRunning).toHaveBeenCalledWith(true);
  rerender(<Timer {...props} isTimerRunning selectedQuestionId="first" />);
  act(() => {
    jest.advanceTimersByTime(1000);
  });
  expect(screen.getByText('0:29')).toBeInTheDocument();
  rerender(<Timer {...props} isTimerRunning selectedQuestionId="second" />);
  expect(screen.getByText('0:30')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Pause timer' })).toBeInTheDocument();
});

test('keeps the next tick scheduled when callbacks change and calls the latest callbacks', () => {
  const props = { duration: 1, isTimerRunning: true, selectedQuestionId: 'first' };
  const originalTimeUp = jest.fn();
  const originalSetIsRunning = jest.fn();
  const { rerender } = render(
    <Timer {...props} handleTimeUp={originalTimeUp} setIsTimerRunning={originalSetIsRunning} />,
  );
  act(() => {
    jest.advanceTimersByTime(500);
  });

  const handleTimeUp = jest.fn();
  const setIsTimerRunning = jest.fn();
  rerender(<Timer {...props} handleTimeUp={handleTimeUp} setIsTimerRunning={setIsTimerRunning} />);
  act(() => {
    jest.advanceTimersByTime(500);
  });
  expect(screen.getByText('0:00')).toBeInTheDocument();

  act(() => {
    jest.advanceTimersByTime(1000);
  });
  expect(handleTimeUp).toHaveBeenCalledTimes(1);
  expect(setIsTimerRunning).toHaveBeenCalledWith(false);
  expect(originalTimeUp).not.toHaveBeenCalled();
  expect(originalSetIsRunning).not.toHaveBeenCalled();
});
