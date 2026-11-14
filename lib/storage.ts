import Dexie, { liveQuery, type Table } from "dexie";
import { initial, apply, type State, type Command } from "./domain.ts";
import { demo } from "./demo.ts";
import { validateState, type Backup } from "./backup.ts";
export type Environment = "official" | "demo";
export type RecordState = { id: Environment; state: State; savedAt: string };
class LocalDB extends Dexie {
  championships!: Table<RecordState, Environment>;
  constructor() {
    super("farofa-cs-2026");
    this.version(1).stores({ championships: "id" });
  }
}
export const database = new LocalDB();
export async function load(id: Environment) {
  return database.transaction("rw", database.championships, async () => {
    let row = await database.championships.get(id);
    if (!row) {
      row = {
        id,
        state: id === "demo" ? demo() : initial(),
        savedAt: new Date().toISOString(),
      };
      await database.championships.add(row);
    }
    validateState(row.state);
    return row;
  });
}
export async function save(id: Environment, revision: number, c: Command) {
  return database.transaction("rw", database.championships, async () => {
    const row = await database.championships.get(id);
    if (!row || row.state.revision !== revision)
      throw Error("Outra aba alterou os dados. Atualize antes de continuar.");
    const next = {
      id,
      state: apply(row.state, c, "Organização local"),
      savedAt: new Date().toISOString(),
    };
    validateState(next.state);
    await database.championships.put(next);
    return next;
  });
}
export async function replace(
  id: Environment,
  revision: number,
  backup: Backup | null,
  preserve = false,
) {
  return database.transaction("rw", database.championships, async () => {
    const old = await database.championships.get(id);
    if (!old || old.state.revision !== revision)
      throw Error("Dados alterados. Revise novamente antes de substituir.");
    if (backup && backup.environment !== id)
      throw Error(
        "Selecione o mesmo ambiente do backup; demonstrações não podem sobrescrever resultados oficiais.",
      );
    const state = backup ? validateState(backup.state) : initial();
    if (!backup && preserve) {
      state.teams = old.state.teams;
      state.players = old.state.players;
      state.maps = old.state.maps;
      state.rules = old.state.rules;
    }
    state.revision = old.state.revision + 1;
    state.audit.unshift({
      at: new Date().toISOString(),
      actor: "Organização local",
      action: backup
        ? "Backup restaurado"
        : preserve
          ? "Resultados zerados"
          : "Restauração completa",
    });
    const row = { id, state, savedAt: new Date().toISOString() };
    await database.championships.put(row);
    return row;
  });
}

// Initialization writes once; reactive subscriptions must remain read-only.
export function watch(
  id: Environment,
  onNext: (row: RecordState) => void,
  onError: (error: Error) => void,
) {
  let active = true;
  let unsubscribe = () => {};
  load(id)
    .then(() => {
      if (!active) return;
      const subscription = liveQuery(() =>
        database.championships.get(id),
      ).subscribe({
        next: (row) => {
          if (active && row) onNext(row);
        },
        error: onError,
      });
      unsubscribe = () => subscription.unsubscribe();
    })
    .catch((error) => {
      if (active) onError(error);
    });
  return () => {
    active = false;
    unsubscribe();
  };
}
