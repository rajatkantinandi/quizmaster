import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { useEffect, useState } from 'react';
import Icon from '../../components/Icon';
import ImportQuizzesButton from '../../components/ImportQuizzesButton';
import { Quiz } from '../../types';
import { useStore } from '../../useStore';

type Props = {
  quizzes: Quiz[];
};

const DEFAULT_SORT_BY = 'recency';

export default function ActionBar({ quizzes }: Props) {
  const { setQuizzesSelectorState, showModal, deleteQuizzes, sortQuizzes } = useStore();
  const [sortBy, setSortBy] = useState(DEFAULT_SORT_BY);

  useEffect(() => {
    sortQuizzes(sortBy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, quizzes]);

  function handleDeleteQuizzes() {
    setQuizzesSelectorState({
      action: 'delete',
      message: 'Select quizzes to delete',
      show: true,
      selectedQuizzes: [],
      onNextClick: (selectedQuizzes) => {
        showModal({
          title: 'Delete Quizzes',
          body: (
            <>
              <p>Are you sure you want to delete following quizzes ?</p>
              <ol>
                {selectedQuizzes.map((quizId) => (
                  <li key={quizId}>{quizzes.find((quiz) => quiz.quizId === quizId)?.name}</li>
                ))}
              </ol>
            </>
          ),
          okCallback: async () => {
            await deleteQuizzes(selectedQuizzes);
            setQuizzesSelectorState({
              action: '',
              message: '',
              show: false,
              selectedQuizzes: [],
            });
          },
          cancelCallback: () => {
            setQuizzesSelectorState({
              action: '',
              message: '',
              show: false,
              selectedQuizzes: [],
            });
          },
          okText: 'Delete Quizzes',
          cancelText: 'Cancel',
        });
      },
      onCancelClick: () => {
        setQuizzesSelectorState({
          action: '',
          message: '',
          show: false,
          selectedQuizzes: [],
        });
      },
    });
  }

  return (
    <div className="mb-5 mt-2 flex items-center justify-between gap-2 sm:flex-wrap sm:gap-4">
      <Select value={sortBy} onValueChange={(val) => setSortBy(val || DEFAULT_SORT_BY)}>
        <SelectTrigger aria-label="Sort my quizzes" className="min-w-0 max-w-[190px] gap-2 [&>svg]:shrink-0">
          <div className="flex min-w-0 items-center gap-2 [&>span]:truncate">
            <Icon width="16" name="sort" className="shrink-0" aria-hidden="true" />
            <SelectValue placeholder="Sort by" />
          </div>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="recency">Recently Updated</SelectItem>
          <SelectItem value="createDate">Create Date</SelectItem>
          <SelectItem value="name">Name</SelectItem>
        </SelectContent>
      </Select>
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <ImportQuizzesButton compactOnMobile />
        <Button
          onClick={handleDeleteQuizzes}
          color="red"
          title="Delete Quizzes"
          className="gap-2 max-sm:w-10 max-sm:px-0"
        >
          <Icon color="currentColor" width={18} height={18} name="trash" aria-hidden="true" />
          <span className="max-sm:sr-only">Delete Quizzes</span>
        </Button>
      </div>
    </div>
  );
}
