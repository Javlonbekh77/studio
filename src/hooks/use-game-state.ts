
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
    setCurrentLevelId: (levelId: string) => void; 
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
                const level = levels.find(l => l.id === levelId);
                if (!level) return 0;
                const taskScores = level.tasks.map(task => get().getBestScoreForTask(levelId, task.id));
                if (taskScores.length === 0) return 0;
                const totalScore = taskScores.reduce((a, b) => a + b, 0);
                return totalScore / taskScores.length;
            },
            
            getBestScoreForTask: (levelId: string, taskId: string) => {
                return get().levelScores[`${levelId}-${taskId}`] || 0;
            },

            goToLevel: (levelId: string) => {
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
                set(prevState => {
                    const currentLevel = prevState.getCurrentLevel();
                    const currentTask = prevState.getCurrentTask();
                    const taskKey = `${currentLevel.id}-${currentTask.id}`;
                    
                    const oldTaskScore = prevState.levelScores[taskKey] || 0;
                    const newTaskScore = Math.max(oldTaskScore, score);
                    
                    const newLevelScores = { ...prevState.levelScores, [taskKey]: newTaskScore };

                    // Recalculate total score
                    const allLevelIds = [...new Set(Object.keys(newLevelScores).map(k => k.split('-task-')[0]))];
                    const newTotalScore = allLevelIds.reduce((sum, levelId) => {
                        const level = levels.find(l => l.id === levelId);
                        if (!level) return sum;

                        const taskScores = level.tasks.map(task => newLevelScores[`${levelId}-${task.id}`] || 0);
                        const average = taskScores.length > 0 ? taskScores.reduce((a,b) => a + b, 0) / taskScores.length : 0;
                        return sum + (average || 0); // Ensure not NaN
                    }, 0);


                    // Unlock next level if needed
                    const levelIndex = levels.findIndex(l => l.id === currentLevel.id);
                    const allTasksInLevel = currentLevel.tasks;
                    const allTasksPassed = allTasksInLevel.every(
                        task => (newLevelScores[`${currentLevel.id}-${task.id}`] || 0) >= LEVEL_PASS_THRESHOLD
                    );
                    
                    let newUnlockedLevels = [...prevState.unlockedLevels];

                    if (allTasksPassed && levelIndex < levels.length - 1) {
                        const nextLevel = levels[levelIndex + 1];
                        if (!newUnlockedLevels.includes(nextLevel.id)) {
                            newUnlockedLevels.push(nextLevel.id);
                        }
                    }

                    // Move to next task or level only if the current one was passed
                    if (score >= LEVEL_PASS_THRESHOLD) {
                        if (prevState.currentTaskIndex < currentLevel.tasks.length - 1) {
                           setTimeout(() => {
                               set({ currentTaskIndex: prevState.currentTaskIndex + 1 });
                           }, 2000); // 2-second delay for celebration
                        } else { // Level finished
                           const isLastLevel = levelIndex === levels.length - 1;
                           if(!isLastLevel) {
                             const nextLevel = levels[levelIndex + 1];
                             if (newUnlockedLevels.includes(nextLevel.id)) {
                                setTimeout(() => {
                                    set({ currentLevelId: nextLevel.id, currentTaskIndex: 0 });
                                }, 2000); // 2-second delay
                             }
                           }
                        }
                    }

                    return {
                        levelScores: newLevelScores,
                        totalScore: newTotalScore,
                        unlockedLevels: newUnlockedLevels,
                    };
                });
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
