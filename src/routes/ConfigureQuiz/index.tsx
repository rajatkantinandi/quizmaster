import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../../useStore';
import { useForm, useFieldArray } from 'react-hook-form';
import { FormInput } from '../../components/FormInputs';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem as Radio } from '@/components/ui/radio-group';
import { ArrowLeft } from 'lucide-react';
import Icon from '../../components/Icon';
import { cn } from '@/lib/utils';
import { plural } from '../../helpers/textHelpers';
import AddOrUpdateQuizName from '../../components/AddOrUpdateQuizName';
import { useNavigate } from 'react-router';
import QuestionsListPanel from './QuestionsListPanel';
import { track } from '../../helpers/track';
import { TrackingEvent } from '../../constants';
import MoveQuestionModal from '../../components/MoveQuestionModal';
import { useSearchParams } from 'react-router-dom';
import PageLoader from '../../components/PageLoader';
import { getEmptyCategory, getEmptyQuestion } from '@/helpers';
import Modal from '../../components/Modal';
import QuestionEdit from '../../components/QuestionEdit';
import { Category, Question } from '../../types';
import { hasValidQuestionPoints } from '../../helpers/quizViewHelper';

export type ConfigureQuizFormValues = {
  categories: Category[];
};

function restoreCategoryIds(categories: Category[]) {
  const usedIds = new Set(categories.map(({ categoryId }) => String(categoryId)));
  let nextId = 0;

  return categories.map((category) => {
    if (category.categoryId != null) return category;

    while (usedIds.has(String(nextId))) nextId += 1;
    const categoryId = nextId++;
    return {
      ...category,
      categoryId,
      questions: category.questions.map((question) => ({ ...question, categoryId })),
    };
  });
}

