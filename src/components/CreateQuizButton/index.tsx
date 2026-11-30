import React from 'react';
import { Button } from '@/components/ui/button';
import Icon from '../../components/Icon';
import { useNavigate } from 'react-router';

type Props = {
  userName: string;
  isFloating?: boolean;
};

function CreateQuizButton({ userName, isFloating = false }: Props): React.JSX.Element {
  const navigate = useNavigate();

  const Btn = (
    <Button
      size={isFloating ? 'xl' : 'lg'}
      onClick={() => navigate(`/configure-quiz/${userName}`)}
      variant="filled"
      className={isFloating ? 'shadow-lg' : 'shadow-sm text-lg'}
      radius="xl"
      leftIcon={<Icon name="plus" color="currentColor" width={18} height={18} />}
    >
      Create Quiz
    </Button>
  );

  if (isFloating) {
    return (
      <div className="sticky bottom-[env(safe-area-inset-bottom,0px)] mt-auto self-end py-3 lg:fixed lg:bottom-8 lg:right-8 lg:mt-0 lg:py-0">
        {Btn}
      </div>
    );
  }

  return Btn;
}

export default CreateQuizButton;
