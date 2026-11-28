import React from 'react';
import { useStore } from '../useStore';

type Props = {
  videoEmbedUrl: string;
  videoTitle?: string;
};

export default function useVideoInModal({ videoEmbedUrl, videoTitle }: Props) {
  const { showModal } = useStore();

  const showVideo = () => {
    showModal({
      body: (
        <iframe
          title={videoTitle || 'Video'}
          className="block aspect-video max-h-[calc(100dvh-3rem)] w-full border-0 lg:max-h-[calc(92dvh-3rem-2px)]"
          allowFullScreen
          allow="autoplay"
          src={videoEmbedUrl}
        />
      ),
      className: [
        'content-start overflow-hidden p-0 pt-12 sm:rounded-none sm:p-0 sm:pt-12 lg:rounded-lg',
        'max-lg:left-0 max-lg:top-0 max-lg:h-dvh max-lg:max-h-none max-lg:w-full max-lg:max-w-none',
        'max-lg:translate-x-0 max-lg:translate-y-0 max-lg:border-0',
      ].join(' '),
      bodyClassName: 'max-h-none overflow-hidden pr-0',
      okText: '',
      cancelText: '',
    });
  };

  return showVideo;
}
