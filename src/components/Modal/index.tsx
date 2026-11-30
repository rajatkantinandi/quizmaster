import React, { useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { useStoreValue } from '../../useStore';
import { ModalState } from '../../stores/appStore';

interface ModalProps {
  modalProps?: ModalState;
  deferBodyUntilOpen?: boolean;
}

function Modal({ modalProps, deferBodyUntilOpen = false }: ModalProps) {
  const showModal = useStoreValue('showModal');
  const modal = useStoreValue('modal');
  const okRef = useRef<HTMLButtonElement>(null);
  const [shouldNotShowAgain, setShouldNotShowAgain] = useState(false);
  const [dialogElement, setDialogElement] = useState<HTMLDivElement | null>(null);
  const [bodyReady, setBodyReady] = useState(!deferBodyUntilOpen);
  const {
    body,
    title,
    okText = 'OK',
    cancelText = 'Cancel',
    className = '',
    bodyClassName,
    okCallback,
    cancelCallback,
    size = 'large',
    isAlert = false,
    doNotShowAgainKey,
    closeOnOkClick = true,
    disableOkButton = false,
  } = modalProps || modal || {};

  function hideModal() {
    showModal(null);
  }

  useEffect(() => {
    if (okRef.current && isAlert) {
      okRef.current.focus();
    }
  }, [isAlert]);

  useEffect(() => {
    if (!dialogElement || bodyReady) return;

    const animations = dialogElement.getAnimations?.() ?? [];
    if (animations.length === 0) {
      setBodyReady(true);
      return;
    }

    let mounted = true;
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (mounted) setBodyReady(true);
    });
    return () => {
      mounted = false;
    };
  }, [dialogElement, bodyReady]);

  const onClose = () => {
    hideModal();

    if (cancelCallback) {
      cancelCallback();
    }
  };

  const getSizeClass = () => {
    switch (size) {
      case 'xl':
        return 'max-w-4xl';
      case 'large':
        return 'max-w-2xl';
      case 'small':
        return 'max-w-sm';
      default:
        return 'max-w-lg';
    }
  };

  return (
    <Dialog open={!!modal || !!modalProps} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        ref={deferBodyUntilOpen ? setDialogElement : undefined}
        className={`${getSizeClass()} max-h-[92vh] ${className}`}
        onInteractOutside={(ev) => {
          if (!isAlert) {
            ev.preventDefault();
          }
        }}
      >
        <DialogHeader className={title ? undefined : 'sr-only'}>
          <DialogTitle className="text-lg font-bold">{title || 'Quizmaster'}</DialogTitle>
        </DialogHeader>
        <div className={cn('max-h-[calc(100vh-250px)] overflow-auto pr-5', bodyClassName)}>
          {bodyReady ? (
            body
          ) : (
            <div role="status" className="grid h-full place-items-center text-sm text-muted-foreground">
              Loading editor…
            </div>
          )}
          {!!doNotShowAgainKey && (
            <div className="mt-6 flex items-center gap-2">
              <Checkbox
                id="do-not-show-again"
                checked={shouldNotShowAgain}
                onCheckedChange={() => setShouldNotShowAgain(!shouldNotShowAgain)}
              />
              <label htmlFor="do-not-show-again" className="text-sm cursor-pointer">
                Do not show this message again
              </label>
            </div>
          )}
        </div>
        {(!!cancelText || !!okText) && (
          <DialogFooter className="justify-end gap-2">
            {!!cancelText && (
              <Button variant="outline" onClick={onClose}>
                {cancelText}
              </Button>
            )}
            {!!okText && (
              <Button
                ref={okRef}
                variant="filled"
                disabled={disableOkButton || !bodyReady}
                onClick={() => {
                  if (okCallback) {
                    okCallback();
                  }
                  if (doNotShowAgainKey && shouldNotShowAgain) {
                    localStorage.setItem('DoNotShow' + doNotShowAgainKey, 'true');
                  }

                  if (closeOnOkClick) {
                    hideModal();
                  }
                }}
              >
                {okText}
              </Button>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default Modal;
