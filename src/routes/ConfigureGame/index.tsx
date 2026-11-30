import React, { useState, useEffect } from 'react';
import { Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useStore } from '../../useStore';
import { useForm, FieldValues, useFieldArray } from 'react-hook-form';
import { FormInput } from '../../components/FormInputs';
import { useNavigate } from 'react-router';
import { Team } from '../../types';
import { getEmptyTeam } from '../../helpers';
import TeamGenerator from '../../components/TeamGenerator';
import Icon from '../../components/Icon';
import { cn } from '@/lib/utils';
import { TrackingEvent } from '../../constants';
import { track } from '../../helpers/track';
import PageLoader from '@/components/PageLoader';

interface DefaultValue {
  teams: Team[];
  timeLimit: null | number;
  selectionTimeLimit: null | number;
  isQuestionPointsHidden: boolean;
  negativePointsMultiplier: number;
  mode: 'manual' | 'automatic';
  players: string[];
}

const formDefaultValues: DefaultValue = {
  teams: [0, 1].map(() => getEmptyTeam()),
  timeLimit: null,
  selectionTimeLimit: null,
  isQuestionPointsHidden: false,
  negativePointsMultiplier: 0,
  mode: 'manual',
  players: [],
};

export default function ConfigureGame({ quizId, userName = 'guest' }) {
  const navigate = useNavigate();
  const { control, handleSubmit, setValue, watch } = useForm({ defaultValues: formDefaultValues });
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'teams',
  });
  const [quizName, setQuizName] = useState('');
  const [numOfCategories, setNumOfCategories] = useState(0);
  const [numOfQuestions, setNumOfQuestions] = useState<number | null>(null);
  const { teams, timeLimit, selectionTimeLimit, isQuestionPointsHidden, negativePointsMultiplier, mode, players } =
    watch();
  const { getQuiz, addGame, showModal } = useStore();
  const hasTooFewQuestions = numOfQuestions !== null && teams.length > numOfQuestions;

  useEffect(() => {
    getQuiz(quizId, false).then((x) => {
      setQuizName(x.name);
      setNumOfCategories(x.categories.length);
      setNumOfQuestions(x.categories.reduce((acc, category) => acc + category.questions.length, 0));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  async function handleGameConfig(data: FieldValues) {
    if (numOfQuestions === null || data.teams.length > numOfQuestions) {
      return;
    }

    if (quizId) {
      const { teams, timeLimit, selectionTimeLimit, isQuestionPointsHidden, negativePointsMultiplier } = data;
      const { gameId } = await addGame({
        teams: teams.map((x) => {
          x.players = x.players || '';

          return x;
        }),
        quizId: parseInt(quizId),
        timeLimit: timeLimit || 0,
        selectionTimeLimit: selectionTimeLimit || 0,
        isQuestionPointsHidden,
        negativePointsMultiplier,
      });
      track(TrackingEvent.START_GAME, {
        quizName,
        usedRandomTeamGenerator: mode === 'automatic',
        timeLimit: timeLimit || 0,
        selectionTimeLimit: selectionTimeLimit || 0,
        isQuestionPointsHidden,
        negativePointsMultiplier,
        numOfCategories,
        numOfQuestions,
        numOfTeams: teams.length,
        numOfPlayers: players.length,
      });

      navigate(`/play-game/${userName}/${gameId}`);
    }
  }

  function submitGameForm() {
    document.getElementById('btnGameFormSubmit')?.click();
  }

  function showTeamGenerator() {
    showModal({
      title: 'Generate team randomly',
      body: (
        <TeamGenerator
          players={players.length > 0 ? players.join(',').replaceAll(',', '\n') : ''}
          teams={teams}
          teamCount={teams.length > 0 ? teams.length : 2}
          createTeams={({ teams, players, mode }) => {
            setValue('players', players);
            setValue('mode', mode);
            replace(
              teams.map((x) => ({
                ...getEmptyTeam(),
                ...x,
              })),
            );
            showModal(null);

            track(TrackingEvent.USED_RANDOM_TEAM_GENERATOR, {
              quizName,
              numOfCategories,
              numOfQuestions,
              numOfTeams: teams.length,
              numOfPlayers: players.reduce((sum, curr) => sum + curr.split(',').length, 0),
            });
          }}
        />
      ),
      disableOkButton: true,
      okText: 'Continue',
      closeOnOkClick: false,
      okCallback: () => document.getElementById('teamNameFormSubmit')?.click(),
    });

    track(TrackingEvent.OPENED_RANDOM_TEAM_GENERATOR, {
      quizName,
      numOfCategories,
      numOfQuestions,
    });
  }

  const shouldBeMoreThanZero = (value: number) => {
    return value === null || value > 0 || 'Should be more than 0';
  };
  const hasNegativePoints = negativePointsMultiplier !== 0;

  if (!quizName) {
    return <PageLoader />;
  }

  return (
    <div className="w-full px-1 pb-36 pt-4 sm:px-6">
      <div className="w-full max-w-[980px]">
        <h2 id="configure-game-heading" className="mb-5 flex items-end pb-2.5 text-2xl font-bold">
          Configure game for {quizName}
        </h2>
        <form
          aria-labelledby="configure-game-heading"
          onSubmit={handleSubmit(handleGameConfig)}
          className="flex flex-col max-w-[860px] gap-4"
        >
          <h4 className="text-lg font-semibold">Team names</h4>
          {fields.map((team, idx) => (
            <div className="relative mb-[5px] flex flex-1 items-center gap-4" key={team.id}>
              <span className="max-w-[25px] font-bold">{idx + 1}.</span>
              <FormInput
                name={`teams.${idx}.name`}
                id={`teams.${idx}.name`}
                rules={{ required: 'Please enter team name' }}
                type="text"
                variant="filled"
                aria-label={`Team ${idx + 1} name`}
                placeholder="Enter team name"
                className={cn('max-w-full', {
                  '[&_input]:h-[60px] [&_input]:pb-[15px]': mode === 'automatic',
                })}
                size="md"
                control={control}
                my="md"
              />
              {mode === 'automatic' && (
                <span className="absolute bottom-[5px] left-[45px] text-sm text-muted-foreground">{players[idx]}</span>
              )}
              {fields.length > 2 ? (
                <Button
                  aria-label={`Remove team ${idx + 1}`}
                  size="icon"
                  variant="ghost"
                  className="w-[25px]"
                  onClick={() => remove(idx)}
                >
                  <Icon width={20} name="trash" />
                </Button>
              ) : (
                <div className="w-[25px]"></div>
              )}
            </div>
          ))}
          <div className="my-5 flex max-w-[860px] items-center justify-center gap-2 sm:flex-col sm:gap-0">
            {mode !== 'automatic' && (
              <>
                <Button
                  onClick={() => append(getEmptyTeam())}
                  className="rounded-[10px] px-3 sm:w-[70%] sm:px-4"
                  variant="default"
                  leftIcon={<Icon name="plus" width={18} aria-hidden="true" />}
                >
                  Add team
                </Button>
                <Separator className="mt-5 hidden sm:block" />
                <p className="mb-2.5 hidden text-center text-lg font-bold sm:block">OR</p>
              </>
            )}
            <Button
              variant="filled"
              className="rounded-[10px] px-3 sm:w-[70%] sm:px-4"
              leftIcon={<Icon color="currentColor" name="randomTeam" width={20} aria-hidden="true" />}
              onClick={showTeamGenerator}
            >
              <span className="sm:hidden">Random teams</span>
              <span className="hidden sm:inline">Random team generator</span>
            </Button>
          </div>
          {hasTooFewQuestions && (
            <Alert className="border-primary bg-primary/10">
              <Info className="h-5 w-5" aria-hidden="true" />
              <AlertTitle>Not enough questions</AlertTitle>
              <AlertDescription>
                This quiz has fewer questions ({numOfQuestions}) than teams ({teams.length}). Add questions or use fewer
                teams so each team can answer the same number of questions.
              </AlertDescription>
            </Alert>
          )}
          <h4 className="text-lg font-semibold pt-5 mb-0.5">Points</h4>
          <div className="flex items-center gap-2 mb-5">
            <Checkbox
              id="isQuestionPointsHidden"
              aria-label="Hide points until the question is revealed"
              checked={isQuestionPointsHidden}
              onCheckedChange={() => {
                setValue('isQuestionPointsHidden', !isQuestionPointsHidden);
              }}
            />
            <label htmlFor="isQuestionPointsHidden">Hide points until the question is revealed</label>
          </div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Checkbox
                id="negativePointsMultiplier"
                aria-label="Allow negative points for incorrect response"
                checked={hasNegativePoints}
                onCheckedChange={(checked) => {
                  setValue('negativePointsMultiplier', checked === true ? -0.25 : 0, {
                    shouldDirty: true,
                    shouldTouch: true,
                  });
                }}
              />
              <label htmlFor="negativePointsMultiplier">Allow negative points for incorrect response</label>
            </div>
            <div className="w-full max-w-[220px]">
              <Select
                value={hasNegativePoints ? negativePointsMultiplier.toString() : undefined}
                onValueChange={(value) => {
                  setValue('negativePointsMultiplier', parseFloat(value || '-0.25'), {
                    shouldDirty: true,
                    shouldTouch: true,
                  });
                }}
                disabled={!hasNegativePoints}
              >
                <SelectTrigger aria-label="Negative points per incorrect answer">
                  <SelectValue placeholder="Negative points" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-0.25">1/4 of question points</SelectItem>
                  <SelectItem value="-0.33">1/3 of question points</SelectItem>
                  <SelectItem value="-0.5">1/2 of question points</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <h4 className="text-lg font-semibold pt-5 mb-0.5">Time limits</h4>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <Checkbox
                id="enable-time-limit"
                aria-label="Enable time limit per question"
                checked={timeLimit !== null}
                onCheckedChange={() => {
                  if (timeLimit === null) {
                    setValue('timeLimit', 30);
                  } else {
                    setValue('timeLimit', null);
                  }
                }}
              />
              <label htmlFor="enable-time-limit">Time limit per question (in seconds)</label>
            </div>
            <FormInput
              name="timeLimit"
              id="timeLimit"
              aria-label="Seconds per question"
              disabled={timeLimit === null}
              rules={{
                validate: shouldBeMoreThanZero,
              }}
              type="number"
              size="md"
              className="w-20 flex-none"
              control={control}
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <Checkbox
                id="enable-selection-time-limit"
                aria-label="Enable question selection time limit"
                checked={selectionTimeLimit !== null}
                onCheckedChange={() => {
                  if (selectionTimeLimit === null) {
                    setValue('selectionTimeLimit', 30);
                  } else {
                    setValue('selectionTimeLimit', null);
                  }
                }}
              />
              <label htmlFor="enable-selection-time-limit">Time limit to choose a question (in seconds)</label>
            </div>
            <FormInput
              name="selectionTimeLimit"
              id="selectionTimeLimit"
              aria-label="Seconds to choose a question"
              disabled={selectionTimeLimit === null}
              rules={{
                validate: shouldBeMoreThanZero,
              }}
              type="number"
              size="md"
              className="w-20 flex-none"
              control={control}
            />
          </div>
          <button className="hidden" id="btnGameFormSubmit" type="submit">
            Submit
          </button>
        </form>
      </div>
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background px-6 py-4 backdrop-blur-sm">
        <div className="mx-auto w-full max-w-[980px]">
          <Button
            onClick={submitGameForm}
            disabled={numOfQuestions === null || hasTooFewQuestions}
            variant="filled"
            size="lg"
            className="w-full rounded-xl border-0 bg-game-start text-on-solid hover:opacity-95"
            leftIcon={<Icon name="done" color="currentColor" />}
          >
            Play Game
          </Button>
        </div>
      </div>
    </div>
  );
}
