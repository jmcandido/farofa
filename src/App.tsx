import {
  useEffect,
  useState,
  lazy,
  Suspense,
  type FormEvent,
  type ReactNode,
} from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  Home,
  Users,
  Swords,
  Map as MapIcon,
  BarChart3,
  Trophy,
  Monitor,
  Settings,
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  Shield,
  Flame,
  Check,
  Download,
  Upload,
  Maximize,
  Menu,
  X,
  Wifi,
  WifiOff,
  Database,
  CheckCircle2,
  AlertTriangle,
  Medal,
  Target,
} from "lucide-react";
import {
  initial,
  score,
  startingSides,
  standings,
  ranking,
  assignments,
  directFinalist,
  mvpReady,
  type State,
  type Match,
  type Command,
} from "../lib/domain";
import {
  watch,
  save,
  replace,
  type RecordState,
  type Environment,
} from "../lib/storage";
import { makeBackup, parseBackup, type Backup } from "../lib/backup";
import { Button } from "./ui";
import { TeamMark as Crest } from "./workflows/shared";
import MvpPending from "./workflows/MvpPending";
import PlayerMapStatistics from "./workflows/PlayerMapStatistics";
import Veto from "./workflows/VetoPanel";
import MatchControls from "./workflows/MatchResultPanel";
import * as Dialog from "@radix-ui/react-dialog";
const RankingChart = lazy(() => import("./RankingChart"));
const nav = [
  ["inicio", "Visão geral", Home],
  ["times", "Times e jogadores", Users],
  ["jogos", "Montar jogos", Swords],
  ["confrontos", "Confrontos", Swords],
  ["vetos", "Vetos de mapas", MapIcon],
  ["resultados", "Resultados", CheckCircle2],
  ["estatisticas", "KDA por mapa", BarChart3],
  ["mvp", "Ranking MVP", Medal],
  ["final", "Grande final", Trophy],
  ["mesas", "Mesas e PCs", Monitor],
  ["admin", "Administração", Settings],
] as const;
const fmt = (n: number) =>
  n.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
