import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  mapKda,
  mvpProgress,
  apply,
  score,
  ranking,
  assignments,
  standings,
  directFinalist,
  mvpReady,
  validRounds,
  startingSides,
  type State,
  type Match,
} from "../lib/domain.ts";
import { demo } from "../lib/demo.ts";
import { parseBackup, makeBackup, validateState } from "../lib/backup.ts";
const run = (s: State, c: Parameters<typeof apply>[1]) => apply(s, c, "Teste");
function ready() {
  let s = run(initial(), { type: "match", phase: "qualifier", a: "A", b: "B" });
  for (const map of s.maps.slice(0, 6))
    s = run(s, { type: "veto", match: "match-1", map: map.id });
  for (const v of s.matches[0].veto.filter((v) => v.kind !== "ban")) {
    if (v.kind === "decider")
      s = run(s, {
        type: "knife-winner",
        match: "match-1",
        map: v.map,
        team: "A",
      });
    s = run(s, {
      type: "choose-side",
      match: "match-1",
      map: v.map,
      team: v.team === "A" ? "B" : "A",
      side: "CT",
    });
  }
  return run(s, { type: "lock", match: "match-1" });
}
function match(id: string, a: string, b: string, winner: string): Match {
  return {
    id,
    a,
    b,
    first: a,
    phase: "qualifier",
    locked: true,
    veto: [],
    games: [0, 1, 2].map((i) => ({
      map: `map${i}`,
      a: winner === a ? 13 : 8,
      b: winner === b ? 13 : 8,
      approved: true,
    })),
    approved: true,
  };
}
test("pool oficial e elencos exatos", () => {
  const s = initial();
  assert.deepEqual(
    s.maps.map((m) => m.name),
    ["Ancient", "Anubis", "Nuke", "Dust 2", "Mirage", "Cache", "Inferno"],
  );
  assert.equal(s.players.length, 15);
  assert.equal(s.players.filter((p) => p.pc).length, 10);
});
test("veto alterna bans/picks, gera decider e impede repetição", () => {
  let s = run(initial(), { type: "match", phase: "qualifier", a: "B", b: "C" });
  s = run(s, { type: "first", match: "match-1", team: "C" });
  s = run(s, { type: "veto", match: "match-1", map: "map0" });
  assert.throws(() => run(s, { type: "veto", match: "match-1", map: "map0" }));
  for (const map of s.maps.slice(1, 6))
    s = run(s, { type: "veto", match: "match-1", map: map.id });
  assert.deepEqual(
    s.matches[0].veto.map((v) => [v.team, v.kind]),
    [
      ["C", "ban"],
      ["B", "ban"],
      ["C", "pick"],
      ["B", "pick"],
      ["C", "pick"],
      ["B", "pick"],
      ["", "decider"],
    ],
  );
  assert.equal(s.matches[0].games.length, 5);
  s = run(s, { type: "undo", match: "match-1" });
  assert.equal(s.matches[0].veto.length, 5);
  assert.equal(s.matches[0].games.length, 0);
});
test("bloqueio de vetos é definitivo antes dos resultados", () => {
  const s = ready();
  assert.throws(() => run(s, { type: "undo", match: "match-1" }));
  assert.throws(() => run(s, { type: "reset-veto", match: "match-1" }));
  assert.throws(() => run(s, { type: "rules", wins: 2 }));
});
test("MD5 encerra em 3–0, 3–1 e 3–2 sem disputar mapas restantes", () => {
  for (const wins of [
    [true, true, true],
    [true, false, true, true],
    [true, false, true, false, true],
  ]) {
    let s = ready();
    for (const [i, w] of wins.entries())
      s = run(s, {
        type: "rounds",
        match: "match-1",
        map: s.matches[0].games[i].map,
        a: w ? 13 : 7,
        b: w ? 7 : 13,
      });
    assert.equal(score(s.matches[0]).winner, "A");
    assert.equal(score(s.matches[0]).a, 3);
    assert.equal(
      s.matches[0].games.filter((g) => g.a === null).length,
      5 - wins.length,
    );
    assert.throws(() =>
      run(s, {
        type: "rounds",
        match: "match-1",
        map: s.matches[0].games[4].map,
        a: 13,
        b: 2,
      }),
    );
  }
});
test("valida MR12 e overtime MR3, rejeita empate e ordem incorreta", () => {
  for (const [a, b] of [
    [13, 0],
    [13, 11],
    [16, 12],
    [16, 14],
    [19, 16],
    [22, 20],
  ])
    assert.ok(validRounds(a, b));
  for (const [a, b] of [
    [13, 12],
    [14, 12],
    [16, 15],
    [17, 15],
    [12, 12],
  ])
    assert.ok(!validRounds(a, b));
  const s = ready();
  assert.throws(() =>
    run(s, {
      type: "rounds",
      match: "match-1",
      map: s.matches[0].games[1].map,
      a: 13,
      b: 8,
    }),
  );
});
test("distribuição dos dez PCs é fixa e independente da ordem", () => {
  assert.deepEqual(assignments("A", "B"), assignments("B", "A"));
  assert.deepEqual(assignments("C", "B"), assignments("B", "C"));
  assert.deepEqual(assignments("A", "C"), assignments("C", "A"));
  assert.deepEqual(
    assignments("A", "B").map((r) => r.map((x) => x.player)),
    [
      ["A4", "A1", "A0", "A2", "A3"],
      ["B3", "B0", "B2", "B4", "B1"],
    ],
  );
  assert.deepEqual(
    assignments("B", "C").map((r) => r.map((x) => x.player)),
    [
      ["C0", "C1", "C2", "C3", "C4"],
      ["B3", "B0", "B2", "B4", "B1"],
    ],
  );
  assert.deepEqual(
    assignments("A", "C").map((r) => r.map((x) => x.player)),
    [
      ["A4", "A1", "A0", "A2", "A3"],
      ["C1", "C3", "C4", "C2", "C0"],
    ],
  );
});
test("classificação conta séries, não mapas; empate indefinido não classifica", () => {
  const s = initial();
  s.matches = [match("1", "A", "B", "A")];
  assert.equal(standings(s).find((t) => t.id === "A")!.w, 1);
  assert.equal(directFinalist(s), null);
  s.matches.push(match("2", "A", "C", "A"));
  assert.equal(directFinalist(s), "A");
  s.matches = [
    match("1", "A", "B", "A"),
    match("2", "A", "C", "C"),
    match("3", "B", "C", "B"),
  ];
  assert.equal(directFinalist(s), null);
});
test("empates acima da meta também exigem critério", () => {
  const s = initial();
  s.matches = [
    match("1", "A", "C", "A"),
    match("2", "A", "C", "A"),
    match("3", "B", "C", "B"),
    match("4", "B", "C", "B"),
  ];
  assert.equal(directFinalist(s), null);
  s.rules.standings = "maps";
  s.matches[1].games.push({ map: "map4", a: 5, b: 13, approved: true });
  assert.equal(directFinalist(s), "B");
});
test("MVP usa média simples por mapa e bônus somente na final, sem arredondamento intermediário", () => {
  const s = initial();
  s.matches = [
    match("q", "A", "B", "A"),
    { ...match("f", "A", "C", "A"), phase: "final" },
  ];
  const kd = [1.2, 1.4, 1.1, 1.6, 1.3, 1.5, 1.8, 1.4];
  s.matches[0].games = kd
    .slice(0, 5)
    .map((_, i) => ({ map: `q${i}`, a: 13, b: 8, approved: true }));
  s.matches[1].games = kd
    .slice(5)
    .map((_, i) => ({ map: `f${i}`, a: 13, b: 8, approved: true }));
  s.stats = kd.map((x, i) => ({
    player: "A0",
    match: i < 5 ? "q" : "f",
    map: i < 5 ? `q${i}` : `f${i - 5}`,
    k: x * 10,
    d: 10,
    a: 0,
    approved: true,
  }));
  const p = ranking(s).find((p) => p.id === "A0")!;
  assert.ok(Math.abs(p.adjusted - 1.47125) < 1e-12);
  assert.equal(p.n, 8);
  assert.equal(p.finals, 3);
  assert.equal(mvpReady(s), false);
});
test("zero mortes permanece pendente, homologação ausente não pontua", () => {
  const s = demo();
  const first = s.stats.find((x) => x.player === "B0")!;
  first.d = 0;
  s.rules.zero = null;
  assert.equal(ranking(s).find((p) => p.id === "B0")!.eligible, false);
  s.rules.zero = 2;
  assert.equal(ranking(s).find((p) => p.id === "B0")!.eligible, true);
  s.matches[0].approved = false;
  assert.equal(ranking(s).find((p) => p.id === "B0")!.n, 0);
});
test("estatísticas são atualizadas sem duplicação e corrigir revoga aprovação", () => {
  let s = ready();
  s = run(s, { type: "rounds", match: "match-1", map: "map2", a: 13, b: 8 });
  s = run(s, {
    type: "stat",
    match: "match-1",
    map: "map2",
    player: "A0",
    k: 20,
    d: 15,
    a: 5,
  });
  s = run(s, {
    type: "stat",
    match: "match-1",
    map: "map2",
    player: "A0",
    k: 25,
    d: 15,
    a: 5,
  });
  assert.equal(s.stats.length, 1);
  assert.equal(s.stats[0].k, 25);
  assert.throws(() =>
    run(s, { type: "approve-map", match: "match-1", map: "map2" }),
  );
  assert.throws(() =>
    run(s, {
      type: "stat",
      match: "match-1",
      map: "map2",
      player: "C0",
      k: 1,
      d: 1,
      a: 1,
    }),
  );
});
test("backup faz roundtrip integral e recalcula ranking; não duplica registros", () => {
  const s = demo(),
    b = makeBackup(s, "demo"),
    parsed = parseBackup(JSON.stringify(b));
  assert.deepEqual(parsed.state, s);
  assert.deepEqual(ranking(parsed.state), ranking(s));
  assert.equal(validateState(s).players.length, 15);
});
test("backup rejeita arquivo inválido, versão incompatível, FK e duplicação", () => {
  assert.throws(() => parseBackup("not json"));
  const b = makeBackup(demo(), "demo");
  assert.throws(() => parseBackup(JSON.stringify({ ...b, version: 2 })));
  b.state.stats.push(b.state.stats[0]);
  assert.throws(() => parseBackup(JSON.stringify(b)));
  const fresh = demo();
  fresh.players[0].team = "Z";
  assert.throws(() => validateState(fresh));
  const bad = demo();
  bad.matches[0].veto[0].team = "C";
  assert.throws(() => validateState(bad));
});

