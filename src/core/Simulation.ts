import { BlobEntity, FoodEntity, Genome, GroupId, FOOD_ICONS, Position } from '../types';
import { Grid } from './Grid';
import { PheromoneGrid } from './PheromoneGrid';

export class Simulation {
    grid: Grid;
    pheromones: PheromoneGrid;
    blobs: BlobEntity[] = [];
    foods: FoodEntity[] = [];

    tickCount: number = 0;
    isRunning: boolean = false;
    stopAtTick: number | null = null;

    // Settings
    foodSpawnRate: number = 5;
    speed: number = 1.0;

    // Base Genomes (Templates)
    groupTemplates: Map<GroupId, Genome> = new Map();

    // Events
    onLog: ((msg: string, type?: 'system' | 'info' | 'alert') => void) | null = null;

    // Data History
    history: { tick: number; pops: number[] }[] = [];

    constructor(width: number, height: number) {
        this.grid = new Grid(width, height);
        this.pheromones = new PheromoneGrid(width, height);
        this.initializeTemplates();
    }

    private initializeTemplates() {
        this.groupTemplates.set(0, { speed: 20, sensingRange: 3, aggression: 30, metabolism: 1, size: 1.0 });
        this.groupTemplates.set(1, { speed: 60, sensingRange: 2, aggression: 10, metabolism: 2, size: 0.8 });
        this.groupTemplates.set(2, { speed: 10, sensingRange: 5, aggression: 20, metabolism: 1, size: 1.2 });
        this.groupTemplates.set(3, { speed: 30, sensingRange: 3, aggression: 80, metabolism: 3, size: 1.1 });
    }

    spawnBlob(groupId: GroupId, pos?: Position, parentGenome?: Genome, generation: number = 1) {
        const position = pos || this.grid.getEmptyPosition();
        if (!position) return;

        const baseGenome = parentGenome || this.groupTemplates.get(groupId)!;
        const genome = this.mutate(baseGenome, generation === 1 ? 0.1 : 0.05);

        const blob: BlobEntity = {
            id: `blob-${Math.random().toString(36).substr(2, 9)}`,
            type: 'blob',
            groupId,
            position,
            energy: 100,
            age: 0,
            generation,
            facing: Math.random() * Math.PI * 2,
            state: 'forage', // Default state
            genome
        };

        this.blobs.push(blob);
        this.grid.addEntity(blob);

        if (generation > 1 && this.onLog) {
            this.onLog(`BIRTH: Gen-${generation} (Group ${groupId})`, 'info');
        }
    }