export default function ConfigureQuiz({
  quizId,
  userName = 'guest',
}: {
  quizId: string;
  userName: string | undefined;
}) {
  const [quizName, setQuizName] = useState('');
  const [searchParams] = useSearchParams();
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number | null>(null);
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [expandedQuestionIndex, setExpandedQuestionIndex] = useState<number | null | 'all'>(null);
  const [rearrangeMode, setRearrangeMode] = useState(false);
  const [moveQuestionModalState, setMoveQuestionModalState] = useState<{
    show: boolean;
    questionId: Question['questionId'] | null;
  }>({
    show: false,
    questionId: null,
  });
  const {
    createOrUpdateQuiz,
    getQuiz,
    sendBeaconPost,
    showAlert,
    showModal,
    updateQuizName,
    updatePreviewQuiz,
    saveCatalogQuizForPreview,
  } = useStore();
  const navigate = useNavigate();
  const {
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    control,
  } = useForm<ConfigureQuizFormValues>({
    defaultValues: {
      categories: [],
    },
  });
  const { append, remove, update } = useFieldArray({
    control,
    name: 'categories',
  });
  const categories = watch('categories');
  const activeCategory = categories[activeCategoryIndex];
  const activeQuestions = activeCategory?.questions || [];
  const questionEditRef = useRef<HTMLFormElement>(null);
  const questionSavePending = useRef(false);
  const [isSavingQuestion, setIsSavingQuestion] = useState(false);
  const categoriesRef = useRef<Category[]>([]);
  const quizNameRef = useRef('');
  const isDraftRef = useRef(true);
  const isQuizAlreadySaved = useRef(false);
  const hasLoadedQuizRef = useRef(false);
  categoriesRef.current = categories;
  quizNameRef.current = quizName;
  const isPreview = quizId === 'preview';
  const [isLoading, setIsLoading] = useState(true);
  const [previewError, setPreviewError] = useState('');

  useEffect(() => {
    (async () => {
      let quiz;
      if (isPreview) {
        const slug = searchParams.get('slug');
        const name = searchParams.get('quizName');
        const catalogQuizReference = slug ? { slug } : name ? { name } : null;

        try {
          quiz = catalogQuizReference ? await saveCatalogQuizForPreview(catalogQuizReference) : null;
        } catch {
          setPreviewError('Could not load this catalog quiz. Please try again.');
          return;
        }

        if (!quiz) {
          setPreviewError('Catalog quiz not found.');
          return;
        }
      } else {
        quiz = await getQuiz(quizId, false);
        if (!quiz) {
          navigate(`/my-quizzes`);
          return;
        }
      }

      setQuizName(quiz.name);
      isDraftRef.current = !!quiz.isDraft;
      const loadedCategories = restoreCategoryIds(quiz.categories);
      let activeQuestionIndex: number | null = null;
      const activeCategoryIndex = loadedCategories.findIndex((category) => {
        const idx = category.questions.findIndex((question) => !isValidQuestion(question));
        activeQuestionIndex = idx >= 0 ? idx : null;

        return idx >= 0;
      });

      const index = Math.max(activeCategoryIndex, 0);
      setActiveCategoryIndex(index);
      setActiveQuestionIndex(activeQuestionIndex);
      setValue('categories', loadedCategories);
      setIsLoading(false);
      categoriesRef.current = loadedCategories;
      quizNameRef.current = quiz.name;
      hasLoadedQuizRef.current = true;
    })();

    return () => {
      if (!hasLoadedQuizRef.current || isQuizAlreadySaved.current || isPreview) {
        return;
      }

      console.log('unmount');
      sendBeaconPost({
        name: quizNameRef.current,
        quizId,
        categories: categoriesRef.current,
        isDraft: isDraftRef.current,
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (categories.length > 0 && categories.length < activeCategoryIndex + 1) {
      setActiveCategory(categories.length - 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, activeCategoryIndex]);

  useEffect(() => {
    if (!isPreview && hasLoadedQuizRef.current) {
      window.onbeforeunload = function () {
        sendBeaconPost({
          name: quizName,
          quizId,
          categories,
          isDraft: isDraftRef.current,
        });
      };
    }

    return () => {
      window.onbeforeunload = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, quizName, quizId]);

  async function onFormSubmit(formData: ConfigureQuizFormValues) {
    let invalidCategoryIndex = formData.categories.findIndex((category) =>
      category.questions.some((question) => !isValidQuestion(question)),
    );

    if (invalidCategoryIndex >= 0) {
      showAlert({
        message: 'Some questions are not completed. Either complete them or remove them.',
        type: 'error',
      });
      setActiveCategory(invalidCategoryIndex);

      return;
    }

    invalidCategoryIndex = formData.categories.findIndex((category) => category.questions.length === 0);

    if (invalidCategoryIndex >= 0) {
      showAlert({
        message: 'All categories must have atleast 1 question',
        type: 'error',
      });
      setActiveCategory(invalidCategoryIndex);

      return;
    }

    try {
      isDraftRef.current = false;
      isQuizAlreadySaved.current = true;
      await createOrUpdateQuiz({
        categories: formData.categories,
        quizId: isPreview ? undefined : quizId,
        name: quizName,
        isDraft: false,
        isAddedFromCatalog: isPreview,
      });
      track(TrackingEvent.QUIZ_CREATED, {
        quizName,
        isAddedFromCatalog: isPreview,
        numOfCategories: formData.categories.length,
        numOfQuestions: formData.categories.reduce((sum, curr) => sum + curr.questions.length, 0),
      });

      showAlert({
        message: 'Quiz has been saved successfully.',
        type: 'success',
      });

      if (isPreview) {
        updatePreviewQuiz(null);
      }

      navigate(`/my-quizzes`);
    } catch (err) {
      showAlert({
        message: 'Something went wrong while saving the quiz data. Please try again later.',
        type: 'error',
      });
    }
  }

  const confirmRemoveCategory = (index: number, hasQuestion: boolean) => {
    if (hasQuestion) {
      showModal({
        title: 'Delete Category',
        body: 'This category has questions. Are you sure you want to delete it?',
        okCallback: () => remove(index),
        okText: 'Delete Category',
        cancelText: 'Cancel',
      });
    } else {
      remove(index);
    }
  };

  const setActiveCategory = (value: string | number) => {
    const index = parseInt(`${value}`, 10);
    setActiveCategoryIndex(index);
    setActiveQuestionIndex(null);
    setExpandedQuestionIndex(null);
  };

  function isValidQuestion(question: Question) {
    const { options, text, points } = question;

    return (
      !!text &&
      hasValidQuestionPoints(points) &&
      options.length > 0 &&
      options.some((option) => option.isCorrect) &&
      !options.some((option) => !option.text)
    );
  }

  function changeQuizName() {
    showModal({
      title: 'Edit quiz name',
      body: (
        <AddOrUpdateQuizName
          name={quizName}
          hideSubmitButton
          handleFormSubmit={(data) => handleQuizName(data, quizId)}
        />
      ),
      okCallback: () => {
        document.getElementById('btnUpdateQuizNameForm')?.click();
      },
      okText: 'Update',
      cancelText: 'Cancel',
    });
  }

  function handleRearrangeQuestions() {
    if (activeQuestionIndex !== null) {
      showAlert({
        message: 'Please save all the questions before rearrange',
        type: 'warning',
      });
    } else {
      setRearrangeMode(!rearrangeMode);
      setExpandedQuestionIndex(null);
    }
  }

  async function handleQuizName(data: { name: string }, quizId: string) {
    await updateQuizName({ ...data, quizId, isPreview });
    setQuizName(data.name);
  }

  const openAddQuestionModal = () => {
    setActiveQuestionIndex(activeQuestions.length);
    setExpandedQuestionIndex(null);
    setIsAddingQuestion(true);
  };

  const openEditQuestionModal = (idx: number) => {
    setIsAddingQuestion(false);
    setActiveQuestionIndex(idx);
  };

  const closeQuestionModal = () => {
    if (questionSavePending.current) return;
    setIsAddingQuestion(false);
    setActiveQuestionIndex(null);
  };

  function saveQuizCategories(categoriesToSave: Category[]) {
    return createOrUpdateQuiz({
      categories: categoriesToSave,
      quizId,
      name: quizName,
      isDraft: isDraftRef.current,
      isPreview,
    });
  }

  async function handleSaveQuestion(question: Question) {
    if (!activeCategory || activeQuestionIndex === null || questionSavePending.current) {
      return;
    }

    const questions = [...activeQuestions];
    questions[activeQuestionIndex] = { ...question, categoryId: activeCategory.categoryId };
    const updatedCategory = {
      ...activeCategory,
      questions,
    };
    questionSavePending.current = true;
    setIsSavingQuestion(true);

    try {
      await saveQuizCategories(categories.map((category, index) => (index === activeCategoryIndex ? updatedCategory : category)));
      update(activeCategoryIndex, updatedCategory);
      setExpandedQuestionIndex(activeQuestionIndex);
      setIsAddingQuestion(false);
      setActiveQuestionIndex(null);
      showAlert({ message: 'Question has been saved successfully.', type: 'success' });
    } catch {
      showAlert({ message: 'Could not save the question. Please try again.', type: 'error' });
    } finally {
      questionSavePending.current = false;
      setIsSavingQuestion(false);
    }
  }

  function openMoveQuestionModal(questionId: Question['questionId']): void {
    if (categories.length === 1) {
      showAlert({
        message: 'There is no other category to move question.',
        type: 'warning',
      });
    } else {
      setMoveQuestionModalState({
        show: true,
        questionId,
      });
    }
  }

  function closeMoveQuestionModal() {
    if (!questionSavePending.current) setMoveQuestionModalState({ show: false, questionId: null });
  }

  async function handleMoveQuestions(destinationIndex: number) {
    const source = activeCategory;
    const destination = categories[destinationIndex];
    if (!source || !destination || destinationIndex === activeCategoryIndex || questionSavePending.current) return;

    const questionIndex = source.questions.findIndex(({ questionId }) => questionId === moveQuestionModalState.questionId);
    if (questionIndex < 0) return;

    const sourceQuestions = [...source.questions];
    const [question] = sourceQuestions.splice(questionIndex, 1);
    const updatedCategories = [...categories];
    updatedCategories[activeCategoryIndex] = { ...source, questions: sourceQuestions };
    updatedCategories[destinationIndex] = {
      ...destination,
      questions: [...destination.questions, { ...question, categoryId: destination.categoryId }],
    };

    questionSavePending.current = true;
    setIsSavingQuestion(true);
    try {
      await saveQuizCategories(updatedCategories);
      setValue('categories', updatedCategories);
      setExpandedQuestionIndex(null);
      setMoveQuestionModalState({ show: false, questionId: null });
    } catch {
      showAlert({ message: 'Could not move the question. Please try again.', type: 'error' });
    } finally {
      questionSavePending.current = false;
      setIsSavingQuestion(false);
    }
  }

  if (previewError) {
    return (
      <div>
        <p role="alert" className="mb-4">{previewError}</p>
        <Button onClick={() => navigate(`/catalog/${userName}`, { replace: true })}>Back to Catalog</Button>
      </div>
    );
  }

  if (isLoading) {
    return <PageLoader />;
  }

  return (
    <>
      <form onSubmit={handleSubmit(onFormSubmit)}>
        <div className="flex w-full flex-col gap-4 lg:flex-row lg:items-start lg:gap-0">
          <div className="w-full lg:max-w-[470px] lg:flex-1">
            <div className="mb-3 flex items-center gap-2 lg:mb-5 lg:pb-2.5">
              <Button
                variant="ghost"
                size="icon"
                className="size-9 shrink-0 lg:hidden"
                aria-label={isPreview ? 'Back to Catalog' : 'Back to My quizzes'}
                onClick={() => navigate(`/${isPreview ? 'catalog' : 'my-quizzes'}/${userName}`)}
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Button>
              <h2 className="min-w-0 break-words text-base font-bold lg:text-2xl">{quizName}</h2>
              <Button size="icon" variant="ghost" aria-label="Edit quiz name" className="shrink-0" onClick={changeQuizName}>
                <Icon name="pencil" width={20} />
              </Button>
            </div>
            <h4 className="mb-3 text-lg font-semibold">Categories</h4>
            <RadioGroup
              className="flex flex-col"
              name="activeCategory"
              value={`${activeCategoryIndex}`}
              onValueChange={setActiveCategory}
            >
              {categories.map((item, idx) => (
                <Card
                  shadow={idx === activeCategoryIndex ? 'sm' : undefined}
                  className={cn(
                    'flex w-full items-center gap-4 border-0 px-4 py-2 shadow-none',
                    idx === activeCategoryIndex &&
                      'border bg-[var(--primary-card-bg)] lg:relative lg:-right-px lg:z-[1] lg:rounded-r-none lg:border-r-0',
                  )}
                  key={item.categoryId ?? idx}
                >
                  <Radio id={`category-${idx}`} value={`${idx}`} aria-label={item.categoryName || `Category ${idx + 1}`} className="self-start mt-4" />
                  <div className="flex min-w-0 flex-1 items-start gap-1 pt-3">
                    <span className="font-bold mr-[5px]">{idx + 1}.</span>
                    <div className="flex flex-col flex-1 gap-1">
                      {idx === activeCategoryIndex ? (
                        <FormInput
                          name={`categories.${idx}.categoryName`}
                          id={`categories.${idx}.categoryName`}
                          rules={{ required: 'Please enter category name' }}
                          type="text"
                          aria-label="Category name"
                          placeholder="Enter category name"
                          variant={'filled'}
                          size="md"
                          autoFocus
                          className="[&_input]:mr-[27px] [&_input]:mt-[-10px] [&_input]:font-bold"
                          control={control}
                        />
                      ) : (
                        <label htmlFor={`category-${idx}`} className="cursor-pointer break-words text-base font-bold">{item.categoryName}</label>
                      )}
                      {!errors.categories?.[idx]?.categoryName?.message && (
                        <div
                          className={cn('font-bold text-muted-foreground text-left text-xs', {
                            'mt-[5px]': idx === activeCategoryIndex,
                          })}
                        >
                          {item.questions.length > 0 && (
                            <span className="mr-0.5">
                              {plural(item.questions.length, '%count question', '%count questions')}
                            </span>
                          )}
                          {(item.questions.length === 0 ||
                            item.questions.some((question) => !isValidQuestion(question))) &&
                            idx !== activeCategoryIndex && (
                              <Badge variant="destructive" className="mt-0.5">
                                Incomplete
                              </Badge>
                            )}
                        </div>
                      )}
                    </div>
                  </div>
                  {categories.length > 1 && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="ml-[5px] shrink-0 self-start"
                      aria-label={`Delete category ${idx + 1}`}
                      onClick={() => confirmRemoveCategory(idx, item.questions.length > 0)}
                    >
                      <Icon width={20} name="trash" />
                    </Button>
                  )}
                </Card>
              ))}
            </RadioGroup>
            <Button
              className="mt-5 rounded-xl"
              onClick={() => {
                setActiveCategoryIndex(categories.length);
                setActiveQuestionIndex(null);
                setExpandedQuestionIndex(null);
                append(getEmptyCategory());
              }}
              variant="default"
              leftIcon={<Icon name="plus" width={18} />}
            >
              Add Category
            </Button>
          </div>
          <QuestionsListPanel
            activeCategory={activeCategory}
            activeCategoryIndex={activeCategoryIndex}
            activeQuestionIndex={activeQuestionIndex}
            expandedQuestionIndex={expandedQuestionIndex}
            control={control}
            setActiveQuestionIndex={setActiveQuestionIndex}
            isValidQuestion={isValidQuestion}
            setExpandedQuestionIndex={setExpandedQuestionIndex}
            handleRearrangeQuestions={handleRearrangeQuestions}
            rearrangeMode={rearrangeMode}
            handleMoveQuestions={openMoveQuestionModal}
            onAddQuestion={openAddQuestionModal}
            onEditQuestion={openEditQuestionModal}
          />
        </div>
        <div className="flex justify-center">
          <div className="flex w-full max-w-2xl flex-wrap items-center justify-center gap-3 py-5 sm:flex-nowrap">
            {isPreview && (
              <Button
                variant="outline"
                size="xl"
                className="w-full rounded-full sm:w-5/12"
                onClick={() => {
                  track(TrackingEvent.CATALOG_QUIZ_NOT_SAVED, {
                    quizName,
                    isAddedFromCatalog: true,
                    numOfCategories: categories.length,
                    numOfQuestions: categories.reduce((sum, curr) => sum + curr.questions.length, 0),
                  });
                  navigate(`/catalog/${userName}`);
                }}
              >
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              variant="filled"
              size="xl"
              className="w-full rounded-full sm:w-7/12"
              leftIcon={<Icon name="done" color="currentColor" />}
            >
              {isPreview ? 'Add to my quizzes' : 'Complete quiz'}
            </Button>
          </div>
        </div>
      </form>
      {moveQuestionModalState.show && (
        <MoveQuestionModal
          categories={categories}
          activeCategoryIndex={activeCategoryIndex}
          okCallback={handleMoveQuestions}
          onClose={closeMoveQuestionModal}
          isSaving={isSavingQuestion}
        />
      )}
      {activeQuestionIndex !== null && activeCategory && (
        <Modal
          deferBodyUntilOpen
          modalProps={{
            title: isAddingQuestion ? 'Add new question' : 'Edit question',
            bodyClassName: 'h-[calc(100vh-250px)] max-sm:pr-0',
            body: (
              <QuestionEdit
                questionNum={activeQuestionIndex + 1}
                question={activeQuestions[activeQuestionIndex] || getEmptyQuestion(activeCategory.categoryId)}
                saveQuestion={handleSaveQuestion}
                ref={questionEditRef}
              />
            ),
            okText: 'Save',
            disableOkButton: isSavingQuestion,
            size: 'xl',
            cancelCallback: closeQuestionModal,
            okCallback: () => questionEditRef.current?.requestSubmit(),
            closeOnOkClick: false,
          }}
        />
      )}
    </>
  );
}