test("fluxo completo até campeão e MVP exige homologação e respeita repescagem", () => {
  let s = initial();
  const command = (c: Parameters<typeof apply>[1]) => {
    s = run(s, c);
  };
  command({
    type: "rules",
    wins: 2,
    minimum: 3,
    zero: 0,
    standings: "maps",
    mvp: "kills",
  });
  command({ type: "match", phase: "qualifier", a: "A", b: "B" });
  function complete(winner: string) {
    const m = s.matches.at(-1)!;
    for (const map of s.maps.slice(0, 6))
      command({ type: "veto", match: m.id, map: map.id });
    command({ type: "lock", match: m.id });
    for (let i = 0; i < 3; i++) {
      const map = s.matches.at(-1)!.games[i].map;
      const pick = s.matches.at(-1)!.veto.find((v) => v.map === map)!;
      command({
        type: "choose-side",
        match: m.id,
        map,
        team: pick.team === m.a ? m.b : m.a,
        side: "CT",
      });
      command({
        type: "rounds",
        match: m.id,
        map,
        a: m.a === winner ? 13 : 8,
        b: m.b === winner ? 13 : 8,
      });
      for (const p of s.players.filter((p) => [m.a, m.b].includes(p.team)))
        command({
          type: "stat",
          match: m.id,
          map,
          player: p.id,
          k: p.id === "B0" ? 40 : 20,
          d: 10,
          a: 5,
        });
      command({ type: "approve-map", match: m.id, map });
    }
    command({ type: "approve-series", match: m.id });
    validateState(s);
  }
  assert.throws(() => run(s, { type: "reveal" }));
  complete("A");
  assert.equal(
    run(s, { type: "match", phase: "qualifier", a: "B", b: "C" }).matches.at(
      -1,
    )!.a,
    "B",
  );
  command({ type: "match", phase: "qualifier", a: "C", b: "A" });
  complete("A");
  assert.equal(directFinalist(s), "A");
  assert.throws(() =>
    run(s, { type: "match", phase: "final", a: "A", b: "B" }),
  );
  command({ type: "match", phase: "playoff", a: "C", b: "B" });
  complete("B");
  command({ type: "match", phase: "final", a: "B", b: "A" });
  complete("B");
  assert.equal(mvpReady(s), true);
  assert.equal(ranking(s)[0].id, "B0");
  assert.ok(ranking(s)[0].adjusted > ranking(s)[0].raw);
  command({ type: "reveal" });
  assert.equal(s.revealed, true);
  command({ type: "reopen", match: s.matches.at(-1)!.id });
  assert.equal(mvpReady(s), false);
  assert.equal(s.revealed, false);
});

