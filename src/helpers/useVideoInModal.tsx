import React from 'react';
import { useStore } from '../useStore';

type Props = {
  videoEmbedUrl: string;
  videoTitle?: string;
};

export default function useVideoInModal({ videoEmbedUrl, videoTitle }: Props) {
  const { showModal } = useStore();
  const title = videoTitle || 'Video';

  const showVideo = () => {
    showModal({
      title,
      body: (
        <iframe
          title={title}
          className="block aspect-video max-h-[calc(100dvh-6rem)] w-full border-0 max-lg:max-w-[calc((100dvh-6rem)*16/9)] lg:max-h-[calc(92dvh-3rem-2px)]"
          allowFullScreen
          allow="autoplay"
          src={videoEmbedUrl}
        />
      ),
      className: [
        'content-start grid-rows-[2.25rem_auto] gap-0 overflow-hidden px-4 pb-0 pt-3 sm:rounded-none sm:px-4 sm:pb-0 sm:pt-3 lg:rounded-lg',
        'max-lg:left-0 max-lg:top-0 max-lg:h-dvh max-lg:max-h-none max-lg:w-full max-lg:max-w-none',
        'max-lg:translate-x-0 max-lg:translate-y-0 max-lg:grid-rows-[2.25rem_minmax(0,1fr)_3rem] max-lg:border-0',
      ].join(' '),
      bodyClassName: '-mx-4 max-h-none overflow-hidden pr-0 max-lg:grid max-lg:place-items-center',
      okText: '',
      cancelText: '',
    });
  };

  return showVideo;
}
