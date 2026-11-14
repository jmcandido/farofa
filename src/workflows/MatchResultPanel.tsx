import { useState, useEffect, useRef, type CSSProperties } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  Lock,
  TriangleAlert,
} from "lucide-react";
import { score, startingSides, validRounds, type Game } from "../../lib/domain";
import { mapCover } from "../../lib/map-images";
import { Button } from "../ui";
import { MapPlayerStatistics } from "./PlayerMapStatistics";
import SideChoices from "./SideChoices";
import { TeamMark, teamName, editAllowed, type WorkflowProps } from "./shared";
export default function MatchResultPanel({ s, m, act, busy }: WorkflowProps) {
  const [statsMap, setStatsMap] = useState<string | null>(
    () => m.games.find((g) => g.a !== null && !g.approved)?.map || null,
  );
  const [editingMap, setEditing] = useState<string | null>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const statsGame = m.games.find((g) => g.map === statsMap && g.a !== null);
  const next = m.games.find((g) => g.a === null);
  const editing = m.games.find((g) => g.map === editingMap && g.a !== null);
  const tally = score(m);
  const played = m.games.filter((g) => g.a !== null);
  const approved = played.filter((g) => g.approved).length;
  const canEdit = editAllowed(s, m);
  const active = editing || statsGame || (!tally.winner ? next : undefined);
  useEffect(() => {
    if (statsMap) {
      statsRef.current?.focus({ preventScroll: true });
      statsRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
    }
  }, [statsMap]);
  return (
    <section className="match-results-workflow simple-match">
      <header className="simple-series">
        <span>{teamName(s, m.a)}</span>
        <strong>
          {tally.a} <small>×</small> {tally.b}
        </strong>
        <span>{teamName(s, m.b)}</span>
        <small>
          {m.approved
            ? "Série homologada"
            : tally.winner
              ? "Série encerrada"
              : "MD5 · mapas vencidos"}
        </small>
      </header>
      {!m.locked ? (
        <div className="panel workflow-result-empty">
          <Lock size={24} />
          <h2>Prepare os mapas</h2>
          <Button asChild>
            <a href="#vetos">
              Abrir vetos <ArrowRight size={16} />
            </a>
          </Button>
        </div>
      ) : (
        <>
          {active && (
            <nav className="simple-steps" aria-label="Etapas do mapa">
              <b>
                Mapa {m.games.indexOf(active) + 1} ·{" "}
                {s.maps.find((x) => x.id === active.map)?.name}
              </b>
              <span
                aria-current={!statsGame || editing ? "step" : undefined}
                className={!statsGame || editing ? "active" : "done"}
              >
                1. Placar
              </span>
              <span
                aria-current={statsGame && !editing ? "step" : undefined}
                className={statsGame && !editing ? "active" : ""}
              >
                2. Jogadores
              </span>
            </nav>
          )}
          {editing && !m.approved && canEdit ? (
            <ResultEntry
              key={`edit-${m.id}-${editing.map}`}
              {...{ s, m, act, busy }}
              game={editing}
              correction
              onCancel={() => setEditing(null)}
              onSaved={() => {
                setEditing(null);
                setStatsMap(editing.map);
              }}
            />
          ) : statsGame ? (
            <div
              className="workflow-inline-kda"
              ref={statsRef}
              tabIndex={-1}
              role="region"
              aria-label={`K/D/A de ${s.maps.find((x) => x.id === statsGame.map)?.name}`}
            >
              <MapPlayerStatistics
                key={`${m.id}-${statsGame.map}`}
                {...{ s, m, act, busy }}
                game={statsGame}
                admin
                compact
                onComplete={() => setStatsMap(null)}
                onLater={() => setStatsMap(null)}
                continueLabel={
                  !tally.winner && next
                    ? `Próximo mapa: ${s.maps.find((x) => x.id === next.map)?.name}`
                    : "Resumo da série"
                }
              />
            </div>
          ) : !tally.winner && next ? (
            !startingSides(m, next.map) ? (
              <div className="panel">
                <SideChoices
                  {...{ s, m, act, busy }}
                  admin
                  onlyMap={next.map}
                />
              </div>
            ) : (
              <ResultEntry
                key={`new-${m.id}-${next.map}`}
                {...{ s, m, act, busy }}
                game={next}
                onSaved={() => setStatsMap(next.map)}
              />
            )
          ) : (
            <div className="panel simple-finish">
              <h2>{teamName(s, tally.winner!)} venceu a série</h2>
              {m.approved ? (
                <>
                  <p>Resultado homologado e incluído no MVP.</p>
                  {canEdit && (
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() => {
                        if (
                          confirm(
                            "Reabrir esta série? Seus mapas e estatísticas precisarão ser homologados novamente.",
                          )
                        )
                          act({ type: "reopen", match: m.id });
                      }}
                    >
                      Reabrir para corrigir
                    </Button>
                  )}
                </>
              ) : approved !== played.length ? (
                <>
                  <p>
                    {played.length - approved} mapa(s) com estatísticas
                    pendentes.
                  </p>
                  <Button
                    disabled={busy}
                    onClick={() =>
                      setStatsMap(played.find((g) => !g.approved)?.map || null)
                    }
                  >
                    Concluir jogadores do mapa pendente
                  </Button>
                </>
              ) : (
                <>
                  <p>
                    Mapas conferidos. Confirme a série para atualizar o MVP.
                  </p>
                  <Button
                    disabled={busy}
                    onClick={() => act({ type: "approve-series", match: m.id })}
                  >
                    <CheckCircle2 size={16} /> Homologar série e atualizar MVP
                  </Button>
                </>
              )}
            </div>
          )}
          <details className="panel simple-history">
            <summary>
              Mapas da série <span>{played.length} de 5 com resultado</span>
            </summary>
            {m.games.map((g, i) => (
              <div className="simple-history-row" key={g.map}>
                <div>
                  <b>
                    {i + 1}. {s.maps.find((x) => x.id === g.map)?.name}
                  </b>
                  <small>
                    {g.a === null
                      ? tally.winner
                        ? "Não disputado"
                        : "Aguardando"
                      : g.approved
                        ? "Conferido"
                        : "Jogadores pendentes"}
                  </small>
                </div>
                <span>
                  {g.a === null
                    ? "—"
                    : `${teamName(s, m.a)} ${g.a} × ${g.b} ${teamName(s, m.b)}`}
                </span>
                {g.a !== null && (
                  <div>
                    <Button
                      variant="outline"
                      disabled={busy}
                      aria-label={`K/D/A dos jogadores em ${s.maps.find((x) => x.id === g.map)?.name}`}
                      onClick={() => {
                        setEditing(null);
                        setStatsMap(g.map);
                      }}
                    >
                      Jogadores
                    </Button>
                    {!m.approved && canEdit && (
                      <Button
                        variant="ghost"
                        disabled={busy}
                        aria-label={`Corrigir placar de ${s.maps.find((x) => x.id === g.map)?.name}`}
                        onClick={() => setEditing(g.map)}
                      >
                        Corrigir placar
                      </Button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </details>
        </>
      )}
    </section>
  );
}
function ResultEntry({
  s,
  m,
  act,
  busy,
  game,
  correction = false,
  onCancel,
  onSaved,
}: WorkflowProps & {
  game: Game;
  correction?: boolean;
  onCancel?: () => void;
  onSaved?: () => void;
}) {
  const [a, setA] = useState(game.a === null ? "" : String(game.a)),
    [b, setB] = useState(game.b === null ? "" : String(game.b)),
    [review, setReview] = useState<{
      a: number;
      b: number;
      revision: number;
    } | null>(null);
  const map = s.maps.find((map) => map.id === game.map)!,
    index = m.games.indexOf(game),
    sides = startingSides(m, game.map),
    na = Number(a),
    nb = Number(b),
    filled = a !== "" && b !== "",
    valid =
      filled &&
      Number.isInteger(na) &&
      Number.isInteger(nb) &&
      na >= 0 &&
      nb >= 0 &&
      na <= 999 &&
      nb <= 999 &&
      validRounds(na, nb),
    winner = valid ? (na > nb ? m.a : m.b) : null,
    seriesWins = score(m),
    endsSeries =
      !correction &&
      winner &&
      (winner === m.a ? seriesWins.a : seriesWins.b) === 2,
    discarded = m.games.slice(index + 1).filter((g) => g.a !== null);
  const entryRef = useRef<HTMLDivElement>(null);
  const reviewRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (review) {
      reviewRef.current?.focus({ preventScroll: true });
      entryRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
    }
  }, [review]);
  async function confirmResult() {
    if (!review || review.revision !== s.revision) return;
    if (
      await act({
        type: correction ? "correct-rounds" : "rounds",
        match: m.id,
        map: game.map,
        a: review.a,
        b: review.b,
      })
    ) {
      setReview(null);
      onSaved?.();
    }
  }
  return (
    <div className="panel workflow-result-entry" ref={entryRef}>
      <div
        className="workflow-result-banner"
        style={{
          backgroundImage: `linear-gradient(90deg,#16171af0,#16171a66),url("${mapCover(map.name, map.image)}")`,
        }}
      >
        <div>
          <span className="workflow-eyebrow">
            {correction
              ? "CORRIGIR RESULTADO"
              : `MAPA ${index + 1} · RESULTADO FINAL`}
          </span>
          <h2>{map.name}</h2>
          <p>
            {index === 4
              ? "Decider"
              : `Escolhido por ${teamName(s, m.veto.find((v) => v.map === game.map)?.team || m.a)}`}
          </p>
        </div>
        {correction && (
          <Button variant="outline" onClick={onCancel}>
            Cancelar correção
          </Button>
        )}
      </div>
      {review ? (
        <div
          className="workflow-score-review"
          ref={reviewRef}
          tabIndex={-1}
          role="region"
          aria-label="Revisão do resultado"
        >
          <span className="workflow-eyebrow">CONFIRA ANTES DE SALVAR</span>
          <h3>
            {map.name} · {teamName(s, winner!)} venceu
          </h3>
          <div className="workflow-final-score">
            {[m.a, m.b].map((id, i) => (
              <div key={id}>
                <TeamMark s={s} id={id} />
                <b>{teamName(s, id)}</b>
                <strong>{i === 0 ? review.a : review.b}</strong>
              </div>
            ))}
          </div>
          {correction ? (
            <div className="workflow-danger-notice">
              <TriangleAlert size={18} />
              <p>
                Esta correção apaga as estatísticas de {map.name}
                {discarded.length
                  ? ` e remove os resultados e estatísticas de ${discarded.map((g) => s.maps.find((map) => map.id === g.map)?.name).join(", ")}`
                  : ""}
                . Os dados precisarão ser registrados novamente. Exporte um
                backup se quiser guardar a versão atual.
              </p>
            </div>
          ) : (
            <p>
              {endsSeries
                ? `${teamName(s, winner!)} conquistará o terceiro mapa e vencerá a série. Os mapas restantes não serão disputados.`
                : index < 4
                  ? `Depois de salvar, preencha os jogadores deste mapa. Em seguida: ${s.maps.find((map) => map.id === m.games[index + 1]?.map)?.name}.`
                  : "Este é o último mapa da série."}
            </p>
          )}
          {review.revision !== s.revision && (
            <p className="error-text" role="alert">
              Este confronto foi alterado em outra tela. Volte e confira
              novamente antes de salvar.
            </p>
          )}
          <div className="workflow-next">
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => setReview(null)}
            >
              <ChevronLeft size={15} /> Voltar e ajustar
            </Button>
            <Button
              variant={correction ? "destructive" : "default"}
              disabled={busy || review.revision !== s.revision}
              onClick={confirmResult}
            >
              <Check size={16} />
              {busy
                ? "Salvando…"
                : correction
                  ? `Confirmar correção em ${map.name}`
                  : `Confirmar ${review.a} × ${review.b} em ${map.name}`}
            </Button>
          </div>
        </div>
      ) : (
        <form
          className="workflow-score-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) setReview({ a: na, b: nb, revision: s.revision });
          }}
        >
          <p className="workflow-hint">
            Total de rounds vencidos no mapa inteiro, incluindo prorrogações. A
            ordem dos times não muda quando trocam de CT para TR.
          </p>
          <div className="workflow-score-inputs">
            {[m.a, m.b].map((id, i) => {
              const t = s.teams.find((t) => t.id === id)!;
              return (
                <div
                  className="workflow-score-team"
                  key={id}
                  style={{ "--team": t.color } as CSSProperties}
                >
                  <TeamMark s={s} id={id} />
                  <h3>{t.name}</h3>
                  {sides ? (
                    <span className={sides.ct === id ? "ct-side" : "tr-side"}>
                      Lado inicial: {sides.ct === id ? "CT" : "TR"}
                    </span>
                  ) : (
                    <span className="workflow-status">
                      Lado inicial não registrado
                    </span>
                  )}
                  <label htmlFor={`rounds-${m.id}-${game.map}-${id}`}>
                    Rounds de {t.name}
                  </label>
                  <input
                    id={`rounds-${m.id}-${game.map}-${id}`}
                    name={i === 0 ? "a" : "b"}
                    aria-label={`Rounds de ${t.name} em ${map.name}`}
                    type="number"
                    inputMode="numeric"
                    min="0"
                    max="999"
                    step="1"
                    placeholder="0"
                    value={i === 0 ? a : b}
                    onChange={(e) => {
                      if (i === 0) setA(e.target.value);
                      else setB(e.target.value);
                    }}
                    required
                    disabled={busy}
                  />
                </div>
              );
            })}
          </div>
          <div
            className={`workflow-outcome ${valid ? "valid" : ""}`}
            aria-live="polite"
          >
            {valid ? (
              <>
                <CheckCircle2 size={17} />
                <span>
                  <b>{teamName(s, winner!)}</b> vence {map.name} por{" "}
                  <b>
                    {Math.max(na, nb)} × {Math.min(na, nb)}
                  </b>
                  .
                </span>
              </>
            ) : filled ? (
              <>
                <TriangleAlert size={17} />
                <span>
                  Confira o placar. Sem prorrogação: 13–0 a 13–11. Com
                  prorrogação: 16–12 a 16–14, 19–15 a 19–17 e assim por diante.
                </span>
              </>
            ) : (
              <span>
                Preencha os rounds dos dois times para revisar o resultado.
              </span>
            )}
          </div>
          <div className="workflow-next">
            <p>
              {correction
                ? "Você verá os dados afetados antes de confirmar a correção."
                : "Nada será salvo antes de você confirmar o placar na próxima etapa."}
            </p>
            <Button disabled={!valid || busy}>
              Revisar resultado <ArrowRight size={16} />
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
