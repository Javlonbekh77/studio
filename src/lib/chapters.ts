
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

export interface Chapter {
    id: string;
    title: string;
    description: string;
    levels: Level[];
    letters: string[];
}

const generateLevelsForLetters = (letters: string[], baseId: number): Level[] => {
    return letters.map((letter, index) => {
        const levelIndex = baseId + index;
        return {
            id: `level-${levelIndex}`,
            title: `Harf: ${letter}`,
            tasks: [
                { id: `task-${levelIndex * 2 - 1}`, type: 'letter', content: letter.toUpperCase() },
                { id: `task-${levelIndex * 2}`, type: 'letter', content: letter.toLowerCase() }
            ]
        };
    });
};


export const chapters: Chapter[] = [
    {
        id: 'chapter-1',
        title: "1-Bo'lim",
        description: "Eng oddiy harflar",
        letters: ['i', 'l', 't', 'o', 'n', 'a'],
        levels: [
            ...generateLevelsForLetters(['i', 'l', 't', 'o', 'n', 'a'], 1),
            {
                id: 'level-word-1',
                title: 'Imtihon',
                tasks: [
                    { id: 'task-word-1-1', type: 'word', content: 'ota' },
                    { id: 'task-word-1-2', type: 'word', content: 'non' },
                    { id: 'task-word-1-3', type: 'word', content: 'lola' },
                ]
            }
        ]
    },
    {
        id: 'chapter-2',
        title: "2-Bo'lim",
        description: "O'rtacha qiyinlik",
        letters: ['b', 'd', 'r', 's', 'u', 'e', 'm', 'k'],
        levels: [
            ...generateLevelsForLetters(['b', 'd', 'r', 's', 'u', 'e', 'm', 'k'], 7),
            {
                id: 'level-word-2',
                title: 'Imtihon',
                tasks: [
                    { id: 'task-word-2-1', type: 'word', content: 'asal' },
                    { id: 'task-word-2-2', type: 'word', content: 'maktab' },
                    { id: 'task-word-2-3', type: 'word', content: 'daftar' },
                ]
            }
        ]
    },
    {
        id: 'chapter-3',
        title: "3-Bo'lim",
        description: "Murakkab harflar",
        letters: ['f', 'g', 'h', 'j', 'p', 'q', 'v', 'x', 'y', 'z'],
        levels: [
            ...generateLevelsForLetters(['f', 'g', 'h', 'j', 'p', 'q', 'v', 'x', 'y', 'z'], 15),
            {
                id: 'level-word-3',
                title: 'Imtihon',
                tasks: [
                     { id: 'task-word-3-1', type: 'word', content: 'hayot' },
                     { id: 'task-word-3-2', type: 'word', content: 'paxta' },
                     { id: 'task-word-3-3', type: 'word', content: 'vatan' },
                ]
            }
        ]
    },
    {
        id: 'chapter-4',
        title: "4-Bo'lim",
        description: "Qo'shma harflar",
        letters: ["gʻ", "oʻ", 'sh', 'ch'],
        levels: [
            ...generateLevelsForLetters(["gʻ", "oʻ", 'sh', 'ch'], 25),
             {
                id: 'level-word-4',
                title: 'Imtihon',
                tasks: [
                     { id: 'task-word-4-1', type: 'word', content: "g'oz" },
                     { id: 'task-word-4-2', type: 'word', content: "o'rik" },
                     { id: 'task-word-4-3', type: 'word', content: 'shirin' },
                ]
            }
        ]
    },
];