test("ranking mantém posições compartilhadas em empates exatos", () => {
  const s = demo();
  s.rules.mvp = "none";
  for (const x of s.stats) {
    x.k = 20;
    x.d = 10;
    x.a = 5;
  }
  const rows = ranking(s).filter((p) => p.eligible);
  assert.ok(rows.length > 1);
  assert.equal(rows[0].position, 1);
  assert.equal(rows[1].position, 1);
});

test("montagem manual permite agendar, editar e reordenar classificatórias antes de jogar", () => {
  let s = initial();
  const c = (cmd: Parameters<typeof apply>[1]) => {
    s = run(s, cmd);
    validateState(s);
  };
  c({ type: "match", phase: "qualifier", a: "C", b: "B" });
  c({ type: "match", phase: "qualifier", a: "A", b: "C" });
  c({ type: "match", phase: "qualifier", a: "B", b: "A" });
  assert.deepEqual(
    s.matches.map((m) => [m.a, m.b]),
    [
      ["C", "B"],
      ["A", "C"],
      ["B", "A"],
    ],
  );
  c({ type: "edit-match", match: "match-2", a: "B", b: "C" });
  c({ type: "move-match", match: "match-2", direction: "up" });
  assert.equal(s.matches[0].id, "match-2");
  c({ type: "delete-match", match: "match-2" });
  c({ type: "match", phase: "qualifier", a: "C", b: "A" });
  assert.equal(new Set(s.matches.map((m) => m.id)).size, 3);
  assert.equal(s.matches.at(-1)!.id, "match-4");
  assert.throws(() => run(s, { type: "draw", order: ["A", "B", "C"] }));
  assert.throws(() =>
    run(s, { type: "match", phase: "qualifier", a: "A", b: "A" }),
  );
  c({ type: "veto", match: "match-1", map: "map0" });
  assert.throws(() =>
    run(s, { type: "edit-match", match: "match-1", a: "A", b: "B" }),
  );
  assert.throws(() =>
    run(s, { type: "move-match", match: "match-1", direction: "down" }),
  );
});

