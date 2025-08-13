'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { levels, LEVEL_PASS_THRESHOLD, Level, Task } from '@/lib/levels';

interface GameState {
    totalScore: number;
    levelScores: Record<string, number>; // Stores score for levels and tasks, e.g., { 'level-1': 85, 'level-1-task-1': 90, 'level-1-task-2': 80 }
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
    setCurrentLevelId: (levelId: string) => void; // New action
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

            setCurrentLevelId: (levelId: string) => {
                const levelExists = levels.some(l => l.id === levelId);
                if (levelExists && get().isLevelUnlocked(levelId)) {
                    set({ currentLevelId: levelId, currentTaskIndex: 0 });
                }
            },

            completeTask: (score) => {
                const state = get();
                const currentLevel = state.getCurrentLevel();
                const currentTask = state.getCurrentTask();
                const taskKey = `${currentLevel.id}-${currentTask.id}`;
                
                const oldTaskScore = state.getBestScoreForTask(currentLevel.id, currentTask.id);
                const newTaskScore = Math.max(oldTaskScore, score);

                // Update score for the specific task if it's better
                if (newTaskScore > oldTaskScore) {
                     set(prevState => ({
                        levelScores: {
                            ...prevState.levelScores,
                            [taskKey]: newTaskScore,
                        }
                    }));
                }

                // Recalculate average score for the level
                const levelTasks = currentLevel.tasks;
                const bestScoresForLevelTasks = levelTasks.map(task => get().getBestScoreForTask(currentLevel.id, task.id));
                const totalScoreForLevel = bestScoresForLevelTasks.reduce((a, b) => a + b, 0);
                const averageLevelScore = totalScoreForLevel / levelTasks.length;
                
                // Update total score and level score
                set(prevState => {
                    const oldLevelScore = prevState.levelScores[currentLevel.id] || 0;
                    
                    // Recalculate total score from scratch for accuracy
                    const allLevelIds = Object.keys(prevState.levelScores).filter(k => !k.includes('task-'));
                    const newTotalScore = allLevelIds.reduce((sum, id) => {
                        return sum + (id === currentLevel.id ? averageLevelScore : (prevState.levelScores[id] || 0));
                    }, 0);

                    return {
                        levelScores: { ...prevState.levelScores, [currentLevel.id]: averageLevelScore },
                        totalScore: newTotalScore
                    }
                });


                // Check if can proceed to next task or level
                if (state.currentTaskIndex < currentLevel.tasks.length - 1) {
                    setTimeout(() => {
                        set({ currentTaskIndex: state.currentTaskIndex + 1 });
                    }, 1500);
                } else {
                    // Level completed, check for unlock
                    const levelIndex = levels.findIndex(l => l.id === currentLevel.id);
                    
                    const allTasksPassed = bestScoresForLevelTasks.every(
                        taskScore => taskScore >= LEVEL_PASS_THRESHOLD
                    );

                    if (allTasksPassed && levelIndex < levels.length - 1) {
                        const nextLevel = levels[levelIndex + 1];
                        if (!state.unlockedLevels.includes(nextLevel.id)) {
                             set(prevState => ({
                                unlockedLevels: [...prevState.unlockedLevels, nextLevel.id]
                            }));
                        }
                         // Automatically move to the next level
                         setTimeout(() => {
                            set({ currentLevelId: nextLevel.id, currentTaskIndex: 0 });
                        }, 1500);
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
