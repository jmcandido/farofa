import {
  initial,
  score,
  validRounds,
  ranking,
  standings,
  mvpReady,
  type State,
} from "./domain.ts";
export type Backup = {
  version: 1;
  tournament: "farofa-cs-2026";
  exportedAt: string;
  environment: "official" | "demo";
  state: State;
};
function assert(v: unknown, m: string): asserts v {
  if (!v) throw Error(m);
}
const integer = (v: unknown, max = 999) =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max;
const text = (v: unknown) =>
  typeof v === "string" && v.length > 0 && v.length <= 80;
const url = (v: unknown) =>
  typeof v === "string" && v.length < 2000 && (!v || /^https:\/\//.test(v));
export function validateState(value: unknown): State {
  assert(value && typeof value === "object", "Estado ausente");
  const s = value as State;
  assert(
    integer(s.revision, 1e9) &&
      Array.isArray(s.teams) &&
      Array.isArray(s.players) &&
      Array.isArray(s.maps) &&
      Array.isArray(s.matches) &&
      Array.isArray(s.stats) &&
      Array.isArray(s.draw) &&
      Array.isArray(s.audit) &&
      typeof s.revealed === "boolean",
    "Estrutura inválida",
  );
  assert(
    s.teams.length === 3 &&
      s.players.length === 15 &&
      s.maps.length === 7 &&
      s.matches.length <= 100 &&
      s.stats.length <= 15000 &&
      s.audit.length <= 50000,
    "Quantidade de registros inválida",
  );
  const unique = (rows: { id: string }[]) =>
    new Set(rows.map((x) => x.id)).size === rows.length;
  assert(
    unique(s.teams) && unique(s.players) && unique(s.maps) && unique(s.matches),
    "Identificadores duplicados",
  );
  assert(
    s.teams.every(
      (t) =>
        ["A", "B", "C"].includes(t.id) &&
        text(t.name) &&
        /^#[0-9a-f]{6}$/i.test(t.color) &&
        url(t.logo),
    ),
    "Time inválido",
  );
  assert(
    s.players.every(
      (p) =>
        text(p.id) &&
        text(p.name) &&
        s.teams.some((t) => t.id === p.team) &&
        typeof p.pc === "boolean" &&
        url(p.photo),
    ),
    "Jogador inválido",
  );
  assert(
    s.teams.every((t) => s.players.filter((p) => p.team === t.id).length === 5),
    "Times precisam de cinco jogadores",
  );
  assert(
    initial().players.every((p) =>
      s.players.some((x) => x.id === p.id && x.team === p.team),
    ),
    "Identificadores de jogadores incompatíveis com as mesas",
  );
  assert(
    s.maps.every(
      (m) => text(m.id) && text(m.name) && url(m.image) && url(m.background),
    ),
    "Mapa inválido",
  );
  assert(
    s.draw.length === 0 ||
      (s.draw.length === 3 &&
        new Set(s.draw).size === 3 &&
        s.draw.every((x) => ["A", "B", "C"].includes(x))),
    "Sorteio inválido",
  );
  assert(
    s.rules &&
      integer(s.rules.wins, 10) &&
      s.rules.wins >= 2 &&
      integer(s.rules.minimum, 100) &&
      (s.rules.zero === null || integer(s.rules.zero, 100)) &&
      ["none", "maps", "rounds", "head"].includes(s.rules.standings) &&
      ["none", "kills", "deaths"].includes(s.rules.mvp),
    "Regras inválidas",
  );
  for (const m of s.matches) {
    assert(
      text(m.id) &&
        m.a !== m.b &&
        ["A", "B", "C"].includes(m.a) &&
        ["A", "B", "C"].includes(m.b) &&
        [m.a, m.b].includes(m.first) &&
        ["qualifier", "playoff", "tiebreak", "final"].includes(m.phase) &&
        typeof m.locked === "boolean" &&
        typeof m.approved === "boolean" &&
        Array.isArray(m.veto) &&
        Array.isArray(m.games),
      "Confronto inválido",
    );
    assert(
      m.veto.length <= 7 &&
        m.veto.length !== 6 &&
        new Set(m.veto.map((v) => v.map)).size === m.veto.length,
      "Veto duplicado ou incompleto",
    );
    m.veto.forEach((v, i) => {
      assert(
        s.maps.some((x) => x.id === v.map) &&
          v.kind === (i < 2 ? "ban" : i === 6 ? "decider" : "pick") &&
          v.team ===
            (i === 6
              ? ""
              : i % 2 === 0
                ? m.first
                : m.first === m.a
                  ? m.b
                  : m.a),
        "Ordem dos vetos inválida",
      );
    });
    for (const v of m.veto) {
      if (v.knifeWinner !== undefined)
        assert(
          v.kind === "decider" && [m.a, m.b].includes(v.knifeWinner),
          "Vencedor do knife round inválido",
        );
      if (v.side !== undefined)
        assert(
          v.side &&
            v.kind !== "ban" &&
            [m.a, m.b].includes(v.side.team) &&
            (v.side.side === "CT" || v.side.side === "TR") &&
            (v.kind === "decider"
              ? v.side.team === v.knifeWinner
              : v.side.team !== v.team),
          "Escolha de lado inválida: o adversário do pick deve escolher CT ou TR",
        );
    }
    assert(
      m.games.length === (m.veto.length === 7 ? 5 : 0),
      "Ordem de mapas inválida",
    );
    assert(!m.locked || m.veto.length === 7, "Bloqueio inválido");
    let wonA = 0,
      wonB = 0,
      empty = false;
    for (const [i, g] of m.games.entries()) {
      assert(
        g.map === m.veto[i + 2].map && typeof g.approved === "boolean",
        "Mapa inválido",
      );
      if (g.a === null && g.b === null) {
        empty = true;
        assert(!g.approved, "Mapa não disputado homologado");
        continue;
      }
      assert(
        !empty &&
          m.locked &&
          wonA < 3 &&
          wonB < 3 &&
          integer(g.a) &&
          integer(g.b) &&
          validRounds(g.a!, g.b!),
        "Placar ou sequência inválida",
      );
      if (g.a! > g.b!) wonA++;
      else wonB++;
    }
    assert(
      !m.approved ||
        (!!score(m).winner &&
          m.games.filter((g) => g.a !== null).every((g) => g.approved)),
      "Série homologada incompleta",
    );
  }
  assert(
    new Set(s.stats.map((x) => `${x.player}/${x.match}/${x.map}`)).size ===
      s.stats.length,
    "Estatística duplicada",
  );
  for (const x of s.stats) {
    const p = s.players.find((p) => p.id === x.player),
      m = s.matches.find((m) => m.id === x.match);
    assert(
      p &&
        m &&
        [m.a, m.b].includes(p.team) &&
        m.games.some((g) => g.map === x.map && g.a !== null) &&
        integer(x.k) &&
        integer(x.d) &&
        integer(x.a) &&
        typeof x.approved === "boolean",
      "Estatística inválida",
    );
    assert(
      !x.approved || m.games.find((g) => g.map === x.map)?.approved,
      "Homologação inconsistente",
    );
  }
  for (const m of s.matches)
    for (const g of m.games.filter((g) => g.approved))
      assert(
        s.players
          .filter((p) => [m.a, m.b].includes(p.team))
          .every((p) =>
            s.stats.some(
              (x) =>
                x.player === p.id &&
                x.match === m.id &&
                x.map === g.map &&
                x.approved &&
                (x.d > 0 || s.rules.zero !== null),
            ),
          ),
        "Mapa homologado com estatísticas incompletas",
      );
  assert(
    s.audit.every(
      (x) =>
        typeof x.at === "string" &&
        Number.isFinite(Date.parse(x.at)) &&
        typeof x.actor === "string" &&
        typeof x.action === "string",
    ),
    "Histórico inválido",
  );
  assert(!s.revealed || mvpReady(s), "MVP revelado sem homologação");
  ranking(s);
  standings(s);
  return structuredClone(s);
}
export function makeBackup(
  state: State,
  environment: Backup["environment"],
): Backup {
  return {
    version: 1,
    tournament: "farofa-cs-2026",
    exportedAt: new Date().toISOString(),
    environment,
    state: validateState(state),
  };
}
export function parseBackup(raw: string): Backup {
  assert(raw.length <= 15000000, "Arquivo excede 15 MB");
  const b = JSON.parse(raw) as Backup;
  assert(
    b.version === 1 &&
      b.tournament === "farofa-cs-2026" &&
      ["official", "demo"].includes(b.environment) &&
      typeof b.exportedAt === "string" &&
      Number.isFinite(Date.parse(b.exportedAt)),
    "Backup incompatível",
  );
  b.state = validateState(b.state);
  return b;
}
