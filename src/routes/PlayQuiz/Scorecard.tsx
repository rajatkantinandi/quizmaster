import React from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { cn } from '@/lib/utils';
import TeamAvatar from '../../components/TeamAvatar';
import { Team } from '../../types';

export default function Scorecard({ teams, currentTeamId, winnerIdsCsv }) {
  const hasPlayerLists = teams.some((team: Team) => team.players);

  return (
    <div className="min-w-0">
      <div className={cn('flex items-center justify-between lg:px-2', hasPlayerLists && 'max-lg:pr-6')}>
        <h4 className="text-lg font-semibold">Team</h4>
        <h4 className="text-lg font-semibold">Score</h4>
      </div>
      {hasPlayerLists ? (
        <Accordion type="multiple" className="my-5">
          {teams.map((team) => (
            <AccordionItem key={team.teamId} value={`${team.teamId}`} className="bg-background max-lg:-mx-2">
              <AccordionTrigger
                className={cn('flex items-center px-2 max-lg:min-w-0 max-lg:gap-2 max-lg:rounded-lg lg:px-3', {
                  'flex-nowrap bg-info text-on-solid': team.teamId === currentTeamId,
                })}
              >
                <TeamAvatar team={team} />
                <div className="flex w-full items-center justify-between max-lg:min-w-0 max-lg:flex-1 max-lg:gap-2 lg:px-2">
                  <p className="truncate">{team.name}</p>
                  <div className="max-lg:whitespace-nowrap">
                    {(team.score || 0).toFixed(2)}
                    {team.teamId && winnerIdsCsv.includes(`${team.teamId}`) && <span title="winner"> 👑</span>}
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <ol className="list-decimal pl-6">
                  {team.players.split(',').map((player) => (
                    <li key={player} className="truncate pt-2">
                      {player}
                    </li>
                  ))}
                </ol>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      ) : (
        teams.map((t: Team) => (
          <div
            key={t.teamId}
            className={cn('my-2.5 flex items-center justify-between rounded-lg bg-background py-2 max-lg:-mx-2 max-lg:gap-2 max-lg:px-2 lg:mx-5 lg:px-3', {
              'flex-nowrap bg-info text-on-solid': t.teamId === currentTeamId,
            })}
          >
            <div className="flex items-center gap-2 max-lg:min-w-0">
              <TeamAvatar team={t} />
              <p className="truncate text-lg">{t.name}</p>
            </div>
            <div className="max-lg:whitespace-nowrap">
              {t.score.toFixed(2)}
              {t.teamId && winnerIdsCsv.includes(`${t.teamId}`) && <span title="winner"> 👑</span>}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