test("o adversário do pick escolhe CT/TR e os lados são complementares", () => {
  let s = run(initial(), { type: "match", phase: "qualifier", a: "C", b: "B" });
  s = run(s, { type: "first", match: "match-1", team: "B" });
  for (const map of s.maps.slice(0, 3))
    s = run(s, { type: "veto", match: "match-1", map: map.id });
  assert.throws(() =>
    run(s, {
      type: "choose-side",
      match: "match-1",
      map: "map2",
      team: "B",
      side: "CT",
    }),
  );
  s = run(s, {
    type: "choose-side",
    match: "match-1",
    map: "map2",
    team: "C",
    side: "CT",
  });
  assert.deepEqual(startingSides(s.matches[0], "map2"), {
    ct: "C",
    tr: "B",
    chooser: "C",
  });
  s = run(s, {
    type: "choose-side",
    match: "match-1",
    map: "map2",
    team: "C",
    side: "TR",
  });
  assert.deepEqual(startingSides(s.matches[0], "map2"), {
    ct: "B",
    tr: "C",
    chooser: "C",
  });
  assert.throws(() =>
    run(s, {
      type: "choose-side",
      match: "match-1",
      map: "map0",
      team: "C",
      side: "CT",
    }),
  );
  assert.throws(() =>
    run(s, {
      type: "choose-side",
      match: "match-1",
      map: "map2",
      team: "A",
      side: "CT",
    }),
  );
  assert.throws(() =>
    run(s, {
      type: "choose-side",
      match: "match-1",
      map: "map2",
      team: "C",
      side: "X",
    }),
  );
  validateState(s);
});
test("decider exige vencedor do knife e invalida escolha ao corrigir vencedor", () => {
  let s = ready();
  const m = s.matches[0],
    v = m.veto.find((v) => v.kind === "decider")!;
  assert.equal(v.knifeWinner, "A");
  assert.throws(() =>
    run(s, {
      type: "choose-side",
      match: m.id,
      map: v.map,
      team: "B",
      side: "CT",
    }),
  );
  s = run(s, { type: "knife-winner", match: m.id, map: v.map, team: "B" });
  assert.equal(startingSides(s.matches[0], v.map), null);
  assert.throws(() =>
    run(s, {
      type: "choose-side",
      match: m.id,
      map: v.map,
      team: "A",
      side: "CT",
    }),
  );
  s = run(s, {
    type: "choose-side",
    match: m.id,
    map: v.map,
    team: "B",
    side: "TR",
  });
  assert.deepEqual(startingSides(s.matches[0], v.map), {
    ct: "A",
    tr: "B",
    chooser: "B",
  });
  assert.throws(() =>
    run(s, { type: "knife-winner", match: m.id, map: "map2", team: "B" }),
  );
  validateState(s);
});
test("resultado exige lado inicial e bloqueia alterações posteriores, inclusive após reabertura", () => {
  let s = ready();
  delete s.matches[0].veto.find((v) => v.map === "map2")!.side;
  assert.throws(() =>
    run(s, { type: "rounds", match: "match-1", map: "map2", a: 13, b: 8 }),
  );
  s = run(s, {
    type: "choose-side",
    match: "match-1",
    map: "map2",
    team: "B",
    side: "CT",
  });
  s = run(s, { type: "rounds", match: "match-1", map: "map2", a: 13, b: 8 });
  assert.throws(() =>
    run(s, {
      type: "choose-side",
      match: "match-1",
      map: "map2",
      team: "B",
      side: "TR",
    }),
  );
});
test("backup preserva escolhas e knife, aceita legado sem lados e rejeita lado do picker", () => {
  const s = ready(),
    restored = parseBackup(JSON.stringify(makeBackup(s, "official"))).state;
  assert.deepEqual(restored.matches[0].veto, s.matches[0].veto);
  const legacy = demo();
  for (const m of legacy.matches)
    for (const v of m.veto) {
      delete v.side;
      delete v.knifeWinner;
    }
  validateState(legacy);
  s.matches[0].veto.find((v) => v.kind === "pick")!.side = {
    team: "A",
    side: "CT",
  };
  assert.throws(() => validateState(s));
  const decider = ready();
  decider.matches[0].veto.at(-1)!.side = { team: "B", side: "CT" };
  assert.throws(() => validateState(decider));
});

