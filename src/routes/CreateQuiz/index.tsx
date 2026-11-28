import React from 'react';
import { useStore } from '../../useStore';
import { FieldValues } from 'react-hook-form';
import { useNavigate } from 'react-router';
import AddOrUpdateQuizName from '../../components/AddOrUpdateQuizName';
import { getEmptyCategory } from '../../helpers';

export default function ConfigureQuiz({ userName = 'guest' }) {
  const navigate = useNavigate();
  const { createOrUpdateQuiz } = useStore();

  async function handleAddQuizName(formData: FieldValues) {
    const data: any = {
      name: formData.name,
      categories: [getEmptyCategory()],
      isDraft: true,
    };
    const resp = await createOrUpdateQuiz(data);

    navigate(`/configure-quiz/${userName}/${resp.quizId}`);
  }

  return (
    <>
      <div className="grid grid-cols-12 items-center pt-5">
        <div className="col-span-12 mt-5 pt-5 md:col-span-6 md:col-start-4 xl:col-span-4 xl:col-start-5">
          <AddOrUpdateQuizName handleFormSubmit={handleAddQuizName} />
        </div>
      </div>
    </>
  );
}
