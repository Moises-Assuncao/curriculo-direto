import { createFirebaseRepository } from "./firebaseRepository";
import { createLocalRepository } from "./localRepository";
import { firestore, isFirebaseConfigured } from "./firebase";
import type { Repository } from "./repository";

export const repo: Repository = firestore ? createFirebaseRepository(firestore) : createLocalRepository();
export { isFirebaseConfigured };
