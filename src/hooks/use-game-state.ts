
'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { chapters, LEVEL_PASS_THRESHOLD, Level, Task, Chapter } from '@/lib/chapters';
import { useAuth } from '@/hooks/use-auth';
import { useStore } from 'zustand';

// Find the first level of the first chapter to use as a default
const firstChapter = chapters[0];
const firstLevel = firstChapter?.levels[0];
const defaultLevelId = firstLevel?.id ?? 'level-1-task-1';

interface GameState {
    totalScore: number;
    // Stores best score for each TASK, e.g., { 'level-1-task-1': 90 }
    taskScores: Record<string, number>; 
    
    // Current location
    currentChapterId: string;
    currentLevelId: string;
    currentTaskIndex: number;

    // Progress
    unlockedChapters: string[];

    // Actions
    completeTask: (score: number) => void;
    
    // Getters
    getCurrentChapter: () => Chapter;
    getCurrentLevel: () => Level;
    getCurrentTask: () => Task;
    isChapterUnlocked: (chapterId: string, isAdmin?: boolean) => boolean;
    getChapterProgress: (chapterId: string) => number;
    getBestScoreForTask: (levelId: string, taskId: string) => number;
    
    // Navigation
    goToChapter: (chapterId: string) => void;
    goToTask: (taskIndex: number) => void;
    setCurrentLevelId: (levelId: string) => void; 
    
    // Multi-user support
    setUserId: (userId: string | null) => void;
    
    // Reset
    resetProgress: () => void;
}

const getInitialState = () => ({
    totalScore: 0,
    taskScores: {},
    currentChapterId: firstChapter.id,
    currentLevelId: defaultLevelId,
    currentTaskIndex: 0,
    unlockedChapters: [firstChapter.id],
});

// This will hold the stores for each user
const stores: Record<string, ReturnType<typeof createGameStateStore>> = {};

const createGameStateStore = (userId: string) => {
    if (stores[userId]) {
        return stores[userId];
    }
    const store = create<GameState>()(
        persist(
            (set, get) => ({
                ...getInitialState(),
                setUserId: () => {}, // This action is managed by the hook, not the store.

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
                
                getChapterProgress: (chapterId: string) => {
                    const chapter = chapters.find(c => c.id === chapterId);
                    if (!chapter) return 0;
                    
                    const allTasks = chapter.levels.flatMap(l => l.tasks.map(t => ({...t, levelId: l.id})));
                    if (allTasks.length === 0) return 0;

                    const totalBestScore = allTasks.reduce((sum, task) => {
                        const score = get().getBestScoreForTask(task.levelId, task.id);
                        return sum + score;
                    }, 0);

                    return totalBestScore / allTasks.length;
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
                        if (level && get().isChapterUnlocked(chapter.id)) { // isChapterUnlocked doesn't need isAdmin here because we check it on the page
                            set({
                                currentChapterId: chapter.id,
                                currentLevelId: levelId,
                                currentTaskIndex: 0
                            });
                            return;
                        }
                    }
                },

                completeTask: (score) => {
                    set(prevState => {
                        const currentLevel = prevState.getCurrentLevel();
                        const currentTask = prevState.getCurrentTask();
                        const taskKey = `${currentLevel.id}-${currentTask.id}`;
                        
                        const oldTaskScore = prevState.taskScores[taskKey] || 0;
                        const boostedScore = Math.min(100, score + 15);
                        const newTaskScore = Math.max(oldTaskScore, boostedScore);
                        
                        const newTaskScores = { ...prevState.taskScores, [taskKey]: newTaskScore };

                        // Recalculate total score based on average progress of all chapters
                        const newTotalScore = chapters.reduce((sum, chapter) => {
                            const chapterTasks = chapter.levels.flatMap(l => l.tasks.map(t => ({...t, levelId: l.id})));
                             if (chapterTasks.length === 0) return sum;
                             const chapterScore = chapterTasks.reduce((taskSum, task) => {
                                const key = `${task.levelId}-${task.id}`;
                                return taskSum + (newTaskScores[key] || 0);
                             }, 0);
                             return sum + (chapterScore / chapterTasks.length);
                        }, 0);

                        // --- UNLOCKING LOGIC ---
                        let newUnlockedChapters = [...prevState.unlockedChapters];
                        const currentChapter = prevState.getCurrentChapter();
                        const chapterIndex = chapters.findIndex(c => c.id === currentChapter.id);

                        // Check if current chapter is now complete
                        const chapterTasks = currentChapter.levels.flatMap(l => l.tasks.map(t => ({...t, levelId: l.id})));
                        const chapterComplete = chapterTasks.every(task => {
                            const key = `${task.levelId}-${task.id}`;
                            // Check against the *new* scores
                            return (newTaskScores[key] || 0) >= LEVEL_PASS_THRESHOLD;
                        });
                        
                        if (chapterComplete && chapterIndex < chapters.length - 1) {
                            const nextChapter = chapters[chapterIndex + 1];
                            if (!newUnlockedChapters.includes(nextChapter.id)) {
                                newUnlockedChapters.push(nextChapter.id);
                            }
                        }

                        // --- NAVIGATION LOGIC ---
                        if (score >= LEVEL_PASS_THRESHOLD) {
                            setTimeout(() => {
                                const levelTasks = currentLevel.tasks;
                                const chapterLevels = currentChapter.levels;
                                const currentLevelIndex = chapterLevels.findIndex(l => l.id === currentLevel.id);

                                // If there are more tasks in the current level
                                if (prevState.currentTaskIndex < levelTasks.length - 1) {
                                    set({ currentTaskIndex: prevState.currentTaskIndex + 1 });
                                } 
                                // If it was the last task of the level
                                else {
                                    // If there are more levels in the current chapter
                                    if (currentLevelIndex < chapterLevels.length - 1) {
                                        const nextLevel = chapterLevels[currentLevelIndex + 1];
                                        set({ currentLevelId: nextLevel.id, currentTaskIndex: 0 });
                                    }
                                    // If it was the last level of the chapter
                                    else {
                                        if (chapterComplete && chapterIndex < chapters.length - 1) {
                                            const nextChapter = chapters[chapterIndex + 1];
                                            const firstLevelOfNextChapter = nextChapter.levels[0];
                                            set({
                                                currentChapterId: nextChapter.id,
                                                currentLevelId: firstLevelOfNextChapter.id,
                                                currentTaskIndex: 0,
                                            });
                                        }
                                    }
                                }
                            }, 2000); // 2-second delay for celebration
                        }

                        return {
                            taskScores: newTaskScores,
                            totalScore: newTotalScore,
                            unlockedChapters: newUnlockedChapters,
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


// A placeholder store for when no user is logged in
const useNullStore = create<GameState>()(() => ({
  ...getInitialState(),
  isChapterUnlocked: () => false,
  setUserId: () => {},
  completeTask: () => {},
  goToChapter: () => {},
  goToTask: () => {},
  setCurrentLevelId: () => {},
  resetProgress: () => {},
}));


export const useGameState = () => {
    const { user, isAdmin } = useAuth();
    // Use a memoized store instance based on the user ID
    const store = user?.uid ? createGameStateStore(user.uid) : useNullStore;
    const state = useStore(store);

    // Override the isChapterUnlocked function for the admin
    const isChapterUnlocked = (chapterId: string) => {
        if (isAdmin) return true;
        return state.isChapterUnlocked(chapterId);
    };
    
    return { ...state, isChapterUnlocked };
};
