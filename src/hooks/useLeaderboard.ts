import { useState, useEffect } from 'react';
import { collection, onSnapshot, collectionGroup } from 'firebase/firestore';
import { db } from '../firebase';
import { type DailyEntry, calculatePoints, isTaskRequired, isTaskCompleted } from '../utils/points';
import { TASKS } from '../config/tasks';
import { addDays, format } from 'date-fns';
import { useToast } from '../contexts/ToastContext';

export interface LeaderboardUser {
  uid: string;
  name: string;
  points: number;
  streak: number;
  badges?: string[];
}

export function useLeaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    const usersUnsub = onSnapshot(collection(db, 'users'), (userSnap) => {
      const usersData: Record<string, any> = {};
      userSnap.forEach(doc => {
        usersData[doc.id] = doc.data();
      });

      const entriesUnsub = onSnapshot(collectionGroup(db, 'entries'), async (entrySnap) => {
        const entriesByUid: Record<string, DailyEntry[]> = {};
        
        entrySnap.forEach(doc => {
          const uid = doc.ref.parent.parent?.id;
          if (uid) {
            if (!entriesByUid[uid]) entriesByUid[uid] = [];
            entriesByUid[uid].push({ ...doc.data(), date: doc.id } as DailyEntry);
          }
        });

        // We need to dynamically import BADGES to avoid circular dependency issues or top-level import complexity if not already imported
        const { BADGES } = await import('../config/badges');

        const board: LeaderboardUser[] = [];
        for (const uid in usersData) {
          const userData = usersData[uid];
          const userEntries = entriesByUid[uid] || [];
          userEntries.sort((a, b) => a.date.localeCompare(b.date));
          
          const customTasks = userData.customTasks || [];
          const allTasks = [...TASKS, ...customTasks];
          
          let streak = 0;
          let checkDate = addDays(new Date(), -1);
          let perfectDays = 0;
          
          while (true) {
            const dStr = format(checkDate, 'yyyy-MM-dd');
            const entry = userEntries.find(e => e.date === dStr);
            if (!entry) break;
            
            const reqs = allTasks.filter(t => isTaskRequired(t, checkDate));
            const completedCount = reqs.filter(t => isTaskCompleted(t, entry)).length;
            
            const isPerfect = reqs.length > 0 && completedCount === reqs.length;
            if (isPerfect) {
              streak++;
              checkDate = addDays(checkDate, -1);
            } else {
              break;
            }
          }
          
          let totalPoints = 0;
          userEntries.forEach(entry => {
            const reqs = allTasks.filter(t => isTaskRequired(t, entry.date));
            const completedCount = reqs.filter(t => isTaskCompleted(t, entry)).length;
            if (reqs.length > 0 && completedCount === reqs.length) {
                perfectDays++;
            }
            
            // For total points approximation, assuming calculatePoints handles customTasks later
            // We will update calculatePoints to accept customTasks
            totalPoints += calculatePoints(entry, userEntries, 0, customTasks);
          });
          
          const stats = {
            totalPoints,
            streak,
            perfectDays,
            totalDaysLogged: userEntries.length
          };
          
          const unlockedBadges = BADGES.filter(b => b.isUnlocked(stats)).map(b => b.id);
          
          board.push({
            uid,
            name: userData.displayName || 'Unknown',
            points: totalPoints,
            streak,
            badges: unlockedBadges,
          } as any); // Type cast until we update interface
        }
        
        board.sort((a, b) => b.points - a.points);
        setLeaderboard(board as any);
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


