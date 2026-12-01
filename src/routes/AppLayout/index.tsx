import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import Quizzes from '../Quizzes';
import ConfigureQuiz from '../ConfigureQuiz';
import CreateQuiz from '../CreateQuiz';
import ConfigureGame from '../ConfigureGame';
import PlayQuiz from '../PlayQuiz';
import { useLocation, useParams } from 'react-router';
import { useStore } from '../../useStore';
import Icon from '../../components/Icon';
import CheckAuthAndNavigate from '../../components/CheckAuthAndNavigate';
import { isValidUser } from '../../helpers/authHelper';
import { capitalizeFirstLetter } from '../../helpers/textHelpers';
import { Link } from 'react-router-dom';
import HeaderTabs from '../../components/TopTabs/HeaderTabs';
import Catalog from '../Catalog';
import { track } from '../../helpers/track';
import { TrackingEvent } from '../../constants';
import Footer from '../Quizzes/Footer';
import useVideoInModal from '../../helpers/useVideoInModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Moon, Search, Sun } from 'lucide-react';
import { useTheme } from '@/components/providers/theme-provider';
import { cn } from '@/lib/utils';

function AppLayout() {
  const { theme, toggleTheme } = useTheme();
  const { userName, viewType, id } = useParams();
  const { search } = useLocation();
  const { searchQuiz, quizzes, searchQuery, clearSearch } = useStore();
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const searchId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const canSearch = viewType === 'catalog' || (viewType === 'my-quizzes' && quizzes.length > 0);
  const hideTabsOnMobile = viewType === 'play-game' || (viewType === 'configure-quiz' && !!id);
  const showDemoVideo = useVideoInModal({
    videoEmbedUrl: 'https://www.youtube.com/embed/2aGqrP1lpFw?autoplay=1',
    videoTitle: 'How to use the app',
  });

  useEffect(() => {
    if (isMobileSearchOpen) {
      searchInputRef.current?.focus();
    }
  }, [isMobileSearchOpen]);

  useLayoutEffect(() => {
    const header = headerRef.current;
    const layout = header?.parentElement;
    if (viewType !== 'play-game' || !header || !layout) return;

    const updateHeaderHeight = () => layout.style.setProperty('--app-header-height', `${header.offsetHeight}px`);
    updateHeaderHeight();
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(header);
    return () => {
      observer.disconnect();
      layout.style.removeProperty('--app-header-height');
    };
  }, [viewType]);

  function getTabsView() {
    switch (viewType) {
      case 'my-quizzes':
        return <Quizzes userName={userName} />;
      case 'configure-quiz': {
        if (id) {
          return <ConfigureQuiz key={id === 'preview' ? search : undefined} quizId={id} userName={userName} />;
        } else {
          return <CreateQuiz userName={userName} />;
        }
      }
      case 'configure-game':
        return <ConfigureGame quizId={id} userName={userName} />;
      case 'play-game':
        return <PlayQuiz gameId={id} userName={userName} />;
      case 'catalog':
        return <Catalog userName={userName} />;
      default:
        return <CheckAuthAndNavigate />;
    }
  }

  return isValidUser ? (
    <>
      <title>{`${capitalizeFirstLetter(viewType).replace('-', ' ')} - Quizmaster`}</title>
      <div className="flex min-h-dvh flex-col">
        <header ref={headerRef} className="sticky top-0 z-50 w-full border-b bg-background">
          <div
            className={cn(
              'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 px-3 pt-2 xl:min-h-[70px] xl:grid-cols-[auto_auto_minmax(0,1fr)_auto] xl:gap-x-4 xl:px-6 xl:pt-0',
              hideTabsOnMobile && 'max-lg:pb-2',
            )}
          >
            <Link
              to={`/my-quizzes/${userName}`}
              aria-label="Quizmaster, My quizzes"
              className="min-w-0 justify-self-start"
            >
              <Icon name="logo" aria-hidden="true" className="block h-auto max-w-full" width={150} height={50} />
            </Link>
            <div className="flex items-center justify-end gap-1 xl:col-start-4 xl:row-start-1 xl:gap-3">
              {canSearch && (
                <Button
                  ref={searchButtonRef}
                  variant="ghost"
                  size="icon"
                  className="xl:hidden"
                  aria-label={isMobileSearchOpen ? 'Hide quiz search' : 'Show quiz search'}
                  aria-expanded={isMobileSearchOpen}
                  aria-controls={searchId}
                  onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                >
                  <Search className="size-5" aria-hidden="true" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
                title={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
              >
                {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
              </Button>
              {(quizzes.length > 0 || viewType !== 'my-quizzes') && (
                <Button className="size-10 p-0 xl:w-auto xl:gap-2 xl:px-4" onClick={showDemoVideo} title="Watch demo">
                  <Icon color="currentColor" name="playCircle" aria-hidden="true" width={20} />
                  <span className="sr-only xl:not-sr-only">Watch demo</span>
                </Button>
              )}
              <Button
                onClick={() => window.open('https://forms.gle/9bTd9ph1JVXKYw3XA', '_blank')}
                variant="outline"
                className="size-10 p-0 xl:w-auto xl:gap-2 xl:px-4"
                title="Share feedback"
              >
                <Icon color="currentColor" name="feedback" aria-hidden="true" width={20} />
                <span className="sr-only xl:not-sr-only">Share feedback</span>
              </Button>
            </div>
            {canSearch && (
              <Input
                id={searchId}
                ref={searchInputRef}
                type="search"
                aria-label="Search by quiz name"
                placeholder="Search by quiz name"
                className={cn(
                  'col-span-2 mt-2 rounded-full xl:col-span-1 xl:col-start-3 xl:row-start-1 xl:mt-0 xl:block',
                  !isMobileSearchOpen && 'hidden',
                )}
                value={searchQuery}
                onChange={(ev) => searchQuiz(ev.target.value)}
                onKeyDown={(ev) => {
                  if (ev.key === 'Escape' && isMobileSearchOpen) {
                    ev.preventDefault();
                    setIsMobileSearchOpen(false);
                    searchButtonRef.current?.focus();
                  }
                }}
                onBlur={() => {
                  if (searchQuery.trim() && searchQuery.trim().length > 3) {
                    track(TrackingEvent.SEARCH, {
                      searchQuery,
                      isInCatalog: viewType === 'catalog',
                    });
                  }
                }}
              />
            )}
            <div
              className={cn(
                'col-span-2 mt-2 xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:mt-0 xl:self-end',
                hideTabsOnMobile && 'max-lg:hidden',
              )}
            >
              <HeaderTabs
                tabs={[
                  { title: 'My quizzes', url: `/my-quizzes/${userName}` },
                  { title: 'Catalog', url: `/catalog/${userName}` },
                ]}
                onChange={() => {
                  clearSearch();
                  setIsMobileSearchOpen(false);
                }}
              />
            </div>
          </div>
        </header>
        <main
          className={cn(
            'w-full flex-1 bg-[var(--off-white)] px-3 pt-4 sm:px-6',
            viewType === 'my-quizzes' && 'max-lg:flex max-lg:flex-col',
          )}
        >
          {getTabsView()}
        </main>
      </div>
      <Footer />
    </>
  ) : (
    <CheckAuthAndNavigate />
  );
}

export default AppLayout;
