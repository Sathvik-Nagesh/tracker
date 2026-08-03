import { useState, useEffect, useCallback } from 'react';
import { collection, query, onSnapshot, doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { DailyEntry } from '../utils/points';
import { useToast } from '../contexts/ToastContext';

export function useEntries(uid: string | undefined) {
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    if (!uid) {
      setEntries([]);
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'users', uid, 'entries'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: DailyEntry[] = [];
      snapshot.forEach((doc) => {
        data.push({ ...doc.data(), date: doc.id } as DailyEntry);
      });
      data.sort((a, b) => a.date.localeCompare(b.date));
      setEntries(data);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching entries:", error);
      if (error.code === 'permission-denied') {
        addToast('Database access denied. Check your Firestore rules.', 'error');
      } else {
        addToast(error.message, 'error');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [uid, addToast]);

  const updateEntry = useCallback(async (dateStr: string, updates: Partial<DailyEntry>) => {
    if (!uid) return;
    try {
      const docRef = doc(db, 'users', uid, 'entries', dateStr);
      await setDoc(docRef, updates, { merge: true });
    } catch (error: any) {
      if (error.code === 'permission-denied') {
        addToast('Failed to save data: Permission denied', 'error');
      } else {
        addToast(error.message, 'error');
      }
    }
  }, [uid, addToast]);

  return { entries, loading, updateEntry };
}