test("KDA individual usa a mesma fórmula do ranking e respeita zero mortes", () => {
  assert.equal(mapKda({ k: 20, d: 15, a: 5 }, null), 25 / 15);
  assert.equal(mapKda({ k: 20, d: 0, a: 5 }, null), null);
  assert.equal(mapKda({ k: 20, d: 0, a: 5 }, 0), 0);
  assert.equal(mapKda({ k: 0, d: 15, a: 0 }, null), 0);
});

test("KDA salvo só entra no MVP após homologar mapas e série, com pendências explícitas", () => {
  let s = ready();
  const id = s.matches[0].id;
  const maps = s.matches[0].games.slice(0, 3).map((g) => g.map);
  const players = s.players.filter((p) => p.team === "A" || p.team === "B");
  for (const map of maps) {
    s = run(s, { type: "rounds", match: id, map, a: 13, b: 8 });
    s = run(s, {
      type: "stat",
      match: id,
      map,
      player: players[0].id,
      k: 20,
      d: 15,
      a: 5,
    });
    assert.ok(mvpProgress(s, s.matches[0]).missing > 0);
    assert.equal(ranking(s).find((p) => p.id === players[0].id)!.n, 0);
    for (const p of players.slice(1))
      s = run(s, {
        type: "stat",
        match: id,
        map,
        player: p.id,
        k: 10,
        d: 10,
        a: 0,
      });
    s = run(s, { type: "approve-map", match: id, map });
    assert.equal(ranking(s).find((p) => p.id === players[0].id)!.n, 0);
  }
  assert.equal(mvpProgress(s, s.matches[0]).canApprove, true);
  assert.equal(mvpProgress(s, s.matches[0]).missing, 0);
  s = run(s, { type: "approve-series", match: id });
  const row = ranking(s).find((p) => p.id === players[0].id)!;
  assert.equal(row.n, 3);
  assert.equal(row.k, 60);
  assert.equal(row.adjusted, 25 / 15);
  assert.equal(mvpProgress(s, s.matches[0]).canApprove, false);
  s = run(s, { type: "reopen", match: id });
  assert.equal(ranking(s).find((p) => p.id === players[0].id)!.n, 0);
  assert.equal(mvpProgress(s, s.matches[0]).approvedMaps, 0);
});
