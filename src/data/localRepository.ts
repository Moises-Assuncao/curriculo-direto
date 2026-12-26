import { uid as makeId } from "@/lib/id";
import type { ResumeDoc } from "@/domain/types";
import { toSummary, type Repository } from "./repository";

/** Implementação sem servidor (localStorage), usada quando o Firebase não está configurado e nos testes. */
const key = (uid: string) => `curriculo-direto:v2:${uid}`;
const read = (uid: string): ResumeDoc[] => {
  try { return JSON.parse(localStorage.getItem(key(uid)) ?? "[]") as ResumeDoc[]; } catch { return []; }
};
const write = (uid: string, list: ResumeDoc[]) => localStorage.setItem(key(uid), JSON.stringify(list));

export function createLocalRepository(): Repository {
  return {
    async importLegacy() { return 0; },
    async list(uid) {
      return read(uid).map(toSummary).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },
    async get(uid, id) { return read(uid).find((d) => d.id === id) ?? null; },
    async create(uid, input) {
      const created = { ...input, id: makeId() };
      write(uid, [created, ...read(uid)]);
      return created;
    },
    async save(uid, input) {
      const updated = { ...input, updatedAt: new Date().toISOString() };
      write(uid, read(uid).map((d) => (d.id === input.id ? updated : d)));
      return updated;
    },
    async remove(uid, id) { write(uid, read(uid).filter((d) => d.id !== id)); },
    async removeAll(uid) { localStorage.removeItem(key(uid)); },
  };
}
