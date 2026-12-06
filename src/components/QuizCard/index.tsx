import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import Icon, { IconName } from '../../components/Icon';
import { tilesBGColors, TrackingEvent } from '../../constants';
import { plural } from '../../helpers';
import { track } from '../../helpers/track';
import { useStore } from '../../useStore';

type QuizMetadata = {
  name: string;
  catalogSlug?: string;
  numOfCategories: number;
  numOfQuestions: number;
  isDraft?: boolean;
  isPublished?: boolean;
  isAddedFromCatalog?: boolean;
  isInCatalog?: boolean;
  createDate: string;
  quizId: number;
};

type Props = {
  quizMetadata: QuizMetadata;
  index: number;
  userName: string;
  handleDownload?: () => void;
};

export default function QuizCard({ quizMetadata, index, userName, handleDownload }: Props) {
  const navigate = useNavigate();
  const { quizzesSelector, showAlert, toggleSelectedQuizzes, getInCompletedGame } = useStore();
  const [isImportingFromCatalog, setIsImportingFromCatalog] = useState(false);
  const isSelectingQuiz = quizzesSelector.show && !quizMetadata.isInCatalog;
  const isQuizSelected = quizzesSelector.selectedQuizzes.includes(quizMetadata.quizId);

  async function handlePlayGame(quizId: number) {
    const gameId = await getInCompletedGame(quizId);

    track(TrackingEvent.PLAY_QUIZ, {
      quizName: quizMetadata.name,
      isAddedFromCatalog: !!quizMetadata.isAddedFromCatalog,
      numOfCategories: quizMetadata.numOfCategories,
      numOfQuestions: quizMetadata.numOfQuestions,
    });

    if (gameId) {
      navigate(`/play-game/${userName}/${gameId}`);
    } else {
      navigate(`/configure-game/${userName}/${quizId}`);
    }
  }

  function previewQuiz() {
    const { name, catalogSlug } = quizMetadata;
    setIsImportingFromCatalog(true);
    track(TrackingEvent.CATALOG_QUIZ_PREVIEWED, {
      quizName: name,
      isAddedFromCatalog: true,
      numOfCategories: quizMetadata.numOfCategories,
      numOfQuestions: quizMetadata.numOfQuestions,
    });

    const previewParams = new URLSearchParams(catalogSlug ? { slug: catalogSlug } : { quizName: name });
    navigate(`/configure-quiz/${userName}/preview?${previewParams}`);
  }

  return (
    <Card
      shadow="sm"
      className="w-[20%] min-w-[250px] h-[320px] m-2 rounded-[10px] flex flex-col relative overflow-hidden"
    >
      <div style={{ backgroundColor: tilesBGColors[index % 5] }} className="py-4 w-full">
        <Icon
          name={`quiz_${(index % 13) + 1}` as IconName}
          width="100%"
          height={120}
          color="var(--on-solid)"
          className="opacity-50"
        />
      </div>
      <CardContent inert={isSelectingQuiz} className="flex flex-col justify-between flex-1 p-4 w-full">
        <div className="flex flex-col">
          <div className="flex justify-between items-start mt-4">
            <h3 className="font-bold text-sm line-clamp-2" title={quizMetadata.name}>
              {quizMetadata.name}
            </h3>
            {quizMetadata.isDraft && (
              <Badge variant="secondary" className="ml-2 shrink-0">
                Draft
              </Badge>
            )}
            {quizMetadata.isPublished && (
              <Badge variant="success" className="ml-2 shrink-0">
                Published
              </Badge>
            )}
          </div>
          <p className="mb-1 text-xs italic text-muted-foreground">
            Created on:{' '}
            {new Date(quizMetadata.createDate).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
          <p className="text-sm">
            {plural(quizMetadata.numOfCategories, '%count category', '%count categories')},{' '}
            {plural(quizMetadata.numOfQuestions, '%count question', '%count questions')}
          </p>
        </div>
        <div className="flex justify-between mt-4 self-stretch gap-2">
          {quizMetadata.isInCatalog || quizMetadata.isDraft ? (
            <Button
              variant="filled"
              color="pink"
              className="w-full"
              leftIcon={<Icon color="currentColor" name={quizMetadata.isInCatalog ? 'play' : 'pencil'} width={16} />}
              disabled={isImportingFromCatalog}
              onClick={() => {
                if (quizMetadata.isInCatalog) {
                  previewQuiz();
                } else {
                  navigate(`/configure-quiz/${userName}/${quizMetadata.quizId}`);
                }
              }}
            >
              {quizMetadata.isInCatalog ? 'Preview' : 'Edit'}
            </Button>
          ) : (
            <>
              <Button
                className="flex-1"
                leftIcon={<Icon color="currentColor" name="playCircle" width={16} />}
                onClick={() => handlePlayGame(quizMetadata.quizId)}
              >
                Play
              </Button>
              <Button
                title="Edit quiz"
                variant="light"
                size="icon"
                onClick={() => navigate(`/configure-quiz/${userName}/${quizMetadata.quizId}`)}
              >
                <Icon color="var(--muted-foreground)" name="pencil" width={18} />
              </Button>
              {!!handleDownload && (
                <Button title="Download quiz" variant="light" size="icon" onClick={handleDownload}>
                  <Icon color="var(--muted-foreground)" name="download" width={18} />
                </Button>
              )}
            </>
          )}
        </div>
      </CardContent>
      {isSelectingQuiz && (
        <button
          type="button"
          aria-label={`Select ${quizMetadata.name}`}
          aria-pressed={isQuizSelected}
          className="absolute inset-0 bg-on-solid/50 border-0 cursor-pointer flex items-center justify-center"
          onClick={() => {
            if (quizzesSelector.action === 'publish' && quizMetadata.isDraft) {
              showAlert({
                message: 'Quiz in draft state is not allowed to publish.',
                type: 'info',
              });
            } else {
              toggleSelectedQuizzes(quizMetadata.quizId);
            }
          }}
        >
          <Icon
            name={isQuizSelected ? 'checkmarkFilled' : 'checkmarkOutline'}
            width={200}
            height={150}
            className="mt-[-50px]"
          />
        </button>
      )}
    </Card>
  );
}
