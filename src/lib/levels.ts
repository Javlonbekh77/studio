// This file is being replaced by chapters.ts to support the new chapter-based learning structure.
// It is now deprecated and will be removed in a future step.

export const LEVEL_PASS_THRESHOLD = 70;

export interface Task {
    id: string;
    type: 'letter' | 'word';
    content: string;
}

export interface Level {
    id: string;
    title: string;
    tasks: Task[];
}
