import { Separator } from '@/components/ui/separator';
import React from 'react';
import Icon from '../../components/Icon';

const socialLinkClassName = 'flex items-center justify-center max-sm:size-9 sm:px-2.5';

export default function Footer() {
  return (
    <div className="w-full">
      <Separator className="mb-2 w-4/5 sm:mb-[30px]" />
      <footer className="flex justify-center font-display text-sm sm:text-[18px]">
        <div className="flex flex-col items-center">
          <div>© {new Date().getFullYear()} Quizmaster</div>
          <div className="my-1 flex flex-wrap items-center justify-center gap-y-1 px-3 sm:my-2.5 sm:gap-y-2">
            <span className="hidden sm:inline">Find us on</span>
            <a
              className={socialLinkClassName}
              href="https://www.youtube.com/@Quizmasterapp_in"
              target="_blank"
              rel="noopener noreferrer"
              title="Subscribe us on Youtube">
              <Icon name="youtube" width={30} height={30} className="max-sm:size-5" />
            </a>
            <a
              className={socialLinkClassName}
              href="https://github.com/rajatkantinandi/quizmaster"
              target="_blank"
              rel="noopener noreferrer"
              title="Star our repo on GitHub">
              <Icon name="github" width={28} height={28} className="max-sm:size-[18px]" />
            </a>
            <a
              className={socialLinkClassName}
              href="https://twitter.com/quizmasterappin"
              target="_blank"
              rel="noopener noreferrer"
              title="Follow us on X">
              <Icon name="twitter" width={28} height={28} className="max-sm:size-[18px]" />
            </a>
            <a
              className={socialLinkClassName}
              href="https://www.facebook.com/people/Quizmasterappin/61558566877158/"
              target="_blank"
              rel="noopener noreferrer"
              title="Follow us on Facebook">
              <Icon name="facebook" width={28} height={28} className="max-sm:size-[18px]" />
            </a>
            <a
              className={socialLinkClassName}
              href="https://www.instagram.com/quizmasterapp/"
              target="_blank"
              rel="noopener noreferrer"
              title="Follow us on Instagram">
              <Icon name="instagram" width={28} height={28} className="max-sm:size-[18px]" />
            </a>
            <a
              className="flex items-center px-1 max-sm:h-9 sm:px-2.5"
              href="https://www.producthunt.com/posts/quizmaster-2?utm_source=badge-featured&utm_medium=badge&utm_souce=badge-quizmaster&#0045;2"
              target="_blank"
              title="Upvote us on Product hunt"
              rel="noopener noreferrer">
              <img
                src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=453231&theme=light"
                alt="Quizmaster - Free&#0032;&#0038;&#0032;open&#0032;source&#0032;app&#0032;to&#0032;create&#0032;and&#0032;host&#0032;quizzes | Product Hunt"
                className="h-auto w-[100px] sm:h-[30px] sm:w-[150px]"
                width="250"
                height="54"
              />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
