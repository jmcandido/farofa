import { Shield } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { Command, Match, State } from "../../lib/domain";
export type WorkflowProps = {
  s: State;
  m: Match;
  act: (command: Command) => Promise<boolean>;
  busy: boolean;
};
export function teamName(s: State, id: string) {
  return s.teams.find((t) => t.id === id)?.name || id;
}
export function TeamMark({
  s,
  id,
  small = false,
}: {
  s: State;
  id: string;
  small?: boolean;
}) {
  const team = s.teams.find((t) => t.id === id);
  return (
    <span
      className={`crest crest-${id} ${small ? "small" : ""}`}
      style={{ "--team": team?.color } as CSSProperties}
    >
      {team?.logo ? (
        <img src={team.logo} alt="" />
      ) : (
        <>
          <Shield />
          <b>{id}</b>
        </>
      )}
    </span>
  );
}
export function TeamLabel({
  s,
  id,
  detail,
}: {
  s: State;
  id: string;
  detail?: ReactNode;
}) {
  const team = s.teams.find((t) => t.id === id);
  return (
    <div
      className="workflow-team"
      style={{ "--team": team?.color } as CSSProperties}
    >
      <TeamMark s={s} id={id} small />
      <span>
        <b>{teamName(s, id)}</b>
        {detail && <small>{detail}</small>}
      </span>
    </div>
  );
}
export function editAllowed(s: State, m: Match) {
  return !s.matches
    .slice(s.matches.indexOf(m) + 1)
    .some(
      (next) =>
        next.phase !== "qualifier" || next.games.some((g) => g.a !== null),
    );
}
