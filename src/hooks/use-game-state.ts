
'use client';
import React from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { chapters, LEVEL_PASS_THRESHOLD, Level, Task, Chapter } from '@/lib/chapters';
import { useAuth } from '@/hooks/use-auth';
import { useStore } from 'zustand';

const firstChapter = chapters[0];
const firstLevel = firstChapter?.levels[0];
const defaultLevelId = firstLevel?.id ?? 'level-1-task-1';

interface GameState {
    totalScore: number;
    taskScores: Record<string, number>; 
    currentChapterId: string;
    currentLevelId: string;
    currentTaskIndex: number;
    unlockedChapters: string[];
    earnedCertificates: string[]; // chapterIds for which certs are earned

    completeTask: (score: number, onChapterComplete?: () => void) => void;
    
    getCurrentChapter: () => Chapter | undefined;
    getCurrentLevel: () => Level | undefined;
    getCurrentTask: () => Task | undefined;
    isChapterUnlocked: (chapterId: string) => boolean;
    isChapterPassed: (chapterId: string) => boolean;
    areAllChaptersPassed: () => boolean;
    isLevelPassed: (levelId: string) => boolean;
    getChapterProgress: (chapterId: string) => number;
    getBestScoreForTask: (levelId: string, taskId: string) => number;
    
    goToChapter: (chapterId: string) => void;
    goToTask: (taskIndex: number) => void;
    setCurrentLevelId: (levelId: string) => void; 
    
    resetProgress: () => void;
}

const getInitialState = () => ({
    totalScore: 0,
    taskScores: {},
    currentChapterId: firstChapter.id,
    currentLevelId: defaultLevelId,
    currentTaskIndex: 0,
    unlockedChapters: [firstChapter.id],
    earnedCertificates: [],
});

const stores: Record<string, ReturnType<typeof createGameStateStore>> = {};

