import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Category } from '../../types';

export default function MoveQuestionModal({
  categories,
  activeCategoryIndex,
  okCallback,
  onClose,
  isSaving,
}: {
  categories: Category[];
  activeCategoryIndex: number;
  okCallback: (index: number) => void;
  onClose: () => void;
  isSaving: boolean;
}) {
  const [categoryToMove, setCategoryToMove] = useState(activeCategoryIndex === 0 ? 1 : 0);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Move question to category</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm text-muted-foreground mb-4">Choose a category to move question to</p>
          <RadioGroup value={`${categoryToMove}`} onValueChange={(val) => setCategoryToMove(parseInt(val))}>
            {categories.map((category, idx) =>
              idx === activeCategoryIndex ? null : (
                <div key={idx} className="flex items-center space-x-2">
                  <RadioGroupItem
                    value={`${idx}`}
                    id={`move-question-category-${idx}`}
                    aria-label={category.categoryName || `Category ${idx + 1}`}
                  />
                  <label htmlFor={`move-question-category-${idx}`}>{category.categoryName}</label>
                </div>
              ),
            )}
          </RadioGroup>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" color="dark" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button variant="default" onClick={() => okCallback(categoryToMove)} disabled={isSaving}>
            Move
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
