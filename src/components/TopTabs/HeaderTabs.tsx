import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

type Props = {
  tabs: { title: string; url: string }[];
  onChange: () => void;
};

export default function HeaderTabs({ tabs, onChange }: Props) {
  return (
    <nav aria-label="Quiz navigation" className="flex w-full gap-1 xl:w-auto">
      {tabs.map(({ title, url }) => (
        <NavLink
          to={url}
          key={url}
          end
          onClick={onChange}
          className={({ isActive }) =>
            cn(
              'flex h-10 min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-t-[10px] border border-transparent px-3 font-display text-sm font-bold text-foreground hover:bg-[var(--off-white-hover)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring xl:h-[60px] xl:min-w-[140px] xl:px-5',
              isActive &&
                'border-t-2 border-t-[var(--border-gray)] bg-[linear-gradient(to_bottom,var(--primary-card-bg)_20%,var(--off-white)_80%,var(--off-white)_100%)]',
            )
          }
        >
          {title}
        </NavLink>
      ))}
    </nav>
  );
}