const createGameStateStore = (userId: string) => {
    if (stores[userId]) {
        return stores[userId];
    }
    const useActualStore = create<GameState>()(
        persist(
            (set, get) => ({
                ...getInitialState(),

                getCurrentChapter: () => {
                    const { currentChapterId } = get();
                    return chapters.find(c => c.id === currentChapterId);
                },
                
                getCurrentLevel: () => {
                    const { currentLevelId } = get();
                    // We need to search through ALL chapters, not just the current one, because of admin access.
                    for (const chapter of chapters) {
                        const level = chapter.levels.find(l => l.id === currentLevelId);
                        if (level) return level;
                    }
                    return undefined;
                },

                getCurrentTask: () => {
                    const { currentTaskIndex } = get();
                    const level = get().getCurrentLevel();
                    return level?.tasks[currentTaskIndex];
                },

                isChapterUnlocked: (chapterId) => {
                    return get().unlockedChapters.includes(chapterId);
                },

                isLevelPassed: (levelId: string) => {
                    const level = chapters.flatMap(c => c.levels).find(l => l.id === levelId);
                    if (!level) return false;
                    return level.tasks.every(task => get().getBestScoreForTask(level.id, task.id) >= LEVEL_PASS_THRESHOLD);
                },

                isChapterPassed: (chapterId: string) => {
                     const chapter = chapters.find(c => c.id === chapterId);
                     if (!chapter) return false;
                     return chapter.levels.every(level => get().isLevelPassed(level.id));
                },

                areAllChaptersPassed: () => {
                    return chapters.every(chapter => get().isChapterPassed(chapter.id));
                },
                
                getChapterProgress: (chapterId: string) => {
                    const chapter = chapters.find(c => c.id === chapterId);
                    if (!chapter) return 0;
                    
                    const allTasks = chapter.levels.flatMap(l => l.tasks.map(t => ({...t, levelId: l.id})));
                    if (allTasks.length === 0) return 100; // Empty chapter is complete

                    const passedTasksCount = allTasks.filter(task => {
                        const score = get().getBestScoreForTask(task.levelId, task.id);
                        return score >= LEVEL_PASS_THRESHOLD;
                    }).length;

                    return (passedTasksCount / allTasks.length) * 100;
                },
                
                getBestScoreForTask: (levelId: string, taskId: string) => {
                    const taskKey = `${levelId}-${taskId}`;
                    return get().taskScores[taskKey] || 0;
                },

                goToChapter: (chapterId: string) => {
                    if (get().isChapterUnlocked(chapterId)) {
                        const chapter = chapters.find(c => c.id === chapterId);
                        if (chapter && chapter.levels.length > 0) {
                            const firstLevel = chapter.levels[0];
                            set({ 
                                currentChapterId: chapterId,
                                currentLevelId: firstLevel.id,
                                currentTaskIndex: 0 
                            });
                        }
                    }
                },
                
                goToTask: (taskIndex: number) => {
                    const level = get().getCurrentLevel();
                    if(level && taskIndex >= 0 && taskIndex < level.tasks.length) {
                        set({ currentTaskIndex: taskIndex });
                    }
                },

                setCurrentLevelId: (levelId: string) => {
                    for (const chapter of chapters) {
                        const level = chapter.levels.find(l => l.id === levelId);
                        if (level) {
                            set({
                                currentChapterId: chapter.id,
                                currentLevelId: levelId,
                                currentTaskIndex: 0
                            });
                            return;
                        }
                    }
                },

                completeTask: (score, onChapterComplete) => {
                    set(prev => {
                        const { currentTaskIndex, taskScores } = prev;
                        const currentLevel = prev.getCurrentLevel();
                        const currentChapter = prev.getCurrentChapter();
                        const currentTask = prev.getCurrentTask();

                        if (!currentLevel || !currentTask || !currentChapter) return {};

                        const taskKey = `${currentLevel.id}-${currentTask.id}`;
                        const oldTaskScore = taskScores[taskKey] || 0;
                        const newTaskScore = Math.max(oldTaskScore, score);
                        
                        const updatedTaskScores = { ...taskScores, [taskKey]: newTaskScore };

                        // Recalculate total score based on the new scores
                        const newTotalScore = Object.values(updatedTaskScores).reduce((sum, s) => sum + s, 0);
                        
                        let stateUpdate: Partial<GameState> = {
                            taskScores: updatedTaskScores,
                            totalScore: newTotalScore,
                        };

                        // --- NAVIGATION & UNLOCK LOGIC ---
                        if (score >= LEVEL_PASS_THRESHOLD) {
                             setTimeout(() => {
                                set(current => {
                                    const level = current.getCurrentLevel();
                                    const chapter = current.getCurrentChapter();
                                    if (!level || !chapter) return {};

                                    const levelTasks = level.tasks;
                                    const chapterLevels = chapter.levels;
                                    const currentLevelIndex = chapterLevels.findIndex(l => l.id === level.id);

                                    // Move to next task or level
                                    if (current.currentTaskIndex < levelTasks.length - 1) {
                                        return { currentTaskIndex: current.currentTaskIndex + 1 };
                                    } else { // Last task in level
                                        if (currentLevelIndex < chapterLevels.length - 1) {
                                            const nextLevel = chapterLevels[currentLevelIndex + 1];
                                            return { currentLevelId: nextLevel.id, currentTaskIndex: 0 };
                                        }
                                        // End of chapter - do nothing here, handled by isChapterPassedNow
                                    }
                                    return {};
                                });
                             }, 2000); // 2-second delay for celebration

                             // Check if chapter is completed NOW
                            const wasChapterPassedBefore = prev.isChapterPassed(currentChapter.id);
                            // Create a temporary state to check for pass status with the new score
                             const tempState = { ...get(), taskScores: updatedTaskScores, getBestScoreForTask: (levelId: string, taskId: string) => updatedTaskScores[`${levelId}-${taskId}`] || 0 };
                            const isChapterPassedNow = currentChapter.levels.every(level => {
                                return level.tasks.every(task => tempState.getBestScoreForTask(level.id, task.id) >= LEVEL_PASS_THRESHOLD);
                            });


                            if (isChapterPassedNow && !wasChapterPassedBefore) {
                                if (onChapterComplete) onChapterComplete();

                                const nextChapterIndex = chapters.findIndex(c => c.id === currentChapter.id) + 1;
                                const newUnlocked = [...prev.unlockedChapters];
                                const newCerts = [...prev.earnedCertificates];

                                if (!newCerts.includes(currentChapter.id)) newCerts.push(currentChapter.id);
                                if (nextChapterIndex < chapters.length) {
                                    const nextChapterId = chapters[nextChapterIndex].id;
                                    if (!newUnlocked.includes(nextChapterId)) newUnlocked.push(nextChapterId);
                                }
                                stateUpdate = { ...stateUpdate, earnedCertificates: newCerts, unlockedChapters: newUnlocked };
                            }
                        }

                        return stateUpdate;
                    });
                },
                
                resetProgress: () => {
                    set(getInitialState());
                }

            }),
            {
                name: `xusnixat-game-storage-${userId}`,
                storage: createJSONStorage(() => localStorage),
            }
        )
    );
    stores[userId] = useActualStore;
    return useActualStore;
};


const useNullStore = create<GameState>()((set) => ({
  ...getInitialState(),
  isChapterUnlocked: () => false,
  isChapterPassed: () => false,
  isLevelPassed: () => false,
  areAllChaptersPassed: () => false,
  completeTask: () => {},
  goToChapter: () => {},
  goToTask: () => {},
  setCurrentLevelId: () => {},
  resetProgress: () => {},
  getCurrentChapter: () => undefined,
  getCurrentLevel: () => undefined,
  getCurrentTask: () => undefined,
  getChapterProgress: () => 0,
  getBestScoreForTask: () => 0,
}));


export const useGameState = () => {
    const { user, isAdmin } = useAuth();
    const storeHook = React.useMemo(() => (user?.uid ? createGameStateStore(user.uid) : useNullStore), [user?.uid]);
    const state = useStore(storeHook);

    // Override isChapterUnlocked for admin users
    const isChapterUnlocked = React.useCallback((chapterId: string) => {
        if (isAdmin) return true;
        return state.isChapterUnlocked(chapterId);
    }, [isAdmin, state.isChapterUnlocked]);
    
    const chapter = state.getCurrentChapter();

    // Fix for admin user being stuck on the wrong chapter's level
    const getCurrentLevel = React.useCallback(() => {
        const { currentLevelId } = state;
        for (const chap of chapters) {
            const level = chap.levels.find(l => l.id === currentLevelId);
            if(level) return level;
        }
        return undefined;
    }, [state]);


    return { ...state, isChapterUnlocked, getCurrentLevel };
};