function Badge({
  children,
  tone = "",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
function Empty({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="empty">
      <Swords size={34} />
      <h3>{title}</h3>
      <p>{detail}</p>
    </div>
  );
}
function download(name: string, content: string, type = "application/json") {
  const u = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 5000);
}
function form(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<
    string,
    string
  >;
}
export default function App() {
  const [row, setRow] = useState<RecordState | null>(null),
    [environment, setEnvironment] = useState<Environment>("official"),
    [section, setSection] = useState(location.hash.slice(1) || "inicio"),
    [admin, setAdmin] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [menu, setMenu] = useState(false),
    [matchId, setMatchId] = useState(""),
    [online, setOnline] = useState(navigator.onLine),
    [reveal, setReveal] = useState(false),
    [count, setCount] = useState(3);
  const reduced = useReducedMotion();
  useEffect(() => {
    const fn = () => {
      setSection(location.hash.slice(1) || "inicio");
      setMenu(false);
    };
    window.addEventListener("hashchange", fn);
    return () => window.removeEventListener("hashchange", fn);
  }, []);
  useEffect(() => {
    return watch(environment, setRow, (cause) =>
      setError(
        `Não foi possível ler o armazenamento local (${cause.message}). Não limpe os dados do site; recupere um backup antes de trocar de perfil.`,
      ),
    );
  }, [environment]);
  useEffect(() => {
    const fn = () => setOnline(navigator.onLine);
    const update = () =>
      setNotice(
        "Uma atualização está disponível. Exporte um backup e reabra o aplicativo quando encerrar a operação atual.",
      );
    const failed = () =>
      setError(
        "Não foi possível preparar o modo offline. Mantenha o app aberto e tente novamente com conexão.",
      );
    window.addEventListener("online", fn);
    window.addEventListener("offline", fn);
    window.addEventListener("farofa-update", update);
    window.addEventListener("farofa-offline-error", failed);
    return () => {
      window.removeEventListener("online", fn);
      window.removeEventListener("offline", fn);
      window.removeEventListener("farofa-update", update);
      window.removeEventListener("farofa-offline-error", failed);
    };
  }, []);
  useEffect(() => {
    if (!reveal || count <= -2) return;
    const t = setTimeout(() => setCount((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [reveal, count]);
  const s = row?.state || initial(),
    current =
      s.matches.find((m) => m.id === matchId) ||
      s.matches.find((m) => !m.approved) ||
      s.matches.at(-1),
    rows = standings(s),
    ranks = ranking(s),
    team = (id: string) =>
      s.teams.find((t) => t.id === id)?.name || "A definir";
  async function act(command: Command) {
    if (!row || row.id !== environment || !admin || busy) return false;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await save(environment, row.state.revision, command);
      setRow(result);
      const mapName = s.maps.find((map) => map.id === command.map)?.name;
      setNotice(
        command.type === "rounds" || command.type === "correct-rounds"
          ? `${command.type === "correct-rounds" ? "Correção salva" : "Resultado salvo"} em ${mapName}: ${team(current!.a)} ${command.a} × ${command.b} ${team(current!.b)}.`
          : command.type === "choose-side"
            ? `${team(String(command.team))} começa de ${command.side} em ${mapName}.`
            : command.type === "lock"
              ? "Vetos confirmados. A série está pronta para registrar resultados."
              : command.type === "approve-series"
                ? "Série homologada. Exporte um backup antes de continuar."
                : command.type === "approve-map"
                  ? `Estatísticas de ${mapName} homologadas. Para atualizar o MVP, encerre e homologue a série.`
                  : command.type === "stat"
                    ? `${s.players.find((p) => p.id === command.player)?.name} • ${mapName}: K/D/A salvo.`
                    : "Operação salva.",
      );
      if (command.type === "reveal") {
        setCount(3);
        setReveal(true);
      }
      return true;
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Falha de gravação. Os dados anteriores foram preservados.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  }
  function backup() {
    if (!row) return;
    try {
      const b = makeBackup(row.state, environment),
        date = new Date(),
        stamp = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}-${String(date.getHours()).padStart(2, "0")}-${String(date.getMinutes()).padStart(2, "0")}`;
      download(
        `farofa-cs-2026-backup-${stamp}.json`,
        JSON.stringify(b, null, 2),
      );
      setNotice("Backup exportado. Guarde uma cópia em outro dispositivo.");
    } catch (e) {
      setError(String(e));
    }
  }
  function csv() {
    const q = (v: unknown) =>
      `"${String(v)
        .replace(/^[=+@\-]/, "'")
        .replaceAll('"', '""')}"`;
    const data = [
      [
        "Jogador",
        "Time",
        "Mapas",
        "Kills",
        "Deaths",
        "Assists",
        "KDA original",
        "KDA ajustado",
        "Elegível",
      ],
      ...ranks.map((p) => [
        p.name,
        team(p.team),
        p.n,
        p.k,
        p.d,
        p.a,
        p.raw,
        p.adjusted,
        p.eligible ? "Sim" : "Não",
      ]),
    ];
    download(
      `farofa-${environment}.csv`,
      "\uFEFF" + data.map((row) => row.map(q).join(";")).join("\r\n"),
      "text/csv;charset=utf-8",
    );
  }
  function card(title: string, subtitle: string) {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#101113";
    c.fillRect(0, 0, 1200, 630);
    c.fillStyle = "#ff6928";
    c.fillRect(60, 65, 80, 8);
    c.font = "bold 26px sans-serif";
    c.fillText("FAROFA CS 2026", 60, 125);
    c.fillStyle = "#ffffff";
    c.font = "bold 70px sans-serif";
    c.fillText(title.slice(0, 26), 60, 305);
    c.fillStyle = "#a9a9ae";
    c.font = "30px sans-serif";
    c.fillText(subtitle.slice(0, 70), 60, 390);
    c.fillStyle = "#ff6928";
    c.font = "22px sans-serif";
    c.fillText(
      environment === "demo"
        ? "DEMONSTRAÇÃO • RESULTADOS FICTÍCIOS"
        : "CAMPEONATO OFICIAL",
      60,
      540,
    );
    const a = document.createElement("a");
    a.download = "farofa-cs-2026-card.png";
    a.href = canvas.toDataURL();
    a.click();
  }
  const matchCard = (m: Match) => {
    const p = score(m);
    return (
      <div className="scoreboard" key={m.id}>
        <div className="score-meta">
          <Badge tone={p.winner ? "muted" : "live"}>
            {p.winner ? "ENCERRADO" : "EM ANDAMENTO"}
          </Badge>
          <span>
            {
              {
                final: "GRANDE FINAL",
                qualifier: "CLASSIFICATÓRIA",
                playoff: "REPESCAGEM",
                tiebreak: "DESEMPATE",
              }[m.phase]
            }{" "}
            • MD5
          </span>
        </div>
        <div className="versus">
          <div>
            <Crest id={m.a} s={s} />
            <strong>{team(m.a)}</strong>
          </div>
          <div className="score">
            <b>{p.a}</b>
            <span>:</span>
            <b>{p.b}</b>
          </div>
          <div>
            <Crest id={m.b} s={s} />
            <strong>{team(m.b)}</strong>
          </div>
        </div>
        <div className="map-strip">
          {m.games.map((g, i) => (
            <div key={g.map} className={g.a !== null ? "played" : ""}>
              <small>{i === 4 ? "DECIDER" : `MAPA ${i + 1}`}</small>
              <b>{s.maps.find((x) => x.id === g.map)?.name}</b>
              {startingSides(m, g.map) && (
                <small className="map-sides">
                  CT: {team(startingSides(m, g.map)!.ct)}
                  <br />
                  TR: {team(startingSides(m, g.map)!.tr)}
                </small>
              )}
              <span>
                {g.a === null
                  ? p.winner
                    ? "Não disputado"
                    : "Aguardando"
                  : `${g.a} : ${g.b}`}
              </span>
            </div>
          ))}
        </div>
        {!m.games.length && (
          <p className="center muted">Aguardando vetos de mapas</p>
        )}
        {p.winner && (
          <motion.div
            className="series-winner"
            initial={{ opacity: 0, y: reduced ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Trophy size={16} />
            {team(p.winner)} venceu a série por {Math.max(p.a, p.b)}–
            {Math.min(p.a, p.b)}
          </motion.div>
        )}
        <div className="score-footer">
          <span>
            <span className="dot" />{" "}
            {m.approved
              ? "Resultado homologado"
              : p.winner
                ? "Homologação pendente"
                : "Primeira equipe a vencer 3 mapas"}
          </span>
          <a href="#confrontos" onClick={() => setMatchId(m.id)}>
            Detalhes do confronto <ArrowRight size={15} />
          </a>
        </div>
      </div>
    );
  };
  return (
    <div className="shell">
      <aside className={menu ? "sidebar open" : "sidebar"}>
        <a href="#inicio" className="brand">
          <span className="brand-icon">
            <Flame fill="currentColor" />
          </span>
          <span>
            FAROFA<span>CS 2026</span>
          </span>
          <button
            className="mobile close"
            aria-label="Fechar menu"
            onClick={() => setMenu(false)}
          >
            <X />
          </button>
        </a>
        <div className="edition">
          CAMPEONATO PRESENCIAL <span>01</span>
        </div>
        <div className="nav-caption">CENTRAL DO CAMPEONATO</div>
        <nav>
          {nav.map(([id, name, Icon]) => (
            <a
              href={`#${id}`}
              key={id}
              className={section === id ? "active" : ""}
            >
              <Icon size={18} />
              {name}
              {id === "final" && <span className="nav-star">✦</span>}
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="lan">
            <span className="dot" /> LAN PARTY, DO NOSSO JEITO.
          </div>
          <p>
            Um campeonato.
            <br />
            Muita história pra contar.
          </p>
          <span className="version">
            FAROFA CS 2026 <span>v1.0</span>
          </span>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <button
            className="mobile"
            aria-label="Abrir menu"
            onClick={() => setMenu(!menu)}
          >
            <Menu />
          </button>
          <div className="breadcrumb">
            Campeonato <ChevronRight size={13} />
            <b>{nav.find((x) => x[0] === section)?.[1] || "Visão geral"}</b>
          </div>
          <div className="top-actions">
            <span className="connection">
              {online ? <Wifi size={14} /> : <WifiOff size={14} />}{" "}
              {online ? "Local" : "Offline"}
            </span>
            <button
              className="fullscreen"
              aria-label="Alternar tela cheia"
              onClick={() => {
                if (document.fullscreenElement) document.exitFullscreen();
                else
                  document.documentElement
                    .requestFullscreen()
                    .catch(() =>
                      setError("Tela cheia indisponível neste navegador."),
                    );
              }}
            >
              <Maximize size={17} />
            </button>
            <Button
              variant="outline"
              onClick={() => {
                setSection("admin");
                location.hash = "admin";
              }}
            >
              <Shield size={14} /> {admin ? "Organização" : "Área admin"}
            </Button>
          </div>
        </header>
        <main>
          <div className="environment">
            <span>
              <Database size={13} />
              {environment === "demo"
                ? "DEMONSTRAÇÃO • dados fictícios, separados dos oficiais"
                : "DADOS OFICIAIS • armazenamento neste navegador"}
            </span>
            <select
              aria-label="Ambiente de dados"
              value={environment}
              onChange={(e) => {
                setRow(null);
                setEnvironment(e.target.value as Environment);
                setMatchId("");
                setError("");
                setNotice("");
              }}
            >
              <option value="official">Campeonato oficial</option>
              <option value="demo">Explorar demonstração</option>
            </select>
          </div>
          {error && (
            <div role="alert" className="alert error">
              <AlertTriangle size={18} />
              {error}
              <button aria-label="Fechar erro" onClick={() => setError("")}>
                <X size={16} />
              </button>
            </div>
          )}
          {notice && (
            <div role="status" className="alert success">
              <Check size={17} />
              {notice}
              <button aria-label="Fechar aviso" onClick={() => setNotice("")}>
                <X size={16} />
              </button>
            </div>
          )}
          {!row ? (
            <Empty
              title="Carregando campeonato"
              detail="Lendo os dados salvos neste navegador…"
            />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={section}
                initial={{ opacity: 0, y: reduced ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {section === "inicio" && (
                  <>
                    <div className="hero">
                      <div className="hero-content">
                        <Badge tone="orange">
                          <span className="dot" /> A NOSSA LAN. O NOSSO
                          CAMPEONATO.
                        </Badge>
                        <h1>
                          FAROFA{" "}
                          <span>
                            CS 2026<span className="hero-period">.</span>
                          </span>
                        </h1>
                        <p>
                          A resenha é garantida.
                          <br />A vitória precisa ser conquistada.
                        </p>
                        <div className="hero-buttons">
                          <Button asChild>
                            <a href="#confrontos">
                              Acompanhar confrontos <ArrowUpRight size={17} />
                            </a>
                          </Button>
                          <a href="#times">
                            Conheça os times <ArrowRight size={16} />
                          </a>
                        </div>
                        <div className="hero-meta">
                          <span>
                            <Users size={14} /> 3 TIMES
                          </span>
                          <span>
                            <Target size={14} /> 15 JOGADORES
                          </span>
                          <span>
                            <Swords size={14} /> SÉRIES MD5
                          </span>
                        </div>
                      </div>
                      <div className="hero-art" aria-hidden="true">
                        <div className="art-orbit" />
                        <div className="art-mark">
                          <Shield />
                          <Flame />
                        </div>
                        <span className="art-number">26</span>
                        <div className="art-label">
                          COUNTER-STRIKE 2<span>FAROFA CHAMPIONSHIP</span>
                        </div>
                      </div>
                    </div>
                    <div className="metrics">
                      {[
                        [
                          Users,
                          "Times na disputa",
                          "03",
                          "Cinco jogadores. Um objetivo.",
                        ],
                        [
                          Swords,
                          "Formato das séries",
                          "MD5",
                          "Quem vence 3 mapas, leva.",
                        ],
                        [
                          MapIcon,
                          "Mapas no pool",
                          "07",
                          "Estratégia começa no veto.",
                        ],
                        [
                          Trophy,
                          "Um só campeão",
                          "01",
                          "A glória fica pra história.",
                        ],
                      ].map(([Icon, title, value, detail]) => {
                        const I = Icon as typeof Users;
                        return (
                          <div className="metric" key={String(title)}>
                            <div>
                              <span>{String(title)}</span>
                              <I size={18} />
                            </div>
                            <strong>{String(value)}</strong>
                            <small>{String(detail)}</small>
                          </div>
                        );
                      })}
                    </div>
                    <div className="dashboard-grid">
                      <section>
                        <div className="section-title">
                          <h2>
                            <span className="orange-line" /> No servidor
                          </h2>
                          <a href="#confrontos">
                            Todos os confrontos <ArrowUpRight size={14} />
                          </a>
                        </div>
                        {current ? (
                          matchCard(current)
                        ) : (
                          <Empty
                            title="O primeiro confronto está chegando"
                            detail="A organização escolhe os times e a ordem dos jogos em Montar jogos."
                          />
                        )}
                        <div className="section-title lower">
                          <h2>Os protagonistas</h2>
                          <a href="#times">
                            Ver elencos <ArrowUpRight size={14} />
                          </a>
                        </div>
                        <div className="team-mini-grid">
                          {s.teams.map((t) => (
                            <a className="team-mini" href="#times" key={t.id}>
                              <Crest id={t.id} s={s} small />
                              <div>
                                <b>{t.name}</b>
                                <small>5 jogadores</small>
                              </div>
                              <ChevronRight size={15} />
                            </a>
                          ))}
                        </div>
                      </section>
                      <section>
                        <div className="section-title">
                          <h2>Classificação</h2>
                          <Badge>FASE INICIAL</Badge>
                        </div>
                        <div className="panel compact">
                          <div className="standing-head">
                            <span>EQUIPE</span>
                            <span>V</span>
                            <span>D</span>
                            <span>SM</span>
                          </div>
                          {rows.map((t, i) => (
                            <div className="standing-row" key={t.id}>
                              <span className="standing-team">
                                <small>{String(i + 1).padStart(2, "0")}</small>
                                <Crest id={t.id} s={s} small />
                                <b>{t.name}</b>
                              </span>
                              <b className="orange">{t.w}</b>
                              <span>{t.l}</span>
                              <span>
                                {t.balance > 0 ? "+" : ""}
                                {t.balance}
                              </span>
                            </div>
                          ))}
                          <p className="standing-note">
                            Vitórias por série • saldo de mapas
                            <br />
                            {directFinalist(s)
                              ? `${team(directFinalist(s)!)} garantiu a vaga direta.`
                              : "Duas vitórias em séries para buscar a final."}
                          </p>
                        </div>
                        <div className="mvp-teaser">
                          <div className="section-title">
                            <h2>
                              <Medal size={18} /> Corrida pelo MVP
                            </h2>
                            <Badge tone="orange">+10% NA FINAL</Badge>
                          </div>
                          {ranks.some((p) => p.n) ? (
                            ranks
                              .filter((p) => p.n)
                              .slice(0, 3)
                              .map((p, i) => (
                                <div className="mvp-row" key={p.id}>
                                  <span
                                    className={i === 0 ? "first-place" : ""}
                                  >
                                    {i + 1}
                                  </span>
                                  <div>
                                    <b>{p.name}</b>
                                    <small>
                                      {team(p.team)} • {p.n} mapas
                                    </small>
                                  </div>
                                  <strong>
                                    {fmt(p.adjusted)}
                                    <small>KDA MÉDIO</small>
                                  </strong>
                                </div>
                              ))
                          ) : (
                            <p className="muted">
                              O ranking começa após a homologação dos primeiros
                              mapas e séries.
                            </p>
                          )}
                          <a href="#mvp">
                            Ranking completo <ArrowRight size={15} />
                          </a>
                        </div>
                      </section>
                    </div>
                  </>
                )}
                {section === "times" && (
                  <>
                    <PageTitle
                      eyebrow="OS PROTAGONISTAS"
                      title="Três times. Uma taça."
                      description="Quinze jogadores, rivalidade na medida e muita história no servidor."
                    />
                    <div className="team-grid">
                      {s.teams.map((t) => {
                        const st = rows.find((x) => x.id === t.id)!;
                        return (
                          <div
                            className="panel team-card"
                            key={t.id}
                            style={{ "--team": t.color } as React.CSSProperties}
                          >
                            <div className="team-card-head">
                              <Crest id={t.id} s={s} />
                              <Badge>ELENCO COMPLETO</Badge>
                            </div>
                            <h2>{t.name}</h2>
                            <div className="team-numbers">
                              <span>
                                <b>{st.w}</b>Vitórias
                              </span>
                              <span>
                                <b>{st.l}</b>Derrotas
                              </span>
                              <span>
                                <b>
                                  {st.mw}–{st.ml}
                                </b>
                                Mapas
                              </span>
                            </div>
                            {s.players
                              .filter((p) => p.team === t.id)
                              .map((p) => (
                                <div className="player" key={p.id}>
                                  <span className="avatar">
                                    {p.photo ? (
                                      <img src={p.photo} alt="" />
                                    ) : (
                                      p.name.slice(0, 2).toUpperCase()
                                    )}
                                  </span>
                                  <b>{p.name}</b>
                                  <span className="pc-indicator">
                                    <Monitor size={13} />
                                    {p.pc ? "PC próprio" : "PC cedido"}
                                  </span>
                                </div>
                              ))}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
                {["jogos", "sorteio"].includes(section) && (
                  <Schedule
                    s={s}
                    admin={admin}
                    busy={busy}
                    act={act}
                    onSelect={setMatchId}
                  />
                )}
                {["confrontos", "vetos", "resultados"].includes(section) && (
                  <>
                    <PageTitle
                      eyebrow="CADA MAPA CONTA"
                      title={
                        section === "vetos"
                          ? "A estratégia começa aqui."
                          : section === "resultados"
                            ? "O que ficou no placar."
                            : admin
                              ? "Registrar partida."
                              : "Caminho até a taça."
                      }
                      description={
                        section === "confrontos" && admin
                          ? "Registre o placar, preencha os jogadores e siga para o próximo mapa."
                          : "Séries melhor de cinco. Três mapas vencidos para conquistar a vitória."
                      }
                    />
                    {s.matches.length > 0 && (
                      <div className="match-selector">
                        <label htmlFor="match-choice">Confronto</label>
                        <select
                          id="match-choice"
                          value={current?.id || ""}
                          onChange={(e) => setMatchId(e.target.value)}
                        >
                          {s.matches.map((m) => (
                            <option key={m.id} value={m.id}>
                              {team(m.a)} × {team(m.b)} •{" "}
                              {
                                {
                                  qualifier: "Classificatória",
                                  playoff: "Repescagem",
                                  tiebreak: "Desempate",
                                  final: "Grande final",
                                }[m.phase]
                              }
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    {current ? (
                      <>
                        {section === "resultados"
                          ? s.matches.map(matchCard)
                          : section === "vetos" ||
                              (section === "confrontos" && admin)
                            ? null
                            : matchCard(current)}
                        {section === "confrontos" && (
                          <>
                            {admin && (
                              <MatchControls
                                key={`${environment}-${current.id}`}
                                s={s}
                                m={current}
                                act={act}
                                busy={busy}
                              />
                            )}
                            {admin ? (
                              <details className="panel simple-history">
                                <summary>Ver chaveamento</summary>
                                <Bracket s={s} team={team} />
                              </details>
                            ) : (
                              <Bracket s={s} team={team} />
                            )}
                          </>
                        )}
                        {section === "vetos" && (
                          <Veto
                            key={`${environment}-${current.id}`}
                            s={s}
                            m={current}
                            admin={admin}
                            act={act}
                            busy={busy}
                          />
                        )}
                      </>
                    ) : (
                      <Empty
                        title="Monte o primeiro jogo"
                        detail="Escolha os dois times e a fase do confronto em Montar jogos."
                      />
                    )}
                    {admin && section === "confrontos" && (
                      <div className="workflow-manage-link">
                        <a href="#jogos">
                          Montar e organizar outros jogos{" "}
                          <ArrowRight size={14} />
                        </a>
                      </div>
                    )}
                  </>
                )}
                {section === "estatisticas" && (
                  <>
                    <PageTitle
                      eyebrow="LANÇAMENTO INDIVIDUAL"
                      title="KDA por mapa."
                      description="Escolha o confronto e o mapa. Insira kills, deaths e assists de cada jogador; o KDA é calculado automaticamente."
                    />
                    <PlayerMapStatistics
                      key={environment}
                      s={s}
                      m={current}
                      act={act}
                      busy={busy}
                      admin={admin}
                      onEnable={() => setAdmin(true)}
                      onMatch={setMatchId}
                    />
                  </>
                )}
                {section === "mvp" && (
                  <>
                    <PageTitle
                      eyebrow={
                        section === "mvp"
                          ? "CONSISTÊNCIA VALE OURO"
                          : "ALÉM DO PLACAR"
                      }
                      title={
                        section === "mvp"
                          ? "A corrida pelo MVP."
                          : "Cada jogador, cada mapa."
                      }
                      description="Média aritmética dos KDAs por mapa. A grande final acrescenta 10% apenas aos mapas disputados nela."
                    />
                    <div className="toolbar">
                      <Button asChild>
                        <a href="#estatisticas">
                          Lançar K/D/A por mapa <ArrowRight size={16} />
                        </a>
                      </Button>
                    </div>
                    <MvpPending s={s} onMatch={setMatchId} />
                    <div className="panel table-wrap">
                      <table>
                        <thead>
                          <tr>
                            {[
                              "#",
                              "JOGADOR",
                              "TIME",
                              "MAPAS",
                              "K",
                              "D",
                              "A",
                              "KDA ORIGINAL",
                              "BÔNUS MÉDIO",
                              "KDA AJUSTADO",
                              "SITUAÇÃO",
                            ].map((x) => (
                              <th key={x}>{x}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {ranks.map((p) => (
                            <tr key={p.id}>
                              <td>
                                {p.eligible
                                  ? String(p.position).padStart(2, "0")
                                  : "—"}
                              </td>
                              <td>
                                <b>{p.name}</b>
                              </td>
                              <td>{team(p.team)}</td>
                              <td>{p.n}</td>
                              <td>{p.k}</td>
                              <td>{p.d}</td>
                              <td>{p.a}</td>
                              <td>
                                {p.eligible || p.n === 0
                                  ? fmt(p.raw)
                                  : "Pendente"}
                              </td>
                              <td>+{fmt(p.adjusted - p.raw)}</td>
                              <td className="orange">
                                <b>
                                  {p.eligible || p.n === 0
                                    ? fmt(p.adjusted)
                                    : "Pendente"}
                                </b>
                              </td>
                              <td>
                                <Badge tone={p.eligible ? "orange" : "muted"}>
                                  {p.incomplete
                                    ? "DADOS INCOMPLETOS"
                                    : p.eligible
                                      ? "ELEGÍVEL"
                                      : "AGUARDANDO"}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="help">
                      Apenas estatísticas homologadas em séries homologadas
                      pontuam. Zero mortes:{" "}
                      {s.rules.zero === null
                        ? "regra pendente"
                        : `KDA definido em ${s.rules.zero}`}
                      . Mínimo: {s.rules.minimum} mapas. Desempate:{" "}
                      {s.rules.mvp === "none"
                        ? "não definido"
                        : s.rules.mvp === "kills"
                          ? "mais kills"
                          : "menos deaths"}
                      . Empates exatos permanecem empatados.
                    </p>
                    <div className="panel chart">
                      <h2>KDA médio ajustado</h2>
                      <Suspense
                        fallback={<p className="muted">Carregando gráfico…</p>}
                      >
                        <RankingChart
                          data={ranks.filter((p) => p.n).slice(0, 10)}
                        />
                      </Suspense>
                    </div>
                    {admin && (
                      <>
                        <div className="toolbar">
                          <Button variant="outline" onClick={csv}>
                            <Download size={16} /> Exportar CSV
                          </Button>
                        </div>
                      </>
                    )}
                  </>
                )}
                {section === "mesas" && (
                  <>
                    <PageTitle
                      eyebrow="TODO MUNDO NO SEU LUGAR"
                      title="Mesas e PCs."
                      description="Os computadores ficam fixos. A distribuição se mantém em qualquer ordem de confronto, inclusive na final."
                    />
                    <Seating s={s} />
                  </>
                )}
                {section === "final" && (
                  <>
                    <div className="final-hero">
                      <Trophy size={52} />
                      <Badge tone="orange">A ÚLTIMA SÉRIE</Badge>
                      <h1>
                        GRANDE <span>FINAL.</span>
                      </h1>
                      <p>Dois times. Cinco mapas. Uma história pra contar.</p>
                    </div>
                    {s.matches.find((m) => m.phase === "final") ? (
                      matchCard(s.matches.find((m) => m.phase === "final")!)
                    ) : (
                      <Empty
                        title="As vagas ainda estão em disputa"
                        detail="A equipe com duas vitórias em séries busca a vaga direta; os outros dois times disputam a segunda vaga."
                      />
                    )}
                    <Bracket s={s} team={team} />
                    {s.matches.find(
                      (m) => m.phase === "final" && m.approved,
                    ) && (
                      <div className="panel winner">
                        <Trophy size={36} />
                        <h2>
                          {team(
                            score(
                              s.matches.find(
                                (m) => m.phase === "final" && m.approved,
                              )!,
                            ).winner!,
                          )}{" "}
                          É CAMPEÃO!
                        </h2>
                        <Button
                          onClick={() =>
                            card(
                              `${team(score(s.matches.find((m) => m.phase === "final" && m.approved)!).winner!)} CAMPEÃO`,
                              "CAMPEÃO DA FAROFA CS 2026",
                            )
                          }
                        >
                          <Download size={16} /> Baixar card do campeão
                        </Button>
                      </div>
                    )}
                    <div className="panel">
                      <h2>Premiação individual</h2>
                      <p>
                        Homologue a final e todas as estatísticas antes da
                        revelação oficial.
                      </p>
                      {admin && (
                        <Button
                          disabled={!mvpReady(s) || busy}
                          onClick={() => act({ type: "reveal" })}
                        >
                          <Medal size={17} /> REVELAR MVP DA FAROFA 2026
                        </Button>
                      )}
                      {s.revealed && (
                        <>
                          <h3>
                            {ranks.find((p) => p.eligible)?.name} • MVP DA
                            FAROFA CS 2026
                          </h3>
                          <Button
                            variant="outline"
                            onClick={() => {
                              const p = ranks.find((p) => p.eligible)!;
                              card(
                                p.name,
                                `${team(p.team)} • KDA ${fmt(p.adjusted)} • MVP DA FAROFA CS 2026`,
                              );
                            }}
                          >
                            <Download size={16} /> Baixar card do MVP
                          </Button>
                        </>
                      )}
                    </div>
                    <div className="panel">
                      <h2>Histórico dos confrontos</h2>
                      {s.matches
                        .filter((m) => score(m).winner)
                        .map((m) => (
                          <p key={m.id}>
                            {team(m.a)} {score(m).a} × {score(m).b} {team(m.b)}{" "}
                            • {m.approved ? "Homologado" : "Pendente"}
                          </p>
                        ))}
                    </div>
                  </>
                )}
                {section === "admin" && (
                  <>
                    <PageTitle
                      eyebrow="NO CONTROLE DO CAMPEONATO"
                      title="Central da organização."
                      description="Gerenciamento local, sem contas ou servidores. O modo de organização evita edições acidentais; não é uma barreira de autenticação."
                    />
                    <div className="panel admin-toggle">
                      <div>
                        <h2>
                          {admin
                            ? "Modo organização ativo"
                            : "Modo espectador ativo"}
                        </h2>
                        <p>
                          Dados disponíveis somente neste navegador e perfil.
                          Para usar outro dispositivo, restaure um backup.
                        </p>
                      </div>
                      <Button
                        variant={admin ? "outline" : "default"}
                        onClick={() => setAdmin(!admin)}
                      >
                        <Shield size={16} />
                        {admin
                          ? "Voltar ao modo espectador"
                          : "Ativar modo organização"}
                      </Button>
                    </div>
                    {admin && (
                      <>
                        <div className="save-state">
                          <CheckCircle2 size={17} />
                          <div>
                            <b>Dados salvos localmente</b>
                            <span>
                              Último salvamento:{" "}
                              {new Date(row.savedAt).toLocaleString("pt-BR")}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            onClick={async () => {
                              try {
                                const ok = await navigator.storage?.persist?.();
                                setNotice(
                                  ok
                                    ? "Armazenamento persistente concedido. Continue exportando backups."
                                    : "O navegador não concedeu persistência. Mantenha backups frequentes.",
                                );
                              } catch {
                                setError(
                                  "Não foi possível solicitar armazenamento persistente.",
                                );
                              }
                            }}
                          >
                            Solicitar persistência <Database size={14} />
                          </Button>
                        </div>
                        <BackupPanel
                          environment={environment}
                          row={row}
                          backup={backup}
                          onReplace={async (b, preserve) => {
                            setBusy(true);
                            try {
                              const next = await replace(
                                environment,
                                row.state.revision,
                                b,
                                preserve,
                              );
                              setRow(next);
                              setMatchId("");
                              setNotice(
                                b
                                  ? "Backup restaurado. Ranking e classificação recalculados."
                                  : "Campeonato zerado conforme a opção confirmada.",
                              );
                            } catch (e) {
                              setError(
                                e instanceof Error
                                  ? e.message
                                  : "Falha ao restaurar.",
                              );
                            } finally {
                              setBusy(false);
                            }
                          }}
                          busy={busy}
                        />
                        <Configuration s={s} act={act} busy={busy} />
                        <div className="panel">
                          <h2>Histórico de alterações</h2>
                          <div className="audit">
                            {s.audit.length ? (
                              s.audit.map((a, i) => (
                                <div key={i}>
                                  <time>
                                    {new Date(a.at).toLocaleString("pt-BR")}
                                  </time>
                                  <code>{a.action}</code>
                                </div>
                              ))
                            ) : (
                              <p className="muted">
                                Nenhuma alteração administrativa neste ambiente.
                              </p>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          )}
          <footer>
            <span>
              <Flame size={14} /> FAROFA CS 2026
            </span>
            <p>Competição no servidor. Resenha fora dele.</p>
            <span>
              <span className="dot" /> FEITO PRA NOSSA GALERA
            </span>
          </footer>
        </main>
      </div>
      <Dialog.Root open={reveal} onOpenChange={setReveal}>
        <Dialog.Portal>
          <Dialog.Content className="reveal" aria-describedby={undefined}>
            <Dialog.Title className="sr-only">Revelação do MVP</Dialog.Title>
            <button
              className="reveal-close"
              onClick={() => setReveal(false)}
              aria-label="Fechar premiação"
            >
              <X />
            </button>
            <Medal size={64} />
            {count > 0 ? (
              <>
                <span>OS MELHORES DO CAMPEONATO</span>
                <h1>{count}</h1>
                <div className="podium-preview">
                  {ranks
                    .filter((p) => p.eligible)
                    .slice(0, 3)
                    .map((p) => (
                      <span key={p.id}>{p.name}</span>
                    ))}
                </div>
              </>
            ) : count > -2 ? (
              <motion.div
                key={count}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Badge tone="orange">
                  {count === 0 ? "TERCEIRO COLOCADO" : "SEGUNDO COLOCADO"}
                </Badge>
                <h1>
                  {ranks.filter((p) => p.eligible)[count === 0 ? 2 : 1]?.name ||
                    "Sem elegível"}
                </h1>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: reduced ? 1 : 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Badge tone="orange">MVP DA FAROFA CS 2026</Badge>
                <div className="podium-preview">
                  {ranks
                    .filter((p) => p.eligible)
                    .slice(1, 3)
                    .reverse()
                    .map((p, i) => (
                      <span key={p.id}>
                        {3 - i}º {p.name} · {fmt(p.adjusted)}
                      </span>
                    ))}
                </div>
                <h1>{ranks.find((p) => p.eligible)?.name}</h1>
                <p>
                  {team(ranks.find((p) => p.eligible)!.team)} • KDA{" "}
                  {fmt(ranks.find((p) => p.eligible)!.adjusted)}
                </p>
              </motion.div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
function PageTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-title">
      <span>{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
type ActionProps = {
  s: State;
  act: (c: Command) => Promise<boolean>;
  busy: boolean;
};
function Schedule({
  s,
  admin,
  act,
  busy,
  onSelect,
}: ActionProps & { admin: boolean; onSelect: (id: string) => void }) {
  const name = (id: string) => s.teams.find((t) => t.id === id)?.name;
  return (
    <>
      <PageTitle
        eyebrow="VOCÊ DEFINE OS CONFRONTOS"
        title="Monte os jogos do seu jeito."
        description="Escolha os dois times de cada jogo, organize a ordem e defina a fase. Tudo é salvo automaticamente neste navegador."
      />
      {admin ? (
        <CreateMatch s={s} act={act} busy={busy} />
      ) : (
        <p className="help">
          Ative o modo organização em Administração para montar os jogos.
        </p>
      )}
      <div className="panel">
        <h2>Ordem dos jogos</h2>
        {!s.matches.length ? (
          <Empty
            title="Nenhum jogo montado"
            detail="A organização escolhe os participantes do primeiro confronto."
          />
        ) : (
          s.matches.map((m, i) => (
            <div className="scheduled-game" key={m.id}>
              <div className="scheduled-head">
                <span className="badge">JOGO {i + 1}</span>
                <b>
                  {name(m.a)} × {name(m.b)}
                </b>
                <Badge tone={m.approved ? "orange" : "muted"}>
                  {m.approved
                    ? "HOMOLOGADO"
                    : m.veto.length
                      ? "INICIADO"
                      : "AGENDADO"}
                </Badge>
              </div>
              <p>
                {
                  {
                    qualifier: "Classificatória",
                    tiebreak: "Desempate",
                    playoff: "Repescagem",
                    final: "Grande final",
                  }[m.phase]
                }{" "}
                • MD5 • {m.id}
              </p>
              <div className="toolbar">
                <a
                  className="button outline"
                  href="#confrontos"
                  onClick={() => onSelect(m.id)}
                >
                  Abrir confrontos <ArrowRight size={14} />
                </a>
                {admin && (
                  <>
                    <Button
                      variant="outline"
                      disabled={
                        busy ||
                        !!m.veto.length ||
                        i === 0 ||
                        !!s.matches[i - 1]?.veto.length
                      }
                      onClick={() =>
                        act({
                          type: "move-match",
                          match: m.id,
                          direction: "up",
                        })
                      }
                    >
                      ↑ Subir
                    </Button>
                    <Button
                      variant="outline"
                      disabled={
                        busy ||
                        !!m.veto.length ||
                        i === s.matches.length - 1 ||
                        !!s.matches[i + 1]?.veto.length
                      }
                      onClick={() =>
                        act({
                          type: "move-match",
                          match: m.id,
                          direction: "down",
                        })
                      }
                    >
                      ↓ Descer
                    </Button>
                    <Button
                      variant="destructive"
                      disabled={busy || m.games.some((g) => g.a !== null)}
                      onClick={() => {
                        if (
                          confirm(
                            "Remover este jogo e seus vetos? Só jogos sem resultados podem ser removidos.",
                          )
                        )
                          act({ type: "delete-match", match: m.id });
                      }}
                    >
                      Remover jogo
                    </Button>
                  </>
                )}
              </div>
              {admin && m.phase === "qualifier" && !m.veto.length && (
                <details>
                  <summary>Editar os participantes</summary>
                  <form
                    className="inline-form"
                    onSubmit={(e) => {
                      const f = form(e);
                      act({ type: "edit-match", match: m.id, ...f });
                    }}
                  >
                    <label>
                      Equipe 1
                      <select name="a" defaultValue={m.a}>
                        {s.teams.map((t) => (
                          <option value={t.id} key={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Equipe 2
                      <select name="b" defaultValue={m.b}>
                        {s.teams.map((t) => (
                          <option value={t.id} key={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <Button disabled={busy}>Salvar participantes</Button>
                  </form>
                </details>
              )}
            </div>
          ))
        )}
      </div>
    </>
  );
}
function Bracket({ s, team }: { s: State; team: (id: string) => string }) {
  const direct = directFinalist(s),
    playoff = s.matches.find((m) => m.phase === "playoff"),
    final = s.matches.find((m) => m.phase === "final");
  return (
    <div className="panel bracket">
      <h2>O caminho até a final</h2>
      <div className="bracket-flow">
        <div>
          <small>01 / CLASSIFICATÓRIA</small>
          <b>
            {s.draw.length
              ? `${team(s.draw[0])} × ${team(s.draw[1])}`
              : "Aguardando montagem dos jogos"}
          </b>
          <span>Próximos jogos definidos pela organização</span>
        </div>
        <ArrowRight />
        <div>
          <small>02 / DUAS VITÓRIAS</small>
          <b>{direct ? team(direct) : "Vaga direta em disputa"}</b>
          <span>
            {playoff
              ? `${team(playoff.a)} × ${team(playoff.b)}`
              : "Outros dois disputam a repescagem"}
          </span>
        </div>
        <ArrowRight />
        <div>
          <small>03 / GRANDE FINAL</small>
          <b>
            {final
              ? `${team(final.a)} × ${team(final.b)}`
              : "Dois finalistas. Uma taça."}
          </b>
          <span>
            {final?.approved
              ? `Campeão: ${team(score(final).winner!)}`
              : "Melhor de cinco mapas"}
          </span>
        </div>
      </div>
    </div>
  );
}
function CreateMatch({ s, act, busy }: ActionProps) {
  return (
    <div className="panel">
      <h2>Próximo confronto</h2>
      <p>
        Você escolhe os participantes e a fase. Pode montar os jogos
        classificatórios antecipadamente. A final exige vaga direta e repescagem
        homologada.
      </p>
      <form
        className="inline-form"
        onSubmit={(e) => {
          const f = form(e);
          act({ type: "match", ...f });
        }}
      >
        <label>
          Equipe 1
          <select name="a">
            {s.teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Equipe 2
          <select name="b" defaultValue="B">
            {s.teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Fase
          <select name="phase">
            <option value="qualifier">Classificatória</option>
            <option value="tiebreak">Desempate</option>
            <option value="playoff">Repescagem</option>
            <option value="final">Grande final</option>
          </select>
        </label>
        <Button disabled={busy}>Criar confronto</Button>
      </form>
      <p className="help">
        Empates sem critério não geram classificação automática. Defina
        critérios antes do início dos vetos; partidas de desempate são
        registradas separadamente.
      </p>
    </div>
  );
}
function Seating({ s }: { s: State }) {
  const [pair, setPair] = useState("AB");
  return (
    <>
      <label className="first-ban">
        Confronto
        <select value={pair} onChange={(e) => setPair(e.target.value)}>
          {["AB", "BC", "AC"].map((p) => (
            <option key={p} value={p}>
              {s.teams.find((t) => t.id === p[0])?.name} ×{" "}
              {s.teams.find((t) => t.id === p[1])?.name}
            </option>
          ))}
        </select>
      </label>
      {assignments(pair[0], pair[1]).map((row, i) => (
        <div className="panel seating" key={i}>
          <div className="section-title">
            <h2>MESA {i + 1}</h2>
            <Badge>COMPUTADORES FIXOS</Badge>
          </div>
          <div className="seats">
            {row.map((a, j) => (
              <div key={a.pc}>
                <span className="seat-number">0{j + 1}</span>
                <Monitor size={48} />
                <b>PC {a.pc}</b>
                <ArrowRight size={13} />
                <span>{s.players.find((p) => p.id === a.player)?.name}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
function BackupPanel({
  environment,
  row,
  backup,
  onReplace,
  busy,
}: {
  environment: Environment;
  row: RecordState;
  backup: () => void;
  onReplace: (b: Backup | null, preserve?: boolean) => Promise<void>;
  busy: boolean;
}) {
  const [candidate, setCandidate] = useState<Backup | null>(null),
    [error, setError] = useState("");
  return (
    <div className="panel backup-panel">
      <div className="section-title">
        <h2>
          <Shield size={20} /> BACKUP E SEGURANÇA
        </h2>
        <Badge tone="orange">LOCAL E OFFLINE</Badge>
      </div>
      <p>
        Exporte um backup ao final de cada série MD5 e antes da grande final.
        Limpar os dados do site, usar navegação privada, trocar de navegador ou
        uma falha no dispositivo pode causar perda de dados.
      </p>
      <div className="toolbar">
        <Button onClick={backup}>
          <Download size={17} /> EXPORTAR BACKUP
        </Button>
        <label className="button outline file-button">
          <Upload size={17} /> RESTAURAR BACKUP
          <input
            type="file"
            accept="application/json,.json"
            onChange={async (e) => {
              try {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 15000000) throw Error("Arquivo excede 15 MB");
                const b = parseBackup(await file.text());
                if (b.environment !== environment)
                  throw Error(
                    `Este backup pertence ao ambiente ${b.environment === "demo" ? "demonstração" : "oficial"}. Troque de ambiente antes de importar.`,
                  );
                setCandidate(b);
                setError("");
              } catch (e) {
                setError(e instanceof Error ? e.message : "Arquivo inválido");
                setCandidate(null);
              }
              e.target.value = "";
            }}
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="error-text">
          {error}
        </p>
      )}
      {candidate && (
        <div className="restore-summary">
          <h3>Revise antes de restaurar</h3>
          <p>
            {candidate.state.teams.length} times •{" "}
            {candidate.state.players.length} jogadores •{" "}
            {candidate.state.matches.length} confrontos •{" "}
            {candidate.state.stats.length} estatísticas
          </p>
          <p>
            Exportado em{" "}
            {new Date(candidate.exportedAt).toLocaleString("pt-BR")}.
            Substituirá integralmente os dados atuais do ambiente {environment}{" "}
            (revisão {row.state.revision}).
          </p>
          <div className="toolbar">
            <Button variant="outline" onClick={backup}>
              Exportar cópia dos dados atuais
            </Button>
            <Button
              disabled={busy}
              onClick={async () => {
                if (
                  confirm(
                    "Confirmo a substituição de todos os dados locais deste ambiente pelo backup revisado.",
                  )
                ) {
                  await onReplace(candidate);
                  setCandidate(null);
                }
              }}
            >
              Confirmar restauração
            </Button>
            <Button variant="ghost" onClick={() => setCandidate(null)}>
              Cancelar
            </Button>
          </div>
        </div>
      )}
      <details>
        <summary>Zerar dados do campeonato</summary>
        <p>
          Esta ação é irreversível sem backup. Exporte uma cópia antes de
          continuar.
        </p>
        <select id="reset-choice">
          <option value="results">
            Limpar resultados, vetos e estatísticas; preservar cadastros e
            regras
          </option>
          <option value="all">Restaurar completamente os dados iniciais</option>
        </select>
        <Button
          variant="destructive"
          disabled={busy}
          onClick={() => {
            const preserve =
              (document.getElementById("reset-choice") as HTMLSelectElement)
                .value === "results";
            if (
              confirm(
                `Primeira confirmação: ${preserve ? "limpar todos os resultados" : "restaurar todos os dados iniciais"} do ambiente ${environment}?`,
              ) &&
              confirm(
                "Segunda confirmação: os dados serão substituídos. Você confirma que deseja ZERAR O CAMPEONATO?",
              )
            )
              onReplace(null, preserve);
          }}
        >
          ZERAR DADOS DO CAMPEONATO
        </Button>
      </details>
    </div>
  );
}
function Configuration({ s, act, busy }: ActionProps) {
  return (
    <>
      <div className="panel">
        <h2>Regras do campeonato</h2>
        <p>
          Defina antes do início dos vetos. As regras ficam congeladas para
          manter a consistência dos resultados.
        </p>
        <form
          className="config-grid"
          onSubmit={(e) => {
            const f = form(e);
            act({
              type: "rules",
              wins: Number(f.wins),
              minimum: Number(f.minimum),
              zero: f.zero === "" ? null : Number(f.zero),
              standings: f.standings,
              mvp: f.mvp,
            });
          }}
        >
          <label>
            Vitórias em séries para vaga direta
            <input
              name="wins"
              type="number"
              min="2"
              max="10"
              defaultValue={s.rules.wins}
              required
            />
          </label>
          <label>
            Mínimo de mapas para MVP
            <input
              name="minimum"
              type="number"
              min="0"
              max="100"
              defaultValue={s.rules.minimum}
              required
            />
          </label>
          <label>
            KDA para zero mortes (vazio = pendente)
            <input
              name="zero"
              type="number"
              min="0"
              max="100"
              defaultValue={s.rules.zero ?? ""}
            />
          </label>
          <label>
            Desempate da classificação
            <select name="standings" defaultValue={s.rules.standings}>
              <option value="none">Sem critério; decisão pendente</option>
              <option value="maps">Saldo de mapas</option>
              <option value="rounds">Saldo de rounds</option>
              <option value="head">Confronto direto</option>
            </select>
          </label>
          <label>
            Desempate de MVP
            <select name="mvp" defaultValue={s.rules.mvp}>
              <option value="none">Manter empate</option>
              <option value="kills">Mais kills</option>
              <option value="deaths">Menos deaths</option>
            </select>
          </label>
          <Button disabled={busy || s.matches.some((m) => m.veto.length > 0)}>
            Salvar regras
          </Button>
        </form>
      </div>
      <div className="panel">
        <h2>Times e jogadores</h2>
        {s.teams.map((t) => (
          <details key={t.id}>
            <summary>{t.name}</summary>
            <form
              className="inline-form"
              onSubmit={(e) => {
                const f = form(e);
                act({ type: "team", id: t.id, ...f });
              }}
            >
              <label>
                Nome
                <input
                  name="name"
                  defaultValue={t.name}
                  maxLength={80}
                  required
                />
              </label>
              <label>
                Cor
                <input name="color" type="color" defaultValue={t.color} />
              </label>
              <label>
                Escudo (URL HTTPS)
                <input name="logo" type="url" defaultValue={t.logo} />
              </label>
              <Button disabled={busy}>Salvar time</Button>
            </form>
            {s.players
              .filter((p) => p.team === t.id)
              .map((p) => (
                <form
                  className="inline-form player-config"
                  key={p.id}
                  onSubmit={(e) => {
                    const f = form(e);
                    act({ type: "player", id: p.id, ...f });
                  }}
                >
                  <label>
                    Jogador
                    <input
                      name="name"
                      defaultValue={p.name}
                      maxLength={80}
                      required
                    />
                  </label>
                  <label>
                    Foto (URL HTTPS)
                    <input name="photo" type="url" defaultValue={p.photo} />
                  </label>
                  <Button variant="outline" disabled={busy}>
                    Salvar jogador
                  </Button>
                </form>
              ))}
          </details>
        ))}
      </div>
      <div className="panel">
        <h2>Map pool oficial</h2>
        <p>
          As capas padrão são capturas oficiais do Counter-Strike 2, incluídas
          localmente para uso offline. Fontes e créditos acompanham o projeto.
        </p>
        {s.maps.map((m) => (
          <details key={m.id}>
            <summary>{m.name}</summary>
            <form
              className="inline-form"
              onSubmit={(e) => {
                const f = form(e);
                act({ type: "map", id: m.id, name: m.name, ...f });
              }}
            >
              <label>
                Capa (URL HTTPS opcional)
                <input name="image" type="url" defaultValue={m.image} />
              </label>
              <label>
                Fundo (URL HTTPS opcional)
                <input
                  name="background"
                  type="url"
                  defaultValue={m.background}
                />
              </label>
              <Button
                disabled={busy || s.matches.some((m) => m.veto.length > 0)}
              >
                Salvar imagens
              </Button>
            </form>
          </details>
        ))}
      </div>
    </>
  );
}
