'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { levels, LEVEL_PASS_THRESHOLD, Level, Task } from '@/lib/levels';

interface GameState {
    totalScore: number;
    levelScores: Record<string, number>;
    currentLevelId: string;
    currentTaskIndex: number;
    unlockedLevels: string[];

    // Actions
    completeTask: (score: number) => void;
    getCurrentLevel: () => Level;
    getCurrentTask: () => Task;
    isLevelUnlocked: (levelId: string) => boolean;
    getBestScoreForLevel: (levelId: string) => number;
    getBestScoreForTask: (levelId: string, taskId: string) => number;
    resetProgress: () => void;
    goToLevel: (levelId: string) => void;
    goToTask: (taskIndex: number) => void;
}

const getInitialState = () => ({
    totalScore: 0,
    levelScores: {},
    currentLevelId: levels[0].id,
    currentTaskIndex: 0,
    unlockedLevels: [levels[0].id],
});

export const useGameState = create<GameState>()(
    persist(
        (set, get) => ({
            ...getInitialState(),

            getCurrentLevel: () => {
                const { currentLevelId } = get();
                return levels.find(l => l.id === currentLevelId) || levels[0];
            },

            getCurrentTask: () => {
                const { currentTaskIndex } = get();
                const level = get().getCurrentLevel();
                return level.tasks[currentTaskIndex] || level.tasks[0];
            },

            isLevelUnlocked: (levelId) => {
                return get().unlockedLevels.includes(levelId);
            },
            
            getBestScoreForLevel: (levelId: string) => {
                return get().levelScores[levelId] || 0;
            },
            
            getBestScoreForTask: (levelId: string, taskId: string) => {
                return get().levelScores[`${levelId}-${taskId}`] || 0;
            },

            goToLevel: (levelId) => {
                if (get().isLevelUnlocked(levelId)) {
                    set({ currentLevelId: levelId, currentTaskIndex: 0 });
                }
            },
            
            goToTask: (taskIndex: number) => {
                const level = get().getCurrentLevel();
                if(taskIndex >= 0 && taskIndex < level.tasks.length) {
                    set({ currentTaskIndex: taskIndex });
                }
            },

            completeTask: (score) => {
                const state = get();
                const currentLevel = state.getCurrentLevel();
                const currentTask = state.getCurrentTask();

                // Update score for the specific task
                const oldTaskScore = state.getBestScoreForTask(currentLevel.id, currentTask.id);
                 set(prevState => ({
                    levelScores: {
                        ...prevState.levelScores,
                        [`${currentLevel.id}-${currentTask.id}`]: Math.max(oldTaskScore, score),
                    }
                }));

                // Recalculate average score for the level
                const levelTasks = currentLevel.tasks;
                const bestScoresForLevelTasks = levelTasks.map(task => get().getBestScoreForTask(currentLevel.id, task.id));
                const totalScoreForLevel = bestScoresForLevelTasks.reduce((a, b) => a + b, 0);
                const averageLevelScore = totalScoreForLevel / levelTasks.length;
                
                // Update total score and level score
                set(prevState => {
                    const oldLevelScore = prevState.levelScores[currentLevel.id] || 0;
                    const scoreDifference = averageLevelScore - oldLevelScore;
                    const newTotalScore = prevState.totalScore + scoreDifference * levelTasks.length; // Approximate adjustment
                    return {
                        levelScores: { ...prevState.levelScores, [currentLevel.id]: averageLevelScore },
                        totalScore: newTotalScore
                    }
                });


                // Check if can proceed to next task or level
                if (state.currentTaskIndex < currentLevel.tasks.length - 1) {
                    set({ currentTaskIndex: state.currentTaskIndex + 1 });
                } else {
                    // Level completed, check for unlock
                    const levelIndex = levels.findIndex(l => l.id === currentLevel.id);
                    if (averageLevelScore >= LEVEL_PASS_THRESHOLD && levelIndex < levels.length - 1) {
                        const nextLevel = levels[levelIndex + 1];
                        if (!state.unlockedLevels.includes(nextLevel.id)) {
                             set(prevState => ({
                                unlockedLevels: [...prevState.unlockedLevels, nextLevel.id]
                            }));
                        }
                    }
                     // Move to the next level if unlocked, otherwise stay
                    const nextLevelIndex = levelIndex + 1;
                    if (nextLevelIndex < levels.length && get().isLevelUnlocked(levels[nextLevelIndex].id)) {
                        set({ currentLevelId: levels[nextLevelIndex].id, currentTaskIndex: 0 });
                    }
                }
            },
            
            resetProgress: () => {
                set(getInitialState());
            }

        }),
        {
            name: 'xusnixat-game-storage',
            storage: createJSONStorage(() => localStorage),
        }
    )
);