    private mutate(parent: Genome, rate: number): Genome {
        const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));
        const variance = () => 1 + (Math.random() * rate * 2 - rate);

        return {
            speed: clamp(parent.speed * variance(), 5, 100),
            sensingRange: Math.floor(clamp(parent.sensingRange * variance(), 1, 10)),
            aggression: clamp(parent.aggression * variance(), 0, 100),
            metabolism: clamp(parent.metabolism * variance(), 0.5, 5),
            size: clamp(parent.size * variance(), 0.5, 2.0)
        };
    }

    spawnFood() {
        // Cluster Growth: Try to spawn near existing food
        let position: Position | null = null;

        if (this.foods.length > 0 && Math.random() < 0.7) {
            const parent = this.foods[Math.floor(Math.random() * this.foods.length)];
            const neighbors = this.grid.getNeighbors(parent.position.x, parent.position.y);
            // Filter for empty
            const empty = neighbors.filter(p => this.grid.getEntitiesAt(p.x, p.y).length === 0);
            if (empty.length > 0) {
                position = empty[Math.floor(Math.random() * empty.length)];
            }
        }

        if (!position) {
            position = this.grid.getEmptyPosition();
        }

        if (!position) return;

        const food: FoodEntity = {
            id: `food-${Math.random().toString(36).substr(2, 9)}`,
            type: 'food',
            position,
            value: 30,
            icon: FOOD_ICONS[Math.floor(Math.random() * FOOD_ICONS.length)]
        };

        this.foods.push(food);
        this.grid.addEntity(food);
    }

    reset(blobCount: number) {
        this.grid.clear();
        this.pheromones.clear();
        this.blobs = [];
        this.foods = [];
        this.tickCount = 0;
        this.isRunning = false;
        this.stopAtTick = null;
        this.history = [];

        const blobsPerGroup = Math.floor(blobCount / 4);
        for (let g = 0; g < 4; g++) {
            for (let i = 0; i < blobsPerGroup; i++) {
                this.spawnBlob(g as GroupId);
            }
        }

        for (let i = 0; i < 30; i++) {
            this.spawnFood(); // Initial scatter
        }
    }

    start() {
        this.isRunning = true;
        this.stopAtTick = null;
    }

    pause() {
        this.isRunning = false;
        this.stopAtTick = null;
    }

    runFor(ticks: number) {
        this.stopAtTick = this.tickCount + ticks;
        this.isRunning = true;
    }

    tick() {
        if (!this.isRunning) return;

        // Auto-pause check
        if (this.stopAtTick !== null && this.tickCount >= this.stopAtTick) {
            this.pause();
            return;
        }

        this.tickCount++;

        // 1. Environment
        this.pheromones.update();
        if (Math.random() * 100 < this.foodSpawnRate * 5) {
            this.spawnFood();
        }

        // Record History
        if (this.tickCount % 5 === 0) {
            const counts = [0, 0, 0, 0];
            for (const b of this.blobs) counts[b.groupId]++;
            this.history.push({ tick: this.tickCount, pops: counts });
            if (this.history.length > 100) this.history.shift();
        }

        // 2. Update Blobs
        for (let i = this.blobs.length - 1; i >= 0; i--) {
            const blob = this.blobs[i];
            this.updateBlob(blob);
        }
    }

    private updateBlob(blob: BlobEntity) {
        const g = blob.genome;

        // Metabolism & Age
        const cost = g.metabolism + (g.speed * 0.02) + (g.sensingRange * 0.1) + (g.size * 0.2);
        blob.energy -= cost;
        blob.age++;

        // Pheromone Deposit
        this.pheromones.add(blob.position.x, blob.position.y, blob.groupId, 0.2);

        // Death Checks
        if (blob.energy <= 0) {
            this.killBlob(blob, 'starvation');
            return;
        }
        if (blob.age > 500 && Math.random() < 0.1) {
            this.killBlob(blob, 'old_age');
            return;
        }

        // State Machine Logic
        this.determineState(blob);

        // Execute State
        if (blob.state === 'mate') {
            if (blob.energy > 200) {
                this.reproduce(blob);
                return;
            } else {
                blob.state = 'forage'; // Not enough energy
            }
        }

        // Movement
        let moves = 1;
        if (Math.random() * 100 < g.speed) moves = 2;

        for (let m = 0; m < moves; m++) {
            if (blob.energy <= 0) break;
            this.processBlobMove(blob);
        }
    }

    private determineState(blob: BlobEntity) {
        // Simple priority system
        if (blob.energy > 180) {
            blob.state = 'mate';
        } else if (blob.energy < 30) {
            // Desperate
            blob.state = 'forage'; // Or flee if threatened?
        } else {
            // Check for threats or food
            // For now, default to forage/hunt based on aggression
            if (blob.genome.aggression > 60) {
                blob.state = 'hunt';
            } else {
                blob.state = 'forage';
            }
        }
    }

    private reproduce(parent: BlobEntity) {
        const neighbors = this.grid.getNeighbors(parent.position.x, parent.position.y);
        // Shuffle
        neighbors.sort(() => Math.random() - 0.5);

        for (const pos of neighbors) {
            if (this.grid.getEntitiesAt(pos.x, pos.y).length === 0) {
                parent.energy /= 2;
                this.spawnBlob(parent.groupId, pos, parent.genome, parent.generation + 1);
                parent.state = 'forage'; // Done mating
                return;
            }
        }
    }

    private processBlobMove(blob: BlobEntity) {
        const target = this.findTarget(blob);
        let nextPos = blob.position;

        if (target) {
            nextPos = this.getNextStepTowards(blob.position, target);
        } else {
            // No visual target, use Pheromones or Random
            nextPos = this.getPheromoneDirection(blob) || this.getRandomNeighbor(blob.position);
        }

        // Update facing
        const dx = nextPos.x - blob.position.x;
        const dy = nextPos.y - blob.position.y;
        if (dx !== 0 || dy !== 0) blob.facing = Math.atan2(dy, dx);

        // Move & Interact
        if (this.grid.isValidPosition(nextPos.x, nextPos.y)) {
            const entitiesAtDest = this.grid.getEntitiesAt(nextPos.x, nextPos.y);
            let blocked = false;

            for (const other of entitiesAtDest) {
                if (other.type === 'food') {
                    blob.energy += (other as FoodEntity).value;
                    this.removeFood(other as FoodEntity);
                } else if (other.type === 'blob') {
                    const otherBlob = other as BlobEntity;
                    if (otherBlob.groupId !== blob.groupId) {
                        const outcome = this.resolveConflict(blob, otherBlob);
                        if (outcome === 'win') {
                            this.killBlob(otherBlob, 'combat');
                            blob.energy += 30;
                        } else if (outcome === 'lose') {
                            this.killBlob(blob, 'combat');
                            return;
                        } else {
                            blocked = true;
                        }
                    } else {
                        blocked = true;
                    }
                }
            }

            if (!blocked) {
                this.grid.moveEntity(blob, nextPos);
            }
        }
    }

    private getPheromoneDirection(blob: BlobEntity): Position | null {
        // If Hunting, look for other group scents
        // If Foraging, look for own group (swarm)? Or avoid?

        if (blob.state === 'hunt') {
            // Find strongest scent that is NOT ours
            // Simplified: Just look for ANY other group
            // We check neighbors
        } else {
            return null; // Random walk
        }

        const neighbors = this.grid.getNeighbors(blob.position.x, blob.position.y);
        let bestPos: Position | null = null;
        let maxScent = 0.1; // Threshold

        for (const pos of neighbors) {
            let scentSum = 0;
            for (let g = 0; g < 4; g++) {
                if (g !== blob.groupId) {
                    scentSum += this.pheromones.get(pos.x, pos.y, g as GroupId);
                }
            }

            if (scentSum > maxScent) {
                maxScent = scentSum;
                bestPos = pos;
            }
        }

        return bestPos;
    }

    private findTarget(blob: BlobEntity): Position | null {
        const range = blob.genome.sensingRange;
        let bestTarget: Position | null = null;
        let minDist = Infinity;

        for (let dx = -range; dx <= range; dx++) {
            for (let dy = -range; dy <= range; dy++) {
                if (dx === 0 && dy === 0) continue;

                const tx = blob.position.x + dx;
                const ty = blob.position.y + dy;

                if (this.grid.isValidPosition(tx, ty)) {
                    const entities = this.grid.getEntitiesAt(tx, ty);
                    for (const e of entities) {
                        if (e.type === 'food' && blob.state === 'forage') {
                            const dist = Math.abs(dx) + Math.abs(dy);
                            if (dist < minDist) {
                                minDist = dist;
                                bestTarget = e.position;
                            }
                        } else if (e.type === 'blob' && (e as BlobEntity).groupId !== blob.groupId) {
                            if (blob.state === 'hunt') {
                                const dist = Math.abs(dx) + Math.abs(dy);
                                if (dist < minDist) {
                                    minDist = dist;
                                    bestTarget = e.position;
                                }
                            }
                        }
                    }
                }
            }
        }
        return bestTarget;
    }

    private getNextStepTowards(current: Position, target: Position): Position {
        const dx = target.x - current.x;
        const dy = target.y - current.y;
        if (Math.abs(dx) > Math.abs(dy)) {
            return { x: current.x + Math.sign(dx), y: current.y };
        } else {
            return { x: current.x, y: current.y + Math.sign(dy) };
        }
    }

    private getRandomNeighbor(pos: Position): Position {
        const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
        const dir = dirs[Math.floor(Math.random() * dirs.length)];
        return { x: pos.x + dir[0], y: pos.y + dir[1] };
    }

    private resolveConflict(attacker: BlobEntity, defender: BlobEntity): 'win' | 'lose' | 'draw' {
        const attScore = (attacker.genome.size * 50) + attacker.genome.aggression + (attacker.energy * 0.1);
        const defScore = (defender.genome.size * 50) + defender.genome.aggression + (defender.energy * 0.1);
        const roll = (Math.random() * 40) - 20;
        if (attScore + roll > defScore) return 'win';
        return 'lose';
    }

    private killBlob(blob: BlobEntity, reason: string) {
        this.grid.removeEntity(blob);
        const idx = this.blobs.findIndex(b => b.id === blob.id);
        if (idx !== -1) {
            this.blobs.splice(idx, 1);
            if (Math.random() < 0.05 && this.onLog) {
                this.onLog(`DEATH: ${reason} (Gen-${blob.generation})`, 'alert');
            }
        }
    }

    private removeFood(food: FoodEntity) {
        this.grid.removeEntity(food);
        const idx = this.foods.findIndex(f => f.id === food.id);
        if (idx !== -1) this.foods.splice(idx, 1);
    }
}
