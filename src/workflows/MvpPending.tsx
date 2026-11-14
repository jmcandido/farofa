import { type State, mvpProgress } from "../../lib/domain";
import { Button } from "../ui";
import { teamName } from "./shared";
export default function MvpPending({
  s,
  onMatch,
}: {
  s: State;
  onMatch: (id: string) => void;
}) {
  const pending = s.matches
    .map((m) => ({ m, progress: mvpProgress(s, m) }))
    .filter(({ m, progress }) => !m.approved && progress.saved > 0);
  if (!pending.length) return null;
  return (
    <section className="panel mvp-pending">
      <h2>Há K/D/A salvo que ainda não entrou no MVP</h2>
      <p>
        Salvar guarda os dados. Para pontuar neste ranking, homologue os mapas
        e, ao encerrar o confronto, homologue a série.
      </p>
      {pending.map(({ m, progress: p }) => (
        <article key={m.id}>
          <div>
            <b>
              {teamName(s, m.a)} × {teamName(s, m.b)}
            </b>
            <p>
              {p.saved} registros individuais salvos · {p.approvedMaps}/
              {p.played} mapas homologados
            </p>
            <small>
              {p.missing > 0
                ? `Faltam ${p.missing} lançamentos nos mapas com placar. `
                : ""}
              {p.zeroPending > 0
                ? "Há jogadores sem mortes e a regra está pendente. "
                : ""}
              {!p.finished
                ? "A série ainda não terminou."
                : p.approvedMaps < p.played
                  ? "Homologue os mapas para liberar a série."
                  : "Tudo pronto: falta homologar a série."}
            </small>
          </div>
          <Button variant="outline" asChild>
            <a href="#estatisticas" onClick={() => onMatch(m.id)}>
              Conferir pendências de K/D/A →
            </a>
          </Button>
        </article>
      ))}
    </section>
  );
}
