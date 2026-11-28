import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLocation, useNavigate } from 'react-router';

type Tab = {
  title: string;
  url: string;
};

type Props = {
  tabs: Tab[];
  onChange: (value: string) => void;
};

export default function HeaderTabs({ tabs, onChange }: Props) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <Tabs
      value={pathname}
      onValueChange={(value) => {
        onChange(value);
        navigate(value);
      }}>
      <TabsList className="flex w-full items-end gap-1 border-0 bg-transparent p-0 xl:w-auto">
        {tabs.map((tab) => (
          <TabsTrigger
            value={tab.url}
            key={tab.title}
            className={`h-10 min-w-0 flex-1 border border-transparent px-3 py-0 font-display font-bold text-foreground outline-none hover:bg-[var(--off-white-hover)] focus-visible:bg-[var(--off-white-hover)] data-[state=active]:text-foreground xl:h-[60px] xl:min-w-[140px] xl:px-5 ${
              pathname === tab.url
                ? 'rounded-t-[10px] border-t-2 border-t-[var(--border-gray)] bg-[linear-gradient(to_bottom,var(--primary-card-bg)_20%,var(--off-white)_80%,var(--off-white)_100%)]'
                : 'rounded-t-[10px]'
            }`}>
            {tab.title}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
