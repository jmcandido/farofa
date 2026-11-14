import { useState } from "react";
import { Check, Lock, ArrowRight } from "lucide-react";
import { score, startingSides, type Veto } from "../../lib/domain";
import { mapCover } from "../../lib/map-images";
import { Button } from "../ui";
import { TeamLabel, teamName, type WorkflowProps } from "./shared";
export default function SideChoices({
  s,
  m,
  act,
  busy,
  admin,
  onlyMap,
}: { admin: boolean; onlyMap?: string } & WorkflowProps) {
  const picks = m.veto.filter((v) => v.kind !== "ban");
  return (
    <div className="workflow-sides">
      <div className="workflow-section-heading">
        <div>
          <h2>Lados iniciais</h2>
          <p>O adversário de quem escolheu o mapa decide como começa.</p>
        </div>
      </div>
      {picks
        .filter((v) => !onlyMap || v.map === onlyMap)
        .map((v) => (
          <SideCard
            key={`${m.id}-${v.map}`}
            {...{ s, m, act, busy, admin, v }}
            number={picks.indexOf(v) + 1}
          />
        ))}
    </div>
  );
}
function SideCard({
  s,
  m,
  act,
  busy,
  admin,
  v,
  number,
}: WorkflowProps & { admin: boolean; v: Veto; number: number }) {
  const [editing, setEditing] = useState(false),
    [knifeEditing, setKnifeEditing] = useState(false);
  const map = s.maps.find((map) => map.id === v.map)!,
    sides = startingSides(m, v.map),
    played = m.games.some((g) => g.map === v.map && g.a !== null),
    finished = !!score(m).winner,
    notPlayed = finished && !played,
    chooser = v.kind === "decider" ? v.knifeWinner : v.team === m.a ? m.b : m.a,
    canChange = admin && !played && !finished;
  return (
    <article
      className={`workflow-side-card ${sides ? "is-saved" : ""}`}
      aria-label={`Lados de ${map.name}`}
    >
      <div className="workflow-side-map">
        <img src={mapCover(map.name, map.image)} alt="" />
        <div>
          <small>
            {v.kind === "decider" ? "MAPA 5 · DECIDER" : `MAPA ${number}`}
          </small>
          <h3>{map.name}</h3>
          <span>
            {v.kind === "pick"
              ? `Escolhido por ${teamName(s, v.team)}`
              : "O vencedor do knife round escolhe o lado"}
          </span>
        </div>
        {notPlayed ? (
          <span className="workflow-status">Não disputado</span>
        ) : sides ? (
          <span className="workflow-status saved">
            <Check size={14} /> Lados salvos
          </span>
        ) : (
          <span className="workflow-status">
            {played ? "Sem registro anterior" : "A definir"}
          </span>
        )}
      </div>
      {!notPlayed && v.kind === "decider" && (
        <div className="workflow-knife">
          {v.knifeWinner && !knifeEditing ? (
            <div className="workflow-between">
              <p>
                Vencedor do knife: <b>{teamName(s, v.knifeWinner)}</b>
              </p>
              {canChange && (
                <Button variant="ghost" onClick={() => setKnifeEditing(true)}>
                  Corrigir vencedor
                </Button>
              )}
            </div>
          ) : canChange ? (
            <label>
              Quem venceu o knife round?
              <select
                aria-label={`Vencedor do knife round em ${map.name}`}
                value={v.knifeWinner || ""}
                disabled={busy}
                onChange={async (e) => {
                  if (
                    e.target.value &&
                    (await act({
                      type: "knife-winner",
                      match: m.id,
                      map: v.map,
                      team: e.target.value,
                    }))
                  ) {
                    setKnifeEditing(false);
                    setEditing(false);
                  }
                }}
              >
                <option value="">Selecione depois de disputar o knife</option>
                {[m.a, m.b].map((id) => (
                  <option key={id} value={id}>
                    {teamName(s, id)}
                  </option>
                ))}
              </select>
              <small>
                Não precisa definir agora. Só será necessário se o quinto mapa
                for disputado.
                {v.knifeWinner &&
                  " Corrigir o vencedor remove a escolha de lado anterior."}
              </small>
            </label>
          ) : (
            <p>
              Knife round ainda não registrado. Necessário somente se este mapa
              for disputado.
            </p>
          )}
        </div>
      )}
      {sides && (
        <div className="workflow-side-summary">
          {[m.a, m.b].map((id) => (
            <div key={id}>
              <TeamLabel s={s} id={id} />
              <span className={sides.ct === id ? "ct-side" : "tr-side"}>
                Começa de {sides.ct === id ? "CT" : "TR"}
              </span>
            </div>
          ))}
        </div>
      )}
      {canChange && chooser && (!sides || editing) ? (
        <div className="workflow-side-edit">
          <TeamLabel s={s} id={chooser} detail="Escolhe o lado neste mapa" />
          <div className="workflow-side-buttons">
            {(["CT", "TR"] as const).map((side) => (
              <Button
                key={side}
                aria-pressed={v.side?.side === side}
                variant={v.side?.side === side ? "default" : "outline"}
                disabled={busy}
                onClick={async () => {
                  if (
                    await act({
                      type: "choose-side",
                      match: m.id,
                      map: v.map,
                      team: chooser,
                      side,
                    })
                  )
                    setEditing(false);
                }}
              >
                <b>{side}</b>
                <span>
                  {side === "CT" ? "Contraterroristas" : "Terroristas"}
                </span>
                <ArrowRight size={15} />
              </Button>
            ))}
          </div>
          <p className="workflow-hint">
            A escolha vale para <b>{teamName(s, chooser)}</b>.{" "}
            {teamName(s, chooser === m.a ? m.b : m.a)} recebe automaticamente o
            outro lado.
          </p>
          {editing && (
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Cancelar alteração
            </Button>
          )}
        </div>
      ) : sides && canChange ? (
        <Button variant="ghost" onClick={() => setEditing(true)}>
          Alterar lado inicial
        </Button>
      ) : !notPlayed && !sides && v.kind !== "decider" ? (
        <p className="workflow-hint">
          {played
            ? "O lado inicial não foi registrado na versão anterior."
            : `${chooser ? teamName(s, chooser) : "A organização"} ainda não definiu CT ou TR.`}
        </p>
      ) : null}
      {notPlayed && (
        <p className="workflow-hint">
          A série terminou antes deste mapa. Não é necessário definir lados ou
          disputar o knife.
        </p>
      )}
      {played && (
        <p className="workflow-hint">
          <Lock size={12} /> Lados fixados: este mapa já tem resultado.
        </p>
      )}
    </article>
  );
}
