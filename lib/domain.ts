export type Team = { id: string; name: string; color: string; logo: string };
export type Player = {
  id: string;
  team: string;
  name: string;
  pc: boolean;
  photo: string;
};
export type MapItem = {
  id: string;
  name: string;
  image: string;
  background: string;
};
export type SideChoice = { team: string; side: "CT" | "TR" };
export type Veto = {
  map: string;
  team: string;
  kind: "ban" | "pick" | "decider";
  side?: SideChoice;
  knifeWinner?: string;
};
export type Game = {
  map: string;
  a: number | null;
  b: number | null;
  approved: boolean;
};
export type Match = {
  id: string;
  a: string;
  b: string;
  phase: "qualifier" | "playoff" | "tiebreak" | "final";
  veto: Veto[];
  first: string;
  locked: boolean;
  games: Game[];
  approved: boolean;
};
export type Stat = {
  player: string;
  match: string;
  map: string;
  k: number;
  d: number;
  a: number;
  approved: boolean;
};
export function mapKda(stat: Pick<Stat, "k" | "d" | "a">, zero: number | null) {
  return stat.d === 0 ? zero : (stat.k + stat.a) / stat.d;
}
export type Rules = {
  wins: number;
  minimum: number;
  zero: number | null;
  standings: "none" | "maps" | "rounds" | "head";
  mvp: "none" | "kills" | "deaths";
};
export type State = {
  revision: number;
  teams: Team[];
  players: Player[];
  maps: MapItem[];
  matches: Match[];
  stats: Stat[];
  draw: string[]; // Legacy format-1 field: manually selected opening pair + remaining team; no random draw.
  rules: Rules;
  revealed: boolean;
  audit: { at: string; actor: string; action: string }[];
};
export type Command = { type: string; [key: string]: unknown };
export const ids = ["A", "B", "C"];
export function initial(): State {
  const rosters = [
    ["JM", "Rômulo", "Nayjhon", "Rarisson", "Mateus Pablo"],
    ["Caçote", "Mateus", "Aluízio", "Kaio", "Gio"],
    ["Filipe", "Lívio", "Isac", "Jv", "Fernando"],
  ];
  return {
    revision: 0,
    teams: ids.map((id, i) => ({
      id,
      name: `TIME ${id}`,
      color: ["#ff6b20", "#70b8ff", "#b39aff"][i],
      logo: "",
    })),
    players: rosters.flatMap((r, i) =>
      r.map((name, j) => ({
        id: `${ids[i]}${j}`,
        team: ids[i],
        name,
        pc: j < (i === 0 ? 4 : 3),
        photo: "",
      })),
    ),
    maps: [
      "Ancient",
      "Anubis",
      "Nuke",
      "Dust 2",
      "Mirage",
      "Cache",
      "Inferno",
    ].map((name, i) => ({ id: `map${i}`, name, image: "", background: "" })),
    matches: [],
    stats: [],
    draw: [],
    rules: { wins: 2, minimum: 0, zero: null, standings: "none", mvp: "none" },
    revealed: false,
    audit: [],
  };
}
function requireThat(value: unknown, message: string): asserts value {
  if (!value) throw Error(message);
}
function integer(v: unknown, min = 0, max = 999) {
  requireThat(
    typeof v === "number" && Number.isInteger(v) && v >= min && v <= max,
    "Número inválido",
  );
  return v;
}
function label(v: unknown) {
  requireThat(
    typeof v === "string" && v.trim().length > 0 && v.length <= 80,
    "Nome inválido",
  );
  return v.trim();
}
function url(v: unknown) {
  requireThat(
    typeof v === "string" && v.length < 2000 && (!v || /^https:\/\//.test(v)),
    "Use uma URL HTTPS",
  );
  return v;
}
export function startingSides(m: Match, map: string) {
  const choice = m.veto.find((v) => v.map === map)?.side;
  if (!choice) return null;
  const other = choice.team === m.a ? m.b : m.a;
  return {
    ct: choice.side === "CT" ? choice.team : other,
    tr: choice.side === "TR" ? choice.team : other,
    chooser: choice.team,
  };
}
export function score(m: Match) {
  let a = 0,
    b = 0;
  for (const g of m.games) {
    if (g.a !== null && g.b !== null) {
      if (g.a > g.b) a++;
      else b++;
    }
  }
  return { a, b, winner: a === 3 ? m.a : b === 3 ? m.b : null };
}
export function validRounds(a: number, b: number) {
  const hi = Math.max(a, b),
    lo = Math.min(a, b);
  return (
    (hi === 13 && lo <= 11) ||
    (hi >= 16 && (hi - 16) % 3 === 0 && lo >= hi - 4 && lo <= hi - 2)
  );
}
export function standings(s: State) {
  return s.teams
    .map((t) => {
      let w = 0,
        l = 0,
        mw = 0,
        ml = 0,
        rounds = 0;
      for (const m of s.matches.filter(
        (m) =>
          (m.phase === "qualifier" || m.phase === "tiebreak") &&
          m.approved &&
          (m.a === t.id || m.b === t.id),
      )) {
        const p = score(m);
        if (p.winner === t.id) w++;
        else l++;
        mw += m.a === t.id ? p.a : p.b;
        ml += m.a === t.id ? p.b : p.a;
        for (const g of m.games) {
          if (g.a !== null && g.b !== null)
            rounds += m.a === t.id ? g.a - g.b : g.b - g.a;
        }
      }
      return { ...t, w, l, mw, ml, balance: mw - ml, rounds };
    })
    .sort(
      (a, b) =>
        b.w - a.w ||
        (s.rules.standings === "maps"
          ? b.balance - a.balance
          : s.rules.standings === "rounds"
            ? b.rounds - a.rounds
            : s.rules.standings === "head"
              ? head(s, a.id, b.id)
              : 0),
    );
}
function head(s: State, a: string, b: string) {
  return s.matches
    .filter(
      (m) =>
        (m.phase === "qualifier" || m.phase === "tiebreak") &&
        m.approved &&
        [m.a, m.b].includes(a) &&
        [m.a, m.b].includes(b),
    )
    .reduce((n, m) => n + (score(m).winner === b ? 1 : -1), 0);
}
export function directFinalist(s: State) {
  const rows = standings(s),
    top = rows[0],
    second = rows[1];
  if (top.w < s.rules.wins) return null;
  if (top.w > second.w) return top.id;
  if (s.rules.standings === "maps" && top.balance > second.balance)
    return top.id;
  if (s.rules.standings === "rounds" && top.rounds > second.rounds)
    return top.id;
  if (
    s.rules.standings === "head" &&
    rows
      .filter((r) => r.w === top.w && r.id !== top.id)
      .every((r) => head(s, top.id, r.id) < 0)
  )
    return top.id;
  return null;
}
export function mvpProgress(s: State, m: Match) {
  const played = m.games.filter((g) => g.a !== null);
  const players = s.players.filter((p) => p.team === m.a || p.team === m.b);
  const records = s.stats.filter(
    (x) =>
      x.match === m.id &&
      played.some((g) => g.map === x.map) &&
      players.some((p) => p.id === x.player),
  );
  const approvedMaps = played.filter((g) => g.approved).length;
  const finished = !!score(m).winner;
  return {
    played: played.length,
    saved: records.length,
    missing: played.length * players.length - records.length,
    zeroPending:
      s.rules.zero === null ? records.filter((x) => x.d === 0).length : 0,
    approvedMaps,
    finished,
    canApprove:
      !m.approved &&
      finished &&
      played.length > 0 &&
      approvedMaps === played.length,
  };
}
export function ranking(s: State) {
  return s.players
    .map((p) => {
      const all = s.stats.filter((x) => x.player === p.id),
        approved = all.filter((x) => {
          const m = s.matches.find((m) => m.id === x.match);
          return (
            x.approved &&
            m?.approved &&
            m.games.some((g) => g.map === x.map && g.approved && g.a !== null)
          );
        });
      let raw = 0,
        adjusted = 0,
        unresolved = false,
        k = 0,
        d = 0,
        a = 0,
        finals = 0;
      for (const x of approved) {
        k += x.k;
        d += x.d;
        a += x.a;
        const kd = mapKda(x, s.rules.zero);
        if (kd === null) {
          unresolved = true;
          continue;
        }
        raw += kd;
        const fin = s.matches.find((m) => m.id === x.match)?.phase === "final";
        adjusted += kd * (fin ? 1.1 : 1);
        if (fin) finals++;
      }
      const n = approved.length;
      return {
        ...p,
        n,
        k,
        d,
        a,
        raw: n ? raw / n : 0,
        adjusted: n ? adjusted / n : 0,
        finals,
        incomplete:
          all.length !== n ||
          unresolved ||
          s.matches
            .filter((m) => [m.a, m.b].includes(p.team))
            .reduce(
              (sum, m) => sum + m.games.filter((g) => g.a !== null).length,
              0,
            ) > n,
        eligible: n > 0 && n >= s.rules.minimum && !unresolved,
      };
    })
    .sort(
      (a, b) =>
        Number(b.eligible) - Number(a.eligible) ||
        b.adjusted - a.adjusted ||
        (s.rules.mvp === "kills"
          ? b.k - a.k
          : s.rules.mvp === "deaths"
            ? a.d - b.d
            : 0),
    )
    .map((row, _index, rows) => ({
      ...row,
      position: row.eligible
        ? rows.findIndex(
            (other) =>
              other.eligible &&
              other.adjusted === row.adjusted &&
              (s.rules.mvp !== "kills" || other.k === row.k) &&
              (s.rules.mvp !== "deaths" || other.d === row.d),
          ) + 1
        : null,
    }));
}
export function mvpReady(s: State) {
  const f = s.matches.find((m) => m.phase === "final" && m.approved);
  if (!f || !score(f).winner) return false;
  for (const m of s.matches) {
    if (!score(m).winner || !m.approved) return false;
    for (const g of m.games.filter((g) => g.a !== null)) {
      const ps = s.players.filter((p) => [m.a, m.b].includes(p.team));
      if (
        !g.approved ||
        ps.some(
          (p) =>
            !s.stats.some(
              (x) =>
                x.player === p.id &&
                x.match === m.id &&
                x.map === g.map &&
                x.approved,
            ),
        )
      )
        return false;
    }
  }
  const r = ranking(s).filter((x) => x.eligible);
  return (
    r.length > 0 &&
    (!r[1] ||
      r[0].adjusted !== r[1].adjusted ||
      (s.rules.mvp === "kills" && r[0].k !== r[1].k) ||
      (s.rules.mvp === "deaths" && r[0].d !== r[1].d))
  );
}
export function assignments(a: string, b: string) {
  const pair = [a, b].sort().join("");
  const pcs = [
    ["Filipe", "Rômulo", "JM", "Nayjhon", "Rarisson"],
    ["Lívio", "Caçote", "Aluízio", "Isac", "Mateus"],
  ];
  const roster: Record<string, string[][]> = {
    AB: [
      ["A4", "A1", "A0", "A2", "A3"],
      ["B3", "B0", "B2", "B4", "B1"],
    ],
    BC: [
      ["C0", "C1", "C2", "C3", "C4"],
      ["B3", "B0", "B2", "B4", "B1"],
    ],
    AC: [
      ["A4", "A1", "A0", "A2", "A3"],
      ["C1", "C3", "C4", "C2", "C0"],
    ],
  };
  requireThat(roster[pair], "Confronto inválido");
  return pcs.map((row, i) =>
    row.map((pc, j) => ({ pc, player: roster[pair][i][j] })),
  );
}
function newMatch(s: State, a: string, b: string, phase: Match["phase"]) {
  requireThat(
    a !== b && ids.includes(a) && ids.includes(b),
    "Equipes inválidas",
  );
  const m: Match = {
    id: `match-${Math.max(0, ...s.matches.map((m) => Number(m.id.replace("match-", "")) || 0)) + 1}`,
    a,
    b,
    phase,
    veto: [],
    first: a,
    locked: false,
    games: [],
    approved: false,
  };
  s.matches.push(m);
  return m;
}
export function apply(input: State, c: Command, actor: string): State {
  const s = structuredClone(input);
  const m = s.matches.find((x) => x.id === c.match);
  const playable = m && !m.games.some((g) => g.a !== null);
  switch (c.type) {
    case "match": {
      const phase = c.phase;
      requireThat(
        ["qualifier", "playoff", "tiebreak", "final"].includes(String(phase)),
        "Fase inválida",
      );
      const a = String(c.a),
        b = String(c.b);
      requireThat(
        a !== b && ids.includes(a) && ids.includes(b),
        "Escolha duas equipes diferentes",
      );
      if (phase !== "qualifier")
        requireThat(
          s.matches.every((m) => m.approved),
          "Homologue ou remova os jogos pendentes antes de avançar de fase",
        );
      if (phase === "qualifier") {
        requireThat(
          !s.matches.some((m) => m.phase === "playoff" || m.phase === "final"),
          "Fase classificatória encerrada",
        );
        requireThat(
          !directFinalist(s),
          "Vaga direta já definida; crie a repescagem",
        );
      }
      if (phase === "tiebreak") {
        requireThat(
          s.matches.filter((m) => m.phase === "qualifier").length >= 2 &&
            !directFinalist(s),
          "Desempate disponível após a classificatória sem vaga direta",
        );
      }
      if (phase === "playoff") {
        requireThat(
          !s.matches.some((m) => m.phase === "playoff"),
          "Repescagem já criada",
        );
        const direct = directFinalist(s);
        requireThat(
          direct && a !== direct && b !== direct,
          "Defina a vaga direta antes da repescagem",
        );
      }
      if (phase === "final") {
        const direct = directFinalist(s),
          p = s.matches.find((m) => m.phase === "playoff" && m.approved);
        requireThat(
          direct &&
            p &&
            [a, b].includes(direct) &&
            [a, b].includes(score(p).winner!),
          "Final exige vaga direta e vencedor da repescagem",
        );
        requireThat(
          !s.matches.some((m) => m.phase === "final"),
          "Final já criada",
        );
      }
      if (!s.draw.length)
        s.draw = [a, b, ids.find((id) => id !== a && id !== b)!];
      newMatch(s, a, b, phase as Match["phase"]);
      break;
    }
    case "delete-match": {
      requireThat(
        m && !m.games.some((g) => g.a !== null) && !m.approved,
        "Somente jogos sem resultados podem ser removidos",
      );
      s.matches = s.matches.filter((x) => x.id !== m.id);
      s.stats = s.stats.filter((x) => x.match !== m.id);
      s.revealed = false;
      break;
    }
    case "edit-match": {
      requireThat(
        m && !m.veto.length && m.phase === "qualifier",
        "Edite apenas classificatórias sem vetos",
      );
      const a = String(c.a),
        b = String(c.b);
      requireThat(
        a !== b && ids.includes(a) && ids.includes(b),
        "Escolha duas equipes diferentes",
      );
      m.a = a;
      m.b = b;
      m.first = a;
      if (s.matches[0] === m)
        s.draw = [a, b, ids.find((id) => id !== a && id !== b)!];
      break;
    }
    case "move-match": {
      requireThat(
        m && !m.veto.length,
        "A ordem de um jogo iniciado não pode mudar",
      );
      const i = s.matches.indexOf(m),
        j = i + (c.direction === "up" ? -1 : 1);
      requireThat(
        j >= 0 && j < s.matches.length && !s.matches[j].veto.length,
        "Só é possível reordenar jogos ainda não iniciados",
      );
      [s.matches[i], s.matches[j]] = [s.matches[j], s.matches[i]];
      break;
    }
    case "first":
      requireThat(
        playable &&
          !m!.locked &&
          !m!.veto.length &&
          [m!.a, m!.b].includes(String(c.team)),
        "Primeiro ban indisponível",
      );
      m!.first = String(c.team);
      break;
    case "veto": {
      requireThat(
        playable && !m!.locked && m!.veto.length < 6,
        "Vetos indisponíveis",
      );
      requireThat(
        s.maps.some((x) => x.id === c.map) &&
          !m!.veto.some((x) => x.map === c.map),
        "Mapa indisponível",
      );
      const n = m!.veto.length;
      const other = m!.first === m!.a ? m!.b : m!.a;
      m!.veto.push({
        map: String(c.map),
        team: n % 2 === 0 ? m!.first : other,
        kind: n < 2 ? "ban" : "pick",
      });
      if (n === 5) {
        const left = s.maps.find((x) => !m!.veto.some((v) => v.map === x.id))!;
        m!.veto.push({ map: left.id, team: "", kind: "decider" });
        m!.games = m!.veto
          .filter((v) => v.kind !== "ban")
          .map((v) => ({ map: v.map, a: null, b: null, approved: false }));
      }
      break;
    }
    case "undo":
      requireThat(
        playable && !m!.locked && m!.veto.length,
        "Não é possível desfazer",
      );
      if (m!.veto.at(-1)?.kind === "decider") m!.veto.pop();
      m!.veto.pop();
      m!.games = [];
      break;
    case "reset-veto":
      requireThat(playable && !m!.locked, "Veto bloqueado");
      m!.veto = [];
      m!.games = [];
      break;
    case "knife-winner": {
      requireThat(
        m && !m.approved && !score(m).winner,
        "Série encerrada ou indisponível",
      );
      const v = m.veto.find((v) => v.map === c.map && v.kind === "decider");
      requireThat(
        v && !m.games.some((g) => g.map === v.map && g.a !== null),
        "Knife round só pode ser definido para um decider não disputado",
      );
      requireThat(
        [m.a, m.b].includes(String(c.team)),
        "Escolha o vencedor do knife round",
      );
      if (v.knifeWinner !== c.team) {
        v.knifeWinner = String(c.team);
        delete v.side;
      }
      break;
    }
    case "choose-side": {
      requireThat(
        m && !m.approved && !score(m).winner,
        "Série encerrada ou indisponível",
      );
      const v = m.veto.find((v) => v.map === c.map);
      requireThat(
        v && v.kind !== "ban",
        "Só mapas escolhidos ou decider possuem lado inicial",
      );
      requireThat(
        !m.games.some((g) => g.map === v.map && g.a !== null),
        "O lado inicial não pode mudar após o resultado do mapa",
      );
      const team = String(c.team);
      requireThat([m.a, m.b].includes(team), "Equipe inválida");
      requireThat(
        v.kind === "decider" || team !== v.team,
        "O adversário do time que fez o pick escolhe o lado",
      );
      requireThat(c.side === "CT" || c.side === "TR", "Escolha CT ou TR");
      requireThat(
        v.kind !== "decider" || v.knifeWinner === team,
        "O vencedor do knife round deve escolher o lado no decider",
      );
      v.side = { team, side: c.side };
      break;
    }
    case "lock":
      requireThat(playable && m!.veto.length === 7, "Complete os vetos");
      m!.locked = true;
      break;
    case "rounds": {
      requireThat(
        m?.locked && !m.approved && !score(m).winner,
        "Série bloqueada ou encerrada",
      );
      const g = m.games.find((g) => g.map === c.map);
      requireThat(
        g &&
          g.a === null &&
          m.games.slice(0, m.games.indexOf(g)).every((g) => g.a !== null),
        "Respeite a ordem dos mapas",
      );
      requireThat(
        startingSides(m, g.map),
        "Defina CT ou TR deste mapa em Vetos de mapas antes de salvar o placar",
      );
      const a = integer(c.a),
        b = integer(c.b);
      requireThat(validRounds(a, b), "Placar inválido: MR12 ou overtime MR3");
      g.a = a;
      g.b = b;
      break;
    }
    case "correct-rounds": {
      requireThat(
        m &&
          !m.approved &&
          !s.matches
            .slice(s.matches.indexOf(m) + 1)
            .some(
              (next) =>
                next.phase !== "qualifier" ||
                next.games.some((g) => g.a !== null),
            ),
        "Reabra a última série antes de corrigir",
      );
      const index = m.games.findIndex((g) => g.map === c.map);
      requireThat(index >= 0 && m.games[index].a !== null, "Mapa inválido");
      const a = integer(c.a),
        b = integer(c.b);
      requireThat(validRounds(a, b), "Placar inválido");
      const discarded = m.games.slice(index).map((g) => g.map);
      s.stats = s.stats.filter(
        (x) => x.match !== m.id || !discarded.includes(x.map),
      );
      m.games.slice(index).forEach((g) => {
        g.a = null;
        g.b = null;
        g.approved = false;
      });
      m.games[index].a = a;
      m.games[index].b = b;
      s.revealed = false;
      break;
    }
    case "stat": {
      requireThat(m && !m.approved, "Série homologada; reabra para corrigir");
      const g = m.games.find((g) => g.map === c.map),
        p = s.players.find((p) => p.id === c.player);
      requireThat(
        g && g.a !== null && p && [m.a, m.b].includes(p.team),
        "Jogador ou mapa inválido",
      );
      const x: Stat = {
        player: p.id,
        match: m.id,
        map: g.map,
        k: integer(c.k),
        d: integer(c.d),
        a: integer(c.a),
        approved: false,
      };
      s.stats = s.stats.filter(
        (y) =>
          !(y.player === x.player && y.match === x.match && y.map === x.map),
      );
      s.stats.push(x);
      g.approved = false;
      s.revealed = false;
      break;
    }
    case "approve-map": {
      requireThat(m && !m.approved, "Série indisponível");
      const g = m.games.find((g) => g.map === c.map);
      requireThat(g && g.a !== null, "Mapa não disputado");
      const ps = s.players.filter((p) => [m.a, m.b].includes(p.team));
      requireThat(
        ps.every((p) =>
          s.stats.some(
            (x) =>
              x.player === p.id &&
              x.match === m.id &&
              x.map === g.map &&
              (x.d > 0 || s.rules.zero !== null),
          ),
        ),
        "Preencha os 10 jogadores e defina a regra de zero mortes",
      );
      g.approved = true;
      s.stats
        .filter((x) => x.match === m.id && x.map === g.map)
        .forEach((x) => (x.approved = true));
      break;
    }
    case "approve-series":
      requireThat(
        m &&
          score(m).winner &&
          m.games.filter((g) => g.a !== null).every((g) => g.approved),
        "Encerre e homologue todos os mapas",
      );
      m.approved = true;
      break;
    case "reopen":
      requireThat(
        m &&
          m.approved &&
          !s.matches
            .slice(s.matches.indexOf(m) + 1)
            .some(
              (next) =>
                next.phase !== "qualifier" ||
                next.games.some((g) => g.a !== null),
            ),
        "Somente a última série pode ser reaberta",
      );
      m.approved = false;
      m.games.forEach((g) => (g.approved = false));
      s.stats
        .filter((x) => x.match === m.id)
        .forEach((x) => (x.approved = false));
      s.revealed = false;
      break;
    case "team": {
      const t = s.teams.find((t) => t.id === c.id);
      requireThat(t, "Time inválido");
      t.name = label(c.name);
      requireThat(
        typeof c.color === "string" && /^#[0-9a-fA-F]{6}$/.test(c.color),
        "Cor inválida",
      );
      t.color = c.color;
      t.logo = url(c.logo);
      break;
    }
    case "player": {
      const p = s.players.find((p) => p.id === c.id);
      requireThat(p, "Jogador inválido");
      p.name = label(c.name);
      p.photo = url(c.photo);
      break;
    }
    case "map": {
      requireThat(
        !s.matches.some((m) => m.veto.length),
        "Mapas devem ser definidos antes dos vetos",
      );
      const p = s.maps.find((p) => p.id === c.id);
      requireThat(p, "Mapa inválido");
      p.name = label(c.name);
      p.image = url(c.image);
      p.background = url(c.background);
      break;
    }
    case "rules":
      requireThat(
        !s.matches.some((m) => m.veto.length),
        "Defina as regras antes dos vetos",
      );
      s.rules = {
        wins: integer(c.wins, 2, 10),
        minimum: integer(c.minimum, 0, 100),
        zero: c.zero === null ? null : integer(c.zero, 0, 100),
        standings: c.standings as Rules["standings"],
        mvp: c.mvp as Rules["mvp"],
      };
      requireThat(
        ["none", "maps", "rounds", "head"].includes(s.rules.standings) &&
          ["none", "kills", "deaths"].includes(s.rules.mvp),
        "Critério inválido",
      );
      break;
    case "reveal":
      requireThat(mvpReady(s), "Final, estatísticas ou desempate pendentes");
      s.revealed = true;
      break;
    default:
      throw Error("Operação desconhecida");
  }
  s.draw = s.matches.length
    ? [
        s.matches[0].a,
        s.matches[0].b,
        ids.find((id) => id !== s.matches[0].a && id !== s.matches[0].b)!,
      ]
    : [];
  s.revision++;
  s.audit.unshift({
    at: new Date().toISOString(),
    actor,
    action: JSON.stringify(c),
  });
  return s;
}
