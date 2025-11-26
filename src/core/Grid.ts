import { Entity, Position } from '../types';

export class Grid {
  width: number;
  height: number;
  cells: Map<string, Entity[]>; // Key: "x,y", Value: Entities in that cell

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.cells = new Map();
  }

  clear() {
    this.cells.clear();
  }

  private getKey(x: number, y: number): string {
    return `${x},${y}`;
  }

  addEntity(entity: Entity) {
    const key = this.getKey(entity.position.x, entity.position.y);
    if (!this.cells.has(key)) {
      this.cells.set(key, []);
    }
    this.cells.get(key)!.push(entity);
  }

  removeEntity(entity: Entity) {
    const key = this.getKey(entity.position.x, entity.position.y);
    const entities = this.cells.get(key);
    if (entities) {
      const index = entities.findIndex(e => e.id === entity.id);
      if (index !== -1) {
        entities.splice(index, 1);
      }
      if (entities.length === 0) {
        this.cells.delete(key);
      }
    }
  }

  moveEntity(entity: Entity, newPos: Position) {
    this.removeEntity(entity);
    entity.position = { ...newPos };
    this.addEntity(entity);
  }

  getEntitiesAt(x: number, y: number): Entity[] {
    return this.cells.get(this.getKey(x, y)) || [];
  }

  isValidPosition(x: number, y: number): boolean {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  getRandomPosition(): Position {
    return {
      x: Math.floor(Math.random() * this.width),
      y: Math.floor(Math.random() * this.height)
    };
  }

  getEmptyPosition(): Position | null {
    // Try 10 times to find an empty spot, otherwise just return random
    for (let i = 0; i < 10; i++) {
      const pos = this.getRandomPosition();
      if (this.getEntitiesAt(pos.x, pos.y).length === 0) {
        return pos;
      }
    }
    return this.getRandomPosition();
  }

  getNeighbors(x: number, y: number): Position[] {
    const neighbors: Position[] = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (this.isValidPosition(nx, ny)) {
          neighbors.push({ x: nx, y: ny });
        }
      }
    }
    return neighbors;
  }
}
