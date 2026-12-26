import type { ResumeDoc, ResumeSummary } from "@/domain/types";

/**
 * Tudo que o app precisa do banco de dados passa por esta interface.
 * Para trocar de provedor (ex.: Supabase), basta escrever outra implementação.
 */
export interface Repository {
  /** Traz (uma única vez) os currículos do site antigo, sem apagar os originais. Devolve quantos foram trazidos. */
  importLegacy(uid: string): Promise<number>;
  list(uid: string): Promise<ResumeSummary[]>;
  get(uid: string, id: string): Promise<ResumeDoc | null>;
  create(uid: string, doc: ResumeDoc): Promise<ResumeDoc>;
  save(uid: string, doc: ResumeDoc): Promise<ResumeDoc>;
  remove(uid: string, id: string): Promise<void>;
  /** Apaga tudo da pessoa (usado ao excluir a conta). */
  removeAll(uid: string): Promise<void>;
}

export const toSummary = (d: ResumeDoc): ResumeSummary => ({
  id: d.id, name: d.name, templateId: d.templateId, updatedAt: d.updatedAt,
});
