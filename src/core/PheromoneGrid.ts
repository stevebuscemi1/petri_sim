import { GroupId } from '../types';

export class PheromoneGrid {
    width: number;
    height: number;
    // 4 Layers, one for each group
    layers: Float32Array[];

    constructor(width: number, height: number) {
        this.width = width;
        this.height = height;
        this.layers = [
            new Float32Array(width * height),
            new Float32Array(width * height),
            new Float32Array(width * height),
            new Float32Array(width * height)
        ];
    }

    add(x: number, y: number, groupId: GroupId, amount: number) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) return;
        const idx = y * this.width + x;
        this.layers[groupId][idx] = Math.min(1.0, this.layers[groupId][idx] + amount);
    }

    get(x: number, y: number, groupId: GroupId): number {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) return 0;
        return this.layers[groupId][y * this.width + x];
    }

    update() {
        // Decay all layers
        const decayRate = 0.95; // 5% decay per tick
        const size = this.width * this.height;

        for (let g = 0; g < 4; g++) {
            const grid = this.layers[g];
            for (let i = 0; i < size; i++) {
                if (grid[i] > 0.01) {
                    grid[i] *= decayRate;
                } else {
                    grid[i] = 0;
                }
            }
        }
    }

    clear() {
        for (let g = 0; g < 4; g++) {
            this.layers[g].fill(0);
        }
    }
}
