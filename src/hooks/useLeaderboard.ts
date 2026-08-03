import { useState, useEffect } from 'react';
import { collection, onSnapshot, collectionGroup } from 'firebase/firestore';
import { db } from '../firebase';
import { type DailyEntry, calculatePoints } from '../utils/points';
import { TASKS } from '../config/tasks';
import { addDays, format } from 'date-fns';
import { useToast } from '../contexts/ToastContext';

export interface LeaderboardUser {
  uid: string;
  name: string;
  points: number;
  streak: number;
}

export function useLeaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    const usersUnsub = onSnapshot(collection(db, 'users'), (userSnap) => {
      const usersData: Record<string, string> = {};
      userSnap.forEach(doc => {
        usersData[doc.id] = doc.data().displayName || 'Unknown';
      });

      const entriesUnsub = onSnapshot(collectionGroup(db, 'entries'), (entrySnap) => {
        const entriesByUid: Record<string, DailyEntry[]> = {};
        
        entrySnap.forEach(doc => {
          const uid = doc.ref.parent.parent?.id;
          if (uid) {
            if (!entriesByUid[uid]) entriesByUid[uid] = [];
            entriesByUid[uid].push({ ...doc.data(), date: doc.id } as DailyEntry);
          }
        });

        const board: LeaderboardUser[] = [];
        for (const uid in usersData) {
          const userEntries = entriesByUid[uid] || [];
          userEntries.sort((a, b) => a.date.localeCompare(b.date));
          
          let streak = 0;
          let checkDate = addDays(new Date(), -1);
          
          while (true) {
            const dStr = format(checkDate, 'yyyy-MM-dd');
            const entry = userEntries.find(e => e.date === dStr);
            if (!entry) break;
            
            const isPerfect = TASKS.every(t => entry[t.id]);
            if (isPerfect) {
              streak++;
              checkDate = addDays(checkDate, -1);
            } else {
              break;
            }
          }
          
          let totalPoints = 0;
          userEntries.forEach(entry => {
            let runningStreak = 0;
            let currentCheckDate = parseAndSubtract(entry.date, 1);
            
            while(true) {
              const dStr = currentCheckDate;
              const prevEntry = userEntries.find(e => e.date === dStr);
              if (!prevEntry || !TASKS.every(t => prevEntry[t.id])) break;
              runningStreak++;
              currentCheckDate = parseAndSubtract(dStr, 1);
            }
            totalPoints += calculatePoints(entry, userEntries, runningStreak);
          });
          
          board.push({
            uid,
            name: usersData[uid],
            points: totalPoints,
            streak
          });
        }
        
        board.sort((a, b) => b.points - a.points);
        setLeaderboard(board);
        setLoading(false);
      }, (error) => {
        console.error("Leaderboard entries error:", error);
        if (error.code === 'permission-denied') {
           addToast('Failed to load leaderboard. Check Firestore index/rules.', 'error');
        }
        setLoading(false);
      });

      return () => entriesUnsub();
    }, (error) => {
      console.error("Leaderboard users error:", error);
      if (error.code === 'permission-denied') {
         addToast('Failed to load user profiles.', 'error');
      }
      setLoading(false);
    });

    return () => usersUnsub();
  }, [addToast]);

  return { leaderboard, loading };
}

function parseAndSubtract(dateStr: string, days: number) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}
