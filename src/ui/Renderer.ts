import { Simulation } from '../core/Simulation';
import { GROUP_COLORS, BlobEntity } from '../types';

export class Renderer {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    sim: Simulation;

    cellSize: number = 0;
    showHeatmap: boolean = false;
    showVector: boolean = true;
    showGrid: boolean = true;

    onBlobClick: ((blob: BlobEntity | null) => void) | null = null;
    tooltip: HTMLElement;
    selectedBlobId: string | null = null;

    constructor(canvas: HTMLCanvasElement, sim: Simulation) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.sim = sim;

        // Create Tooltip
        this.tooltip = document.createElement('div');
        this.tooltip.className = 'canvas-tooltip';
        this.canvas.parentElement?.appendChild(this.tooltip);

        this.resize();

        // Resize Observer for robust responsiveness
        const observer = new ResizeObserver(() => this.resize());
        if (this.canvas.parentElement) {
            observer.observe(this.canvas.parentElement);
        }

        // Click Handler
        this.canvas.addEventListener('click', (e) => this.handleClick(e));

        // Hover Handler
        this.canvas.addEventListener('mousemove', (e) => this.handleHover(e));
        this.canvas.addEventListener('mouseleave', () => { this.tooltip.style.display = 'none'; });
    }

    resize() {
        const container = this.canvas.parentElement;
        if (!container) return;

        // Fit to container (Maximize)
        const size = Math.max(0, Math.min(container.clientWidth, container.clientHeight));
        this.canvas.width = size;
        this.canvas.height = size;

        this.cellSize = size / this.sim.grid.width;
    }

    handleHover(e: MouseEvent) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const gx = Math.floor(x / this.cellSize);
        const gy = Math.floor(y / this.cellSize);

        const entities = this.sim.grid.getEntitiesAt(gx, gy);
        const blob = entities.find(e => e.type === 'blob') as BlobEntity | undefined;

        if (blob) {
            this.tooltip.style.display = 'block';
            this.tooltip.style.left = `${x + 15}px`;
            this.tooltip.style.top = `${y + 15}px`;
            this.tooltip.innerHTML = `
        <div class="row"><span class="label">ID</span> <span class="val">${blob.id.split('-')[1]}</span></div>
        <div class="row"><span class="label">GRP</span> <span class="val" style="color:${GROUP_COLORS[blob.groupId]}">${blob.groupId}</span></div>
        <div class="row"><span class="label">NRG</span> <span class="val">${Math.floor(blob.energy)}</span></div>
        <div class="row"><span class="label">STA</span> <span class="val">${blob.state}</span></div>
      `;
        } else {
            this.tooltip.style.display = 'none';
        }
    }

    handleClick(e: MouseEvent) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const gx = Math.floor(x / this.cellSize);
        const gy = Math.floor(y / this.cellSize);

        const entities = this.sim.grid.getEntitiesAt(gx, gy);
        const blob = entities.find(e => e.type === 'blob') as BlobEntity | undefined;

        if (this.onBlobClick) {
            this.onBlobClick(blob || null);
        }
    }

    draw() {
        if (this.cellSize <= 0) return;

        // Clear
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Heatmap (Pheromones)
        if (this.showHeatmap) {
            for (let y = 0; y < this.sim.grid.height; y++) {
                for (let x = 0; x < this.sim.grid.width; x++) {
                    let totalIntensity = 0;
                    let r = 0, g = 0, b = 0;

                    for (let grp = 0; grp < 4; grp++) {
                        const val = this.sim.pheromones.get(x, y, grp as any);
                        if (val > 0.05) {
                            const hex = GROUP_COLORS[grp];
                            const bigint = parseInt(hex.slice(1), 16);
                            r += ((bigint >> 16) & 255) * val;
                            g += ((bigint >> 8) & 255) * val;
                            b += (bigint & 255) * val;
                            totalIntensity += val;
                        }
                    }

                    if (totalIntensity > 0.05) {
                        this.ctx.fillStyle = `rgba(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)}, ${Math.min(0.6, totalIntensity)})`;
                        this.ctx.fillRect(x * this.cellSize, y * this.cellSize, this.cellSize, this.cellSize);
                    }
                }
            }
        }

        // Draw Grid
        if (this.showGrid) {
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();

            for (let x = 0; x <= this.sim.grid.width; x++) {
                this.ctx.moveTo(x * this.cellSize, 0);
                this.ctx.lineTo(x * this.cellSize, this.canvas.height);
            }
            for (let y = 0; y <= this.sim.grid.height; y++) {
                this.ctx.moveTo(0, y * this.cellSize);
                this.ctx.lineTo(this.canvas.width, y * this.cellSize);
            }
            this.ctx.stroke();
        }

        // Draw Foods
        this.ctx.font = `${this.cellSize * 0.7}px monospace`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillStyle = '#ffffff';

        for (const food of this.sim.foods) {
            const cx = (food.position.x + 0.5) * this.cellSize;
            const cy = (food.position.y + 0.5) * this.cellSize;
            this.ctx.fillText(food.icon, cx, cy);
        }

        // Draw Blobs
        for (const blob of this.sim.blobs) {
            const cx = (blob.position.x + 0.5) * this.cellSize;
            const cy = (blob.position.y + 0.5) * this.cellSize;
            const radius = (this.cellSize * 0.35) * blob.genome.size;

            const isSelected = blob.id === this.selectedBlobId;
            const color = isSelected ? '#FFFFFF' : GROUP_COLORS[blob.groupId];

            this.ctx.strokeStyle = color;
            this.ctx.fillStyle = color;
            this.ctx.lineWidth = isSelected ? 3 : 2;

            if (isSelected) {
                this.ctx.shadowBlur = 15;
                this.ctx.shadowColor = '#FFFFFF';
            } else {
                this.ctx.shadowBlur = 0;
            }

            // Circle Body
            this.ctx.globalAlpha = 0.8;
            this.ctx.beginPath();
            this.ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalAlpha = 1.0;
            this.ctx.shadowBlur = 0;

            // Vector Line (Heading)
            if (this.showVector || isSelected) {
                const headLen = radius * 1.5;
                const hx = cx + Math.cos(blob.facing) * headLen;
                const hy = cy + Math.sin(blob.facing) * headLen;

                this.ctx.beginPath();
                this.ctx.moveTo(cx, cy);
                this.ctx.lineTo(hx, hy);
                this.ctx.stroke();
            }
        }
    }
}
