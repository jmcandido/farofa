import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Lock,
  RotateCcw,
  X,
} from "lucide-react";
import { score, startingSides } from "../../lib/domain";
import { mapCover } from "../../lib/map-images";
import { Button } from "../ui";
import SideChoices from "./SideChoices";
import { TeamLabel, teamName, type WorkflowProps } from "./shared";
type Stage = "maps" | "sides" | "review";
export default function VetoPanel({
  s,
  m,
  act,
  busy,
  admin,
}: WorkflowProps & { admin: boolean }) {
  const [selection, setSelection] = useState<{
      map: string;
      revision: number;
    } | null>(null),
    [requestedStage, setStage] = useState<Stage | "auto">("auto");
  const n = m.veto.length,
    picks = m.veto.filter((v) => v.kind !== "ban"),
    finished = !!score(m).winner,
    pending = picks.filter(
      (v) =>
        !finished &&
        v.kind === "pick" &&
        !v.side &&
        !m.games.some((g) => g.map === v.map && g.a !== null),
    ),
    stage =
      requestedStage === "auto"
        ? n < 7
          ? "maps"
          : pending.length
            ? "sides"
            : "review"
        : requestedStage,
    next = n % 2 === 0 ? m.first : m.first === m.a ? m.b : m.a,
    selected =
      selection?.revision === s.revision
        ? s.maps.find((map) => map.id === selection.map)
        : undefined,
    canVeto = admin && !m.locked && n < 7 && !finished;
  const tabsRef = useRef<HTMLDivElement>(null);
  const previousStage = useRef(stage);
  useEffect(() => {
    if (previousStage.current !== stage) {
      previousStage.current = stage;
      tabsRef.current
        ?.querySelector<HTMLButtonElement>('[aria-selected="true"]')
        ?.focus({ preventScroll: true });
      tabsRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
    }
  }, [stage]);
  async function confirmMap() {
    if (
      selected &&
      (await act({ type: "veto", match: m.id, map: selected.id }))
    ) {
      setSelection(null);
      setStage("auto");
    }
  }
  return (
    <section className="veto-workflow">
      <div className="workflow-match">
        <TeamLabel s={s} id={m.a} />
        <span>×</span>
        <TeamLabel s={s} id={m.b} />
        <span className={`workflow-status ${m.locked ? "saved" : ""}`}>
          {m.locked ? (
            <>
              <Lock size={13} /> Ordem confirmada
            </>
          ) : n ? (
            "Preparação em andamento"
          ) : (
            "Preparação não iniciada"
          )}
        </span>
      </div>
      <div
        className="workflow-tabs"
        ref={tabsRef}
        role="tablist"
        aria-label="Etapas da preparação"
      >
        {(
          [
            ["maps", "Mapas", n === 7],
            [
              "sides",
              "Lados",
              picks.filter((v) => v.kind === "pick").length === 4 &&
                !pending.length,
            ],
            ["review", "Revisão", m.locked],
          ] as const
        ).map(([id, label, done], i) => (
          <button
            key={id}
            id={`tab-${id}`}
            role="tab"
            aria-label={label}
            aria-controls={`panel-${id}`}
            aria-selected={stage === id}
            disabled={id !== "maps" && (id === "sides" ? !picks.length : n < 7)}
            onClick={() => setStage(id)}
            onKeyDown={(event) => {
              if (
                !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
              )
                return;
              event.preventDefault();
              const enabled: Stage[] = [
                "maps",
                ...(picks.length ? ["sides" as const] : []),
                ...(n === 7 ? ["review" as const] : []),
              ];
              const index = enabled.indexOf(stage);
              setStage(
                event.key === "Home"
                  ? enabled[0]
                  : event.key === "End"
                    ? enabled.at(-1)!
                    : enabled[
                        (index +
                          (event.key === "ArrowRight" ? 1 : -1) +
                          enabled.length) %
                          enabled.length
                      ],
              );
            }}
          >
            <span>{done ? <Check size={15} /> : i + 1}</span>
            <b>{label}</b>
            {id === "sides" && pending.length > 0 && (
              <small>
                {pending.length} pendente{pending.length > 1 ? "s" : ""}
              </small>
            )}
          </button>
        ))}
      </div>
      <div
        id={`panel-${stage}`}
        role="tabpanel"
        aria-labelledby={`tab-${stage}`}
      >
        {stage === "maps" && (
          <>
            <div className="workflow-action-heading">
              {n < 7 ? (
                <>
                  <div>
                    <span className="workflow-eyebrow">
                      AÇÃO {n + 1} DE 6 ·{" "}
                      {n < 2 ? "BANIMENTO" : "ESCOLHA DE MAPA"}
                    </span>
                    <h2>
                      {teamName(s, next)}{" "}
                      {n < 2 ? "bane um mapa" : "escolhe o próximo mapa"}
                    </h2>
                    <p>
                      {admin
                        ? "Selecione uma carta abaixo e confirme a ação."
                        : "Aguardando a organização registrar esta ação."}{" "}
                      {n < 2
                        ? "O mapa será retirado da série."
                        : `Esta escolha será o mapa ${n - 1} da série.`}
                    </p>
                  </div>
                  <TeamLabel s={s} id={next} />
                </>
              ) : (
                <div>
                  <span className="workflow-eyebrow">MAPAS DEFINIDOS</span>
                  <h2>
                    {m.locked
                      ? "Ordem dos mapas confirmada"
                      : "Os cinco mapas da série estão definidos"}
                  </h2>
                  <p>
                    Dois mapas banidos, quatro escolhas e um decider automático.
                  </p>
                </div>
              )}
            </div>
            {admin && !n && (
              <div className="workflow-first">
                <b>Quem começa os vetos?</b>
                <div>
                  {[m.a, m.b].map((id) => (
                    <Button
                      key={id}
                      variant={m.first === id ? "default" : "outline"}
                      aria-pressed={m.first === id}
                      disabled={busy}
                      onClick={() =>
                        act({ type: "first", match: m.id, team: id })
                      }
                    >
                      {teamName(s, id)}
                      {m.first === id && <Check size={14} />}
                    </Button>
                  ))}
                </div>
                <small>
                  Os times alternam os dois banimentos e as quatro escolhas.
                </small>
              </div>
            )}
            <ol
              className="workflow-veto-timeline"
              aria-label="Histórico das ações de mapa"
            >
              {[
                "Banimento",
                "Banimento",
                "Mapa 1",
                "Mapa 2",
                "Mapa 3",
                "Mapa 4",
                "Decider",
              ].map((label, i) => {
                const v = m.veto[i],
                  who =
                    i === 6
                      ? "Automático"
                      : i % 2 === 0
                        ? m.first
                        : m.first === m.a
                          ? m.b
                          : m.a;
                return (
                  <li
                    key={`${label}-${i}`}
                    className={v ? "done" : i === n ? "active" : ""}
                  >
                    <small>{label}</small>
                    <b>
                      {v
                        ? s.maps.find((map) => map.id === v.map)?.name
                        : "Aguardando"}
                    </b>
                    <span>{teamName(s, who)}</span>
                  </li>
                );
              })}
            </ol>
            <div className="map-grid workflow-map-grid">
              {s.maps.map((map) => {
                const v = m.veto.find((v) => v.map === map.id),
                  order = picks.findIndex((v) => v.map === map.id) + 1;
                return (
                  <motion.button
                    layout
                    key={map.id}
                    type="button"
                    aria-label={
                      v
                        ? `${map.name} · ${v.kind === "ban" ? "banido" : v.kind === "decider" ? "decider" : `mapa ${order}`}`
                        : `Selecionar ${map.name} para ${n < 2 ? "banir" : "escolher"}`
                    }
                    aria-pressed={selected?.id === map.id}
                    className={`map-card ${v?.kind || ""} ${selected?.id === map.id ? "selected" : ""}`}
                    disabled={!canVeto || !!v || busy}
                    onClick={() =>
                      setSelection({ map: map.id, revision: s.revision })
                    }
                    style={{
                      backgroundImage: `linear-gradient(0deg,#101113 2%,transparent 85%),url("${mapCover(map.name, map.image)}")`,
                    }}
                  >
                    {v?.kind === "ban" && <X className="ban-x" size={58} />}
                    <span className="map-top">
                      <span
                        className={`badge ${v?.kind === "ban" ? "red" : v ? "orange" : ""}`}
                      >
                        {v
                          ? v.kind === "ban"
                            ? "BANIDO"
                            : v.kind === "decider"
                              ? "DECIDER"
                              : `MAPA ${order}`
                          : selected?.id === map.id
                            ? "SELECIONADO"
                            : "DISPONÍVEL"}
                      </span>
                    </span>
                    <div>
                      <h3>{map.name}</h3>
                      <small>
                        {v
                          ? v.kind === "decider"
                            ? "Último mapa disponível"
                            : `${v.kind === "ban" ? "Banido" : "Escolhido"} por ${teamName(s, v.team)}`
                          : selected?.id === map.id
                            ? "Confirme a ação abaixo"
                            : "Clique para selecionar"}
                      </small>
                    </div>
                  </motion.button>
                );
              })}
            </div>
            {canVeto && (
              <div className="workflow-veto-dock" aria-live="polite">
                <div>
                  <small>
                    {teamName(s, next)} · {n < 2 ? "BANIMENTO" : "ESCOLHA"}
                  </small>
                  <b>
                    {selected ? selected.name : "Selecione um mapa disponível"}
                  </b>
                </div>
                <Button disabled={!selected || busy} onClick={confirmMap}>
                  {busy
                    ? "Salvando…"
                    : selected
                      ? `${n < 2 ? "Banir" : "Escolher"} ${selected.name}`
                      : "Selecione um mapa"}
                  <ArrowRight size={16} />
                </Button>
              </div>
            )}
            {n === 7 && (
              <div className="workflow-next">
                <p>
                  {m.locked
                    ? "A ordem já está confirmada. Consulte os lados ou acompanhe os resultados."
                    : "Próximo passo: conferir os lados iniciais de cada mapa."}
                </p>
                <Button
                  variant={m.locked ? "outline" : "default"}
                  onClick={() => setStage("sides")}
                >
                  Conferir lados <ArrowRight size={16} />
                </Button>
                {m.locked && (
                  <Button asChild>
                    <a href="#confrontos">
                      Ver placar <ArrowRight size={16} />
                    </a>
                  </Button>
                )}
              </div>
            )}
          </>
        )}
        {stage === "sides" && (
          <>
            <SideChoices {...{ s, m, act, busy, admin }} />
            <div className="workflow-next">
              <Button variant="outline" onClick={() => setStage("maps")}>
                Voltar aos mapas
              </Button>
              {n === 7 && (
                <Button onClick={() => setStage("review")}>
                  Revisar preparação <ArrowRight size={16} />
                </Button>
              )}
            </div>
          </>
        )}
        {stage === "review" && (
          <div className="panel workflow-review">
            <div className="workflow-section-heading">
              <div>
                <h2>Ordem oficial da série</h2>
                <p>
                  Confira os mapas e os lados antes de seguir para o placar.
                </p>
              </div>
              <span className="workflow-status">
                MD5 · vence quem ganhar 3 mapas
              </span>
            </div>
            {picks.map((v, i) => {
              const map = s.maps.find((map) => map.id === v.map)!,
                sides = startingSides(m, v.map),
                notPlayed =
                  finished &&
                  !m.games.some((g) => g.map === v.map && g.a !== null);
              return (
                <div className="workflow-review-map" key={v.map}>
                  <span className="workflow-map-number">{i + 1}</span>
                  <img src={mapCover(map.name, map.image)} alt="" />
                  <div>
                    <b>{map.name}</b>
                    <small>
                      {v.kind === "decider"
                        ? "Decider · vencedor do knife escolhe o lado"
                        : `Escolhido por ${teamName(s, v.team)}`}
                    </small>
                    {notPlayed ? (
                      <span className="workflow-pending">
                        Não disputado · a série já foi encerrada
                      </span>
                    ) : sides ? (
                      <span>
                        {teamName(s, m.a)}:{" "}
                        <b>{sides.ct === m.a ? "CT" : "TR"}</b> ·{" "}
                        {teamName(s, m.b)}:{" "}
                        <b>{sides.ct === m.b ? "CT" : "TR"}</b>
                      </span>
                    ) : (
                      <span className="workflow-pending">
                        {v.kind === "decider"
                          ? "Knife e lado pendentes, se este mapa for necessário"
                          : "Lado inicial ainda não definido"}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
            {pending.length > 0 && (
              <div className="workflow-notice">
                <p>
                  Há {pending.length} mapa{pending.length > 1 ? "s" : ""} com
                  lado pendente. Você pode confirmar a ordem agora e definir o
                  lado antes de registrar o resultado de cada mapa.
                </p>
                <Button variant="outline" onClick={() => setStage("sides")}>
                  Definir lados
                </Button>
              </div>
            )}
            <div className="workflow-next">
              {admin && !m.locked ? (
                <>
                  <p>
                    Confirmar fixa os vetos desta série. Os lados de mapas ainda
                    não disputados continuam editáveis.
                  </p>
                  <Button
                    disabled={busy}
                    onClick={async () => {
                      if (await act({ type: "lock", match: m.id }))
                        location.hash = "confrontos";
                    }}
                  >
                    <Check size={16} />
                    {busy ? "Salvando…" : "Confirmar vetos e ir ao placar"}
                  </Button>
                </>
              ) : (
                <Button asChild>
                  <a href="#confrontos">
                    Ir para o placar <ArrowRight size={16} />
                  </a>
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
      {admin && !m.locked && n > 0 && !finished && (
        <details className="workflow-tools">
          <summary>Corrigir preparação dos mapas</summary>
          <p>
            Use somente se um banimento ou escolha tiver sido registrado
            incorretamente.
          </p>
          <div className="toolbar">
            <Button
              variant="outline"
              disabled={busy}
              onClick={async () => {
                if (
                  confirm(
                    "Desfazer a última escolha ou banimento? A escolha de lado desse mapa também será removida.",
                  )
                ) {
                  if (await act({ type: "undo", match: m.id })) {
                    setSelection(null);
                    setStage("maps");
                  }
                }
              }}
            >
              <RotateCcw size={14} /> Desfazer última ação
            </Button>
            <Button
              variant="destructive"
              disabled={busy}
              onClick={async () => {
                if (
                  confirm(
                    "Reiniciar os vetos deste confronto? Banimentos, escolhas e lados serão removidos.",
                  )
                ) {
                  if (await act({ type: "reset-veto", match: m.id })) {
                    setSelection(null);
                    setStage("maps");
                  }
                }
              }}
            >
              Reiniciar todos os vetos
            </Button>
          </div>
        </details>
      )}
      <details className="workflow-history">
        <summary>Ver histórico de mapas e lados</summary>
        {m.veto.length ? (
          m.veto.map((v, i) => (
            <div key={v.map}>
              <b>{String(i + 1).padStart(2, "0")}</b>
              <p>
                {v.kind === "decider"
                  ? "Decider automático"
                  : `${teamName(s, v.team)} ${v.kind === "ban" ? "baniu" : "escolheu"}`}{" "}
                <strong>{s.maps.find((map) => map.id === v.map)?.name}</strong>
                {v.side && (
                  <small>
                    {teamName(s, v.side.team)} escolheu começar de {v.side.side}
                    {v.kind === "decider" ? " após vencer o knife" : ""}.
                  </small>
                )}
              </p>
              <ChevronRight size={14} />
            </div>
          ))
        ) : (
          <p>Nenhuma ação registrada.</p>
        )}
      </details>
    </section>
  );
}
