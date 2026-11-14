import { useState } from "react";
import { CheckCircle2, PencilLine } from "lucide-react";
import {
  mvpProgress,
  mapKda,
  type Match,
  type Game,
  type Player,
  type Stat,
} from "../../lib/domain";
import { Button } from "../ui";
import { TeamLabel, teamName, type WorkflowProps } from "./shared";

type Props = Omit<WorkflowProps, "m"> & {
  m?: Match;
  admin: boolean;
  onEnable: () => void;
  onMatch: (id: string) => void;
};
const format = (n: number) =>
  n.toLocaleString("pt-BR", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
export default function PlayerMapStatistics(props: Props) {
  const { s, m, admin, onEnable, onMatch } = props;
  return (
    <>
      <div className="panel kda-entry-intro">
        <div>
          <h2>
            {admin ? "Lançar K/D/A dos jogadores" : "Consultar ou lançar K/D/A"}
          </h2>
          <p>
            1. Selecione o confronto e o mapa · 2. Salve cada jogador · 3.
            Homologue os mapas · 4. Encerre e homologue a série para atualizar o
            MVP.
          </p>
        </div>
        {!admin && (
          <Button onClick={onEnable}>
            <PencilLine size={16} /> Ativar lançamento de K/D/A
          </Button>
        )}
      </div>
      {m ? (
        <>
          <label className="kda-selector">
            Confronto
            <select
              aria-label="Confronto das estatísticas"
              value={m.id}
              onChange={(e) => onMatch(e.target.value)}
            >
              {s.matches.map((match, i) => (
                <option key={match.id} value={match.id}>
                  Jogo {i + 1} · {teamName(s, match.a)} × {teamName(s, match.b)}
                  {match.phase === "final" ? " · Final" : ""}
                </option>
              ))}
            </select>
          </label>
          <MapEditor key={m.id} {...props} m={m} />
        </>
      ) : (
        <div className="panel">
          <h2>Nenhum confronto montado</h2>
          <p>
            Monte os jogos e registre um placar de mapa para lançar os dados
            individuais.
          </p>
          <a className="orange" href="#jogos">
            Ir para Montar jogos →
          </a>
        </div>
      )}
    </>
  );
}
function MapEditor({ s, m, act, busy, admin }: Props & { m: Match }) {
  const played = m.games.filter((g) => g.a !== null);
  const [selected, setSelected] = useState(
    played.find((g) => !g.approved)?.map || played[0]?.map || "",
  );
  const game = played.find((g) => g.map === selected) || played[0];
  if (!game)
    return (
      <div className="panel">
        <h2>Aguardando placar de mapa</h2>
        <p>Este confronto ainda não tem mapa com resultado salvo.</p>
        <a href="#confrontos" className="orange">
          Registrar resultado do confronto →
        </a>
      </div>
    );
  const progress = mvpProgress(s, m);
  return (
    <>
      <section
        className="panel kda-mvp-status"
        aria-label="Situação no ranking MVP"
      >
        <h2>
          {m.approved
            ? "Esta série já pontua no MVP"
            : "O K/D/A desta série ainda não pontua no MVP"}
        </h2>
        <p>
          {progress.saved} registros salvos · {progress.approvedMaps}/
          {progress.played} mapas homologados ·{" "}
          {m.approved
            ? "Série homologada"
            : progress.finished
              ? "Série encerrada, falta homologar"
              : "Série em andamento"}
        </p>
        {!m.approved && (
          <p>
            {progress.missing > 0
              ? `Faltam ${progress.missing} lançamentos nos mapas com placar. `
              : ""}
            {progress.approvedMaps < progress.played
              ? "Salve os 10 jogadores e homologue cada mapa abaixo. "
              : ""}
            {!progress.finished
              ? "Registre os próximos resultados em Confrontos para encerrar a série."
              : "Quando todos os mapas estiverem homologados, confirme a série aqui."}
          </p>
        )}
        {progress.canApprove && (
          <Button
            disabled={!admin || busy}
            onClick={() => act({ type: "approve-series", match: m.id })}
          >
            <CheckCircle2 size={16} /> Homologar série e atualizar MVP
          </Button>
        )}
        {!m.approved && !progress.finished && (
          <a className="orange" href="#confrontos">
            Continuar resultados do confronto →
          </a>
        )}
      </section>
      <label className="kda-selector">
        Mapa com resultado salvo
        <select
          aria-label="Mapa das estatísticas"
          value={game.map}
          onChange={(e) => setSelected(e.target.value)}
        >
          {played.map((g) => (
            <option key={g.map} value={g.map}>
              {s.maps.find((x) => x.id === g.map)?.name} · {teamName(s, m.a)}{" "}
              {g.a} × {g.b} {teamName(s, m.b)}
            </option>
          ))}
        </select>
      </label>
      <MapPlayerStatistics {...{ s, m, act, busy, admin, game }} />
    </>
  );
}
export function MapPlayerStatistics({
  s,
  m,
  game,
  act,
  busy,
  admin,
  compact = false,
  onComplete,
  onLater,
  continueLabel = "Continuar",
}: WorkflowProps & {
  game: Game;
  admin: boolean;
  compact?: boolean;
  onComplete?: () => void;
  onLater?: () => void;
  continueLabel?: string;
}) {
  const players = s.players.filter((p) => p.team === m.a || p.team === m.b);
  const saved = players.map((p) =>
    s.stats.find(
      (x) => x.player === p.id && x.match === m.id && x.map === game.map,
    ),
  );
  const complete =
    saved.length === 10 &&
    saved.every((x) => x && (x.d > 0 || s.rules.zero !== null));
  const mapName = s.maps.find((x) => x.id === game.map)?.name;
  return (
    <div className={compact ? "compact-kda" : undefined}>
      {compact ? (
        <div className="compact-kda-heading">
          <h2>K/D/A dos jogadores</h2>
          <span>
            {saved.filter(Boolean).length}/10 salvos · {teamName(s, m.a)}{" "}
            {game.a} × {game.b} {teamName(s, m.b)}
          </span>
        </div>
      ) : (
        <div className="panel kda-map-summary">
          <div>
            <h2>
              {mapName} · {teamName(s, m.a)} {game.a} × {game.b}{" "}
              {teamName(s, m.b)}
            </h2>
            <p>
              <b>{saved.filter(Boolean).length}/10 jogadores lançados</b> ·{" "}
              {game.approved
                ? "Estatísticas homologadas"
                : "Estatísticas aguardando homologação"}
            </p>
          </div>
          <span className="badge orange">KDA = (K + A) / D</span>
        </div>
      )}
      {!admin && (
        <p className="help">
          Modo consulta. Use “Ativar lançamento de K/D/A” acima para editar.
        </p>
      )}
      {m.approved && (
        <p className="help">
          Série homologada: os dados estão em consulta. Para corrigir, reabra a
          série em{" "}
          <a className="orange" href="#confrontos">
            Confrontos
          </a>
          .
        </p>
      )}
      {!compact && admin && !m.approved && (
        <p className="help">
          Salve cada jogador antes de trocar de mapa. Alterar um valor salvo
          revoga a homologação do mapa.
        </p>
      )}
      <div className={compact ? "compact-kda-teams" : undefined}>
        {[m.a, m.b].map((id) => (
          <section className="panel kda-team" key={id}>
            <TeamLabel
              s={s}
              id={id}
              detail={
                compact
                  ? undefined
                  : `${players.filter((p) => p.team === id && saved.some((x) => x?.player === p.id)).length}/5 jogadores lançados`
              }
            />
            {compact && (
              <div className="compact-kda-columns" aria-hidden="true">
                <span>JOGADOR</span>
                <span>KILLS</span>
                <span>DEATHS</span>
                <span>ASSISTS</span>
                <span>KDA</span>
                <span />
              </div>
            )}
            {players
              .filter((p) => p.team === id)
              .map((p) => {
                const x = saved.find((x) => x?.player === p.id);
                return (
                  <PlayerRow
                    key={`${m.id}-${game.map}-${p.id}-${x?.k}-${x?.d}-${x?.a}`}
                    player={p}
                    saved={x}
                    zero={s.rules.zero}
                    final={m.phase === "final"}
                    disabled={!admin || m.approved || busy}
                    onSave={(values) =>
                      act({
                        type: "stat",
                        match: m.id,
                        map: game.map,
                        player: p.id,
                        ...values,
                      })
                    }
                  />
                );
              })}
          </section>
        ))}
      </div>
      <div className="panel kda-approval">
        {compact ? (
          <>
            <div className="compact-kda-actions">
              <span>
                {game.approved
                  ? "Mapa conferido"
                  : complete
                    ? "10 jogadores salvos. Pronto para conferir."
                    : `Salve os ${10 - saved.filter(Boolean).length} jogadores restantes.`}
              </span>
              <Button
                disabled={!admin || busy || (!game.approved && !complete)}
                onClick={async () => {
                  if (
                    game.approved ||
                    (await act({
                      type: "approve-map",
                      match: m.id,
                      map: game.map,
                    }))
                  )
                    onComplete?.();
                }}
              >
                {game.approved ? continueLabel : "Conferir mapa e continuar"}
              </Button>
            </div>
            {!game.approved && (
              <Button variant="ghost" disabled={busy} onClick={onLater}>
                Preencher depois
              </Button>
            )}
            {saved.some((x) => x?.d === 0) && s.rules.zero === null && (
              <p className="help">
                Defina a regra de zero mortes na Administração antes de
                conferir.
              </p>
            )}
            <details>
              <summary>Como o KDA entra no MVP?</summary>
              <p className="help">
                KDA = (Kills + Assists) / Deaths. Salve cada jogador antes de
                sair. Conferir homologa o mapa; o MVP atualiza após homologar a
                série.
              </p>
            </details>
          </>
        ) : (
          <>
            <Button
              disabled={
                !admin || busy || m.approved || game.approved || !complete
              }
              onClick={() =>
                act({ type: "approve-map", match: m.id, map: game.map })
              }
            >
              <CheckCircle2 size={16} />{" "}
              {game.approved
                ? "Estatísticas do mapa homologadas"
                : "Homologar estatísticas deste mapa"}
            </Button>
            <p className="help">
              É necessário salvar os 10 jogadores. Zero mortes exige uma regra
              definida na Administração. O ranking MVP considera apenas mapas e
              séries homologados.
            </p>
            <a className="orange" href="#mvp">
              Ver ranking MVP →
            </a>
          </>
        )}
      </div>
    </div>
  );
}
function PlayerRow({
  player,
  saved,
  zero,
  final,
  disabled,
  onSave,
}: {
  player: Player;
  saved?: Stat;
  zero: number | null;
  final: boolean;
  disabled: boolean;
  onSave: (values: Pick<Stat, "k" | "d" | "a">) => Promise<boolean>;
}) {
  const [values, setValues] = useState({
    k: saved?.k.toString() ?? "",
    d: saved?.d.toString() ?? "",
    a: saved?.a.toString() ?? "",
  });
  const valid = Object.values(values).every(
    (v) =>
      v !== "" &&
      Number.isInteger(Number(v)) &&
      Number(v) >= 0 &&
      Number(v) <= 999,
  );
  const numeric = {
    k: Number(values.k),
    d: Number(values.d),
    a: Number(values.a),
  };
  const kda = valid ? mapKda(numeric, zero) : null;
  const changed =
    !!saved &&
    (["k", "d", "a"] as const).some(
      (field) => values[field] !== String(saved[field]),
    );
  return (
    <form
      className="kda-player-row"
      onSubmit={async (e) => {
        e.preventDefault();
        if (valid) await onSave(numeric);
      }}
    >
      <div className="kda-player-name">
        <b>{player.name}</b>
        <small>
          {changed
            ? "Alterado · falta salvar"
            : saved
              ? saved.approved
                ? "Homologado"
                : "Salvo"
              : "Não lançado"}
        </small>
      </div>
      {(["k", "d", "a"] as const).map((field, i) => (
        <label key={field}>
          <span>{["Kills", "Deaths", "Assists"][i]}</span>
          <input
            aria-label={`${player.name} ${["Kills", "Deaths", "Assists"][i]}`}
            type="number"
            min="0"
            max="999"
            step="1"
            required
            disabled={disabled}
            value={values[field]}
            onChange={(e) =>
              setValues((v) => ({ ...v, [field]: e.target.value }))
            }
          />
        </label>
      ))}
      <div className="kda-player-value">
        <small>KDA DO MAPA</small>
        <output aria-label={`KDA de ${player.name}`}>
          {kda === null ? "—" : format(kda)}
        </output>
        {valid && numeric.d === 0 && zero === null && (
          <small>Sem mortes · regra pendente</small>
        )}
        {final && kda !== null && <small>Com bônus: {format(kda * 1.1)}</small>}
      </div>
      <Button
        variant="outline"
        disabled={disabled || !valid || (!!saved && !changed)}
        aria-label={`Salvar K/D/A de ${player.name}`}
      >
        {saved ? "Atualizar" : "Salvar"}
      </Button>
    </form>
  );
}
