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

const UZBEK_ALPHABET = "A,B,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,X,Y,Z,Gʻ,Oʻ,Sh,Ch".split(',');

const generateLevels = (): Level[] => {
    const letterLevels: Level[] = UZBEK_ALPHABET.map((letter, index) => ({
        id: `level-${index + 1}`,
        title: `Harf: ${letter}`,
        tasks: [
            { id: `task-${index * 2 + 1}`, type: 'letter', content: letter.toUpperCase() },
            { id: `task-${index * 2 + 2}`, type: 'letter', content: letter.toLowerCase() }
        ]
    }));
    
    // Simple word levels for demonstration
    const wordLevels: Level[] = [
        {
            id: 'word-1',
            title: 'Soʻz: ONA',
            tasks: [{ id: 'task-word-1', type: 'word', content: 'ONA' }]
        },
        {
            id: 'word-2',
            title: 'Soʻz: OTA',
            tasks: [{ id: 'task-word-2', type: 'word', content: 'OTA' }]
        },
        {
            id: 'word-3',
            title: 'Soʻz: NON',
            tasks: [{ id: 'task-word-3', type: 'word', content: 'NON' }]
        }
    ];

    return [...letterLevels, ...wordLevels];
};


export const levels: Level[] = generateLevels();
