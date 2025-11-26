export type Position = {
    x: number;
    y: number;
};

export type GroupId = 0 | 1 | 2 | 3;

export interface Genome {
    speed: number;        // Chance to move extra steps (0-100)
    sensingRange: number; // Vision radius (1-10)
    aggression: number;   // Fight vs Flee chance (0-100)
    metabolism: number;   // Base energy loss per tick
    size: number;         // Physical size multiplier (0.5 - 1.5)
}

export interface Entity {
    id: string;
    type: 'blob' | 'food';
    position: Position;
}

export type BlobState = 'idle' | 'forage' | 'hunt' | 'flee' | 'mate';

export interface BlobEntity extends Entity {
    type: 'blob';
    groupId: GroupId;
    energy: number;
    age: number;
    generation: number;
    facing: number;
    state: BlobState;
    genome: Genome;
}

export interface FoodEntity extends Entity {
    type: 'food';
    value: number;
    icon: string;
}

export const FOOD_ICONS = ['🦠', '🌿', '🍄', '🥩'];
export const GROUP_COLORS = [
    '#82aaff', // Cyan/Blue
    '#c3e88d', // Lime
    '#ffcb6b', // Yellow
    '#ff5370'  // Red
];
