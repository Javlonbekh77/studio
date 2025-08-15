
'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { chapters, LEVEL_PASS_THRESHOLD, Level, Task, Chapter } from '@/lib/chapters';
import { useAuth } from '@/hooks/use-auth';
import { useStore } from 'zustand';
import React from 'react';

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
    
    getCurrentChapter: () => Chapter;
    getCurrentLevel: () => Level;
    getCurrentTask: () => Task;
    isChapterUnlocked: (chapterId: string, isAdmin?: boolean) => boolean;
    isChapterPassed: (chapterId: string) => boolean;
    isLevelPassed: (levelId: string) => boolean;
    getChapterProgress: (chapterId: string) => number;
    getBestScoreForTask: (levelId: string, taskId: string) => number;
    
    goToChapter: (chapterId: string) => void;
    goToTask: (taskIndex: number) => void;
    setCurrentLevelId: (levelId: string) => void; 
    
    setUserId: (userId: string | null) => void;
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
    const store = create<GameState>()(
        persist(
            (set, get) => ({
                ...getInitialState(),
                setUserId: () => {},

                getCurrentChapter: () => {
                    const { currentChapterId } = get();
                    return chapters.find(c => c.id === currentChapterId) || firstChapter;
                },
                
                getCurrentLevel: () => {
                    const { currentLevelId } = get();
                    const chapter = get().getCurrentChapter();
                    return chapter.levels.find(l => l.id === currentLevelId) || chapter.levels[0];
                },

                getCurrentTask: () => {
                    const { currentTaskIndex } = get();
                    const level = get().getCurrentLevel();
                    return level.tasks[currentTaskIndex] || level.tasks[0];
                },

                isChapterUnlocked: (chapterId, isAdmin = false) => {
                    if(isAdmin) return true;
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
                    if(taskIndex >= 0 && taskIndex < level.tasks.length) {
                        set({ currentTaskIndex: taskIndex });
                    }
                },

                setCurrentLevelId: (levelId: string) => {
                    for (const chapter of chapters) {
                        const level = chapter.levels.find(l => l.id === levelId);
                        if (level && get().isChapterUnlocked(chapter.id, (stores[userId]?.getState() as any)?.isAdmin)) {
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
                    set(prevState => {
                        const currentLevel = prevState.getCurrentLevel();
                        const currentTask = prevState.getCurrentTask();
                        const taskKey = `${currentLevel.id}-${currentTask.id}`;
                        
                        const oldTaskScore = prevState.taskScores[taskKey] || 0;
                        const newTaskScore = Math.max(oldTaskScore, score);
                        
                        const newTaskScores = { ...prevState.taskScores, [taskKey]: newTaskScore };

                        // Recalculate total score
                        const newTotalScore = Object.values(newTaskScores).reduce((sum, s) => sum + s, 0);

                        // --- UNLOCKING & CERTIFICATE LOGIC ---
                        let newUnlockedChapters = [...prevState.unlockedChapters];
                        let newEarnedCertificates = [...prevState.earnedCertificates];

                        const currentChapter = prevState.getCurrentChapter();
                        const chapterIndex = chapters.findIndex(c => c.id === currentChapter.id);

                        // Check if current chapter is now complete
                        const wasAlreadyPassed = prevState.isChapterPassed(currentChapter.id);
                        const isNowPassed = currentChapter.levels.every(level => 
                            level.tasks.every(task => (newTaskScores[`${level.id}-${task.id}`] || 0) >= LEVEL_PASS_THRESHOLD)
                        );
                        
                        let shouldTriggerCallback = false;
                        if (isNowPassed) {
                             if (!newEarnedCertificates.includes(currentChapter.id)) {
                                newEarnedCertificates.push(currentChapter.id);
                                shouldTriggerCallback = true; // Trigger callback only on first completion
                            }

                            // Unlock next chapter
                            if (chapterIndex < chapters.length - 1) {
                                const nextChapterId = chapters[chapterIndex + 1].id;
                                if (!newUnlockedChapters.includes(nextChapterId)) {
                                    newUnlockedChapters.push(nextChapterId);
                                }
                            }
                        }

                        // --- NAVIGATION LOGIC ---
                        if (score >= LEVEL_PASS_THRESHOLD) {
                             setTimeout(() => {
                                 set(prev => {
                                    if(shouldTriggerCallback && onChapterComplete) {
                                        onChapterComplete();
                                        return {}; // Prevent further state changes here as we are navigating away
                                    }

                                    const levelTasks = currentLevel.tasks;
                                    const chapterLevels = currentChapter.levels;
                                    const currentLevelIndex = chapterLevels.findIndex(l => l.id === currentLevel.id);

                                    // If there are more tasks in the current level
                                    if (prev.currentTaskIndex < levelTasks.length - 1) {
                                        return { currentTaskIndex: prev.currentTaskIndex + 1 };
                                    } 
                                    // If it was the last task of the level
                                    else {
                                        // If there are more levels in the current chapter
                                        if (currentLevelIndex < chapterLevels.length - 1) {
                                            const nextLevel = chapterLevels[currentLevelIndex + 1];
                                            return { currentLevelId: nextLevel.id, currentTaskIndex: 0 };
                                        }
                                        // If it was the last level of the chapter
                                        else {
                                             if (isNowPassed && chapterIndex < chapters.length - 1) {
                                                const nextChapter = chapters[chapterIndex + 1];
                                                const firstLevelOfNextChapter = nextChapter.levels[0];
                                                return {
                                                    currentChapterId: nextChapter.id,
                                                    currentLevelId: firstLevelOfNextChapter.id,
                                                    currentTaskIndex: 0,
                                                };
                                            }
                                        }
                                    }
                                    return {};
                                 });
                            }, 2000); // 2-second delay for celebration
                        }

                        return {
                            taskScores: newTaskScores,
                            totalScore: newTotalScore,
                            unlockedChapters: newUnlockedChapters,
                            earnedCertificates: newEarnedCertificates
                        };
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
    stores[userId] = store;
    return store;
};

const useNullStore = create<GameState>()((set) => ({
  ...getInitialState(),
  isChapterUnlocked: () => false,
  isChapterPassed: () => false,
  isLevelPassed: () => false,
  setUserId: () => {},
  completeTask: () => {},
  goToChapter: () => {},
  goToTask: () => {},
  setCurrentLevelId: () => {},
  resetProgress: () => {},
  getCurrentChapter: () => firstChapter,
  getCurrentLevel: () => firstLevel,
  getCurrentTask: () => firstLevel.tasks[0],
  getChapterProgress: () => 0,
  getBestScoreForTask: () => 0,
}));

export const useGameState = () => {
    const { user, isAdmin } = useAuth();
    const store = React.useMemo(() => {
        return user?.uid ? createGameStateStore(user.uid) : null;
    }, [user?.uid]);

    const state = useStore(store ?? useNullStore);

    const isChapterUnlocked = React.useCallback((chapterId: string) => {
        if (isAdmin) return true;
        return state.isChapterUnlocked(chapterId);
    }, [isAdmin, state]);

    return { ...state, isChapterUnlocked };
};
