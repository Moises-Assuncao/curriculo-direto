import {
  collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, setDoc, writeBatch, type Firestore,
} from "firebase/firestore";
import { convertLegacy, type LegacyResume } from "@/domain/legacy";
import type { ResumeDoc } from "@/domain/types";
import { toSummary, type Repository } from "./repository";

/*
 * Estrutura no Firestore:
 *   curriculos/{uid}/v2/{id}      -> currículo no formato novo (este arquivo)
 *   curriculos/{uid}/v2/_meta     -> marca que a importação do site antigo já foi feita
 *   curriculos/{uid}/itens/{id}   -> formato antigo (só lido, nunca alterado)
 */
const v2 = (db: Firestore, uid: string) => collection(db, "curriculos", uid, "v2");

/** O Firestore não aceita `undefined`; garante um objeto "limpo". */
const clean = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

export function createFirebaseRepository(db: Firestore): Repository {
  return {
    async importLegacy(uid) {
      const metaRef = doc(v2(db, uid), "_meta");
      if ((await getDoc(metaRef)).exists()) return 0;

      const old = await getDocs(collection(db, "curriculos", uid, "itens"));
      const batch = writeBatch(db);
      let count = 0;
      old.forEach((d) => {
        const converted = convertLegacy({ id: d.id, ...(d.data() as Omit<LegacyResume, "id">) });
        const { id: _ignored, ...payload } = converted;
        void _ignored;
        batch.set(doc(v2(db, uid), `legacy_${d.id}`), clean(payload));
        count += 1;
      });
      batch.set(metaRef, { importedAt: new Date().toISOString(), count });
      await batch.commit();
      return count;
    },

    async list(uid) {
      const snap = await getDocs(query(v2(db, uid), orderBy("updatedAt", "desc")));
      return snap.docs.map((d) => toSummary({ ...(d.data() as Omit<ResumeDoc, "id">), id: d.id }));
    },

    async get(uid, id) {
      const snap = await getDoc(doc(v2(db, uid), id));
      return snap.exists() ? ({ ...(snap.data() as Omit<ResumeDoc, "id">), id: snap.id }) : null;
    },

    async create(uid, input) {
      const ref = doc(v2(db, uid));
      const { id: _ignored, ...payload } = input;
      void _ignored;
      await setDoc(ref, clean(payload));
      return { ...input, id: ref.id };
    },

    async save(uid, input) {
      const updated: ResumeDoc = { ...input, updatedAt: new Date().toISOString() };
      const { id, ...payload } = updated;
      await setDoc(doc(v2(db, uid), id), clean(payload));
      return updated;
    },

    async remove(uid, id) {
      await deleteDoc(doc(v2(db, uid), id));
    },

    async removeAll(uid) {
      const batches = [v2(db, uid), collection(db, "curriculos", uid, "itens")];
      for (const col of batches) {
        const snap = await getDocs(col);
        await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
      }
    },
  };
}
