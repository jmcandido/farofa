import { initial, apply, type State } from "./domain.ts";
export function demo(): State {
  let s = initial();
  const run = (c: Parameters<typeof apply>[1]) => {
    s = apply(s, c, "Demonstração");
  };
  run({
    type: "rules",
    wins: 2,
    minimum: 0,
    zero: 0,
    standings: "maps",
    mvp: "kills",
  });
  run({ type: "match", phase: "qualifier", a: "A", b: "B" });
  for (const map of s.maps.slice(0, 6))
    run({ type: "veto", match: "match-1", map: map.id });
  run({ type: "lock", match: "match-1" });
  for (let i = 0; i < 4; i++) {
    const map = s.matches[0].games[i].map;
    const picked = s.matches[0].veto.find((v) => v.map === map)!;
    run({
      type: "choose-side",
      match: "match-1",
      map,
      team: picked.team === "A" ? "B" : "A",
      side: "CT",
    });
    run({
      type: "rounds",
      match: "match-1",
      map,
      a: i === 1 ? 9 : 13,
      b: i === 1 ? 13 : 7 + i,
    });
    for (const [j, p] of s.players.filter((p) => p.team !== "C").entries())
      run({
        type: "stat",
        match: "match-1",
        map,
        player: p.id,
        k: 18 + ((j * 3 + i) % 14),
        d: 10 + ((j + i) % 10),
        a: 3 + ((j + i) % 6),
      });
    run({ type: "approve-map", match: "match-1", map });
  }
  run({ type: "approve-series", match: "match-1" });
  run({ type: "match", phase: "qualifier", a: "A", b: "C" });
  for (const map of s.maps.slice(0, 6))
    run({ type: "veto", match: "match-2", map: map.id });
  run({ type: "lock", match: "match-2" });
  run({
    type: "choose-side",
    match: "match-2",
    map: s.matches[1].games[0].map,
    team: "C",
    side: "CT",
  });
  run({
    type: "rounds",
    match: "match-2",
    map: s.matches[1].games[0].map,
    a: 13,
    b: 8,
  });
  s.revision = 0;
  s.audit = [];
  return s;
}
