import { Simulation } from '../core/Simulation';
import { Renderer } from './Renderer';
import { BlobEntity, GROUP_COLORS, Genome, GroupId } from '../types';

export class UIManager {
    sim: Simulation;
    renderer: Renderer;

    // Elements
    btnStart: HTMLButtonElement;
    btnPause: HTMLButtonElement;
    btnReset: HTMLButtonElement;
    btnExport: HTMLButtonElement;

    // Step & Speed
    btnStep10: HTMLButtonElement;
    btnStep100: HTMLButtonElement;
    btnStep1k: HTMLButtonElement;
    btnSlower: HTMLButtonElement;
    btnFaster: HTMLButtonElement;
    speedDisplay: HTMLElement;

    inputBlobs: HTMLInputElement;
    inputFood: HTMLInputElement;

    tickCounter: HTMLElement;
    popCounter: HTMLElement;
    logContainer: HTMLElement;
    inspectorContent: HTMLElement;

    chartCanvas: HTMLCanvasElement;
    chartCtx: CanvasRenderingContext2D;

    selectedBlobId: string | null = null;

    // Gene Editor
    btnGeneEditor: HTMLButtonElement;
    geneModal: HTMLElement;
    btnCloseModal: HTMLButtonElement;
    btnTargetIndividual: HTMLButtonElement;
    btnTargetGroup: HTMLButtonElement;
    targetName: HTMLElement;
    btnApplyGenes: HTMLButtonElement;
    btnResetGenes: HTMLButtonElement;

    geneSliders: {
        speed: HTMLInputElement;
        sensing: HTMLInputElement;
        aggression: HTMLInputElement;
        metabolism: HTMLInputElement;
        size: HTMLInputElement;
    };

    geneValues: {
        speed: HTMLElement;
        sensing: HTMLElement;
        aggression: HTMLElement;
        metabolism: HTMLElement;
        size: HTMLElement;
    };

    seqBars: {
        speed: HTMLElement;
        sensing: HTMLElement;
        aggression: HTMLElement;
        metabolism: HTMLElement;
        size: HTMLElement;
    };

    editorMode: 'individual' | 'group' = 'individual';
    editorTargetGroup: GroupId | null = null;

    constructor(sim: Simulation, renderer: Renderer) {
        this.sim = sim;
        this.renderer = renderer;

        // Bind Elements
        this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
        this.btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
        this.btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
        this.btnExport = document.getElementById('btn-export') as HTMLButtonElement;

        this.btnStep10 = document.getElementById('btn-step-10') as HTMLButtonElement;
        this.btnStep100 = document.getElementById('btn-step-100') as HTMLButtonElement;
        this.btnStep1k = document.getElementById('btn-step-1k') as HTMLButtonElement;

        this.btnSlower = document.getElementById('btn-slower') as HTMLButtonElement;
        this.btnFaster = document.getElementById('btn-faster') as HTMLButtonElement;
        this.speedDisplay = document.getElementById('speed-display')!;

        this.inputBlobs = document.getElementById('blob-count') as HTMLInputElement;
        this.inputFood = document.getElementById('food-rate') as HTMLInputElement;

        this.tickCounter = document.getElementById('tick-counter')!;
        this.popCounter = document.getElementById('population-counter')!;
        this.logContainer = document.getElementById('sim-log')!;
        this.inspectorContent = document.getElementById('inspector-content')!;

        this.chartCanvas = document.getElementById('pop-chart') as HTMLCanvasElement;
        this.chartCtx = this.chartCanvas.getContext('2d')!;

        // Gene Editor Elements
        this.btnGeneEditor = document.getElementById('btn-gene-editor') as HTMLButtonElement;
        this.geneModal = document.getElementById('gene-editor-modal')!;
        this.btnCloseModal = document.getElementById('close-gene-editor') as HTMLButtonElement;
        this.btnTargetIndividual = document.getElementById('target-individual') as HTMLButtonElement;
        this.btnTargetGroup = document.getElementById('target-group') as HTMLButtonElement;
        this.targetName = document.getElementById('target-name')!;
        this.btnApplyGenes = document.getElementById('btn-apply-genes') as HTMLButtonElement;
        this.btnResetGenes = document.getElementById('btn-reset-genes') as HTMLButtonElement;

        this.geneSliders = {
            speed: document.getElementById('gene-speed') as HTMLInputElement,
            sensing: document.getElementById('gene-sensing') as HTMLInputElement,
            aggression: document.getElementById('gene-aggression') as HTMLInputElement,
            metabolism: document.getElementById('gene-metabolism') as HTMLInputElement,
            size: document.getElementById('gene-size') as HTMLInputElement,
        };

        this.geneValues = {
            speed: document.getElementById('spd-val')!,
            sensing: document.getElementById('sns-val')!,
            aggression: document.getElementById('agr-val')!,
            metabolism: document.getElementById('met-val')!,
            size: document.getElementById('siz-val')!,
        };

        this.seqBars = {
            speed: document.getElementById('seq-bar-spd')!,
            sensing: document.getElementById('seq-bar-sns')!,
            aggression: document.getElementById('seq-bar-agr')!,
            metabolism: document.getElementById('seq-bar-met')!,
            size: document.getElementById('seq-bar-siz')!,
        };

        // Connect Simulation Log
        this.sim.onLog = (msg, type) => this.log(msg, type);

        // Connect Renderer Click
        this.renderer.onBlobClick = (blob) => this.selectBlob(blob);

        this.setupListeners();
        this.setupToggles();
        this.setupGeneEditor();
        this.log('SYSTEM_READY', 'system');
    }

    setupListeners() {
        // Controls
        this.btnStart.addEventListener('click', () => {
            if (!this.sim.isRunning && this.sim.tickCount === 0) {
                this.sim.reset(parseInt(this.inputBlobs.value));
                this.log(`SIMULATION_INIT [POP:${this.inputBlobs.value}]`, 'system');
            } else {
                this.log('SIMULATION_RESUME', 'system');
            }
            this.sim.start();
            this.updateButtons();
        });

        this.btnPause.addEventListener('click', () => {
            this.sim.pause();
            this.log('SIMULATION_HALT', 'system');
            this.updateButtons();
        });

        this.btnReset.addEventListener('click', () => {
            this.sim.pause();
            this.sim.reset(parseInt(this.inputBlobs.value));
            this.log('SIMULATION_PURGE', 'system');
            this.updateButtons();
            this.updateStats();
        });

        // Step Buttons
        const step = (n: number) => {
            this.sim.runFor(n);
            this.updateButtons();
            this.log(`AUTO_RUN_INIT [TARGET: +${n} TICKS]`, 'info');
        };

        this.btnStep10.addEventListener('click', () => step(10));
        this.btnStep100.addEventListener('click', () => step(100));
        this.btnStep1k.addEventListener('click', () => step(1000));

        // Speed Buttons
        this.btnSlower.addEventListener('click', () => {
            this.sim.speed = Math.max(0.1, this.sim.speed / 2);
            this.updateSpeedDisplay();
        });

        this.btnFaster.addEventListener('click', () => {
            this.sim.speed = Math.min(50, this.sim.speed * 2);
            this.updateSpeedDisplay();
        });

        this.inputFood.addEventListener('change', () => {
            this.sim.foodSpawnRate = parseInt(this.inputFood.value);
            this.log(`PARAM_UPDATE [FOOD_RATE:${this.sim.foodSpawnRate}]`, 'system');
        });

        this.btnExport.addEventListener('click', () => this.exportData());
    }

    setupGeneEditor() {
        // Open/Close Modal
        this.btnGeneEditor.addEventListener('click', () => this.openGeneEditor());
        this.btnCloseModal.addEventListener('click', () => this.closeGeneEditor());

        // Click outside to close
        this.geneModal.addEventListener('click', (e) => {
            if (e.target === this.geneModal) this.closeGeneEditor();
        });

        // Target Mode Buttons
        this.btnTargetIndividual.addEventListener('click', () => {
            this.editorMode = 'individual';
            this.btnTargetIndividual.classList.add('primary');
            this.btnTargetGroup.classList.remove('primary');
            this.loadGeneValues();
        });

        this.btnTargetGroup.addEventListener('click', () => {
            this.editorMode = 'group';
            this.btnTargetIndividual.classList.remove('primary');
            this.btnTargetGroup.classList.add('primary');
            this.loadGeneValues();
        });

        // Slider Updates
        this.geneSliders.speed.addEventListener('input', (e) => {
            const val = (e.target as HTMLInputElement).value;
            this.geneValues.speed.textContent = val;
            this.updateSeqBar('speed', parseFloat(val), 5, 100);
        });

        this.geneSliders.sensing.addEventListener('input', (e) => {
            const val = (e.target as HTMLInputElement).value;
            this.geneValues.sensing.textContent = val;
            this.updateSeqBar('sensing', parseFloat(val), 1, 10);
        });

        this.geneSliders.aggression.addEventListener('input', (e) => {
            const val = (e.target as HTMLInputElement).value;
            this.geneValues.aggression.textContent = val;
            this.updateSeqBar('aggression', parseFloat(val), 0, 100);
        });

        this.geneSliders.metabolism.addEventListener('input', (e) => {
            const val = parseFloat((e.target as HTMLInputElement).value);
            this.geneValues.metabolism.textContent = val.toFixed(1);
            this.updateSeqBar('metabolism', val, 0.5, 5);
        });

        this.geneSliders.size.addEventListener('input', (e) => {
            const val = parseFloat((e.target as HTMLInputElement).value);
            this.geneValues.size.textContent = val.toFixed(1);
            this.updateSeqBar('size', val, 0.5, 2);
        });

        // Apply/Reset
        this.btnApplyGenes.addEventListener('click', () => this.applyGenes());
        this.btnResetGenes.addEventListener('click', () => this.loadGeneValues());
    }

    openGeneEditor() {
        this.loadGeneValues();
        this.geneModal.style.display = 'flex';
        this.log('GENE_EDITOR_OPEN', 'info');
    }

    closeGeneEditor() {
        this.geneModal.style.display = 'none';
        this.log('GENE_EDITOR_CLOSE', 'info');
    }

    loadGeneValues() {
        let genome: Genome | null = null;

        if (this.editorMode === 'individual') {
            if (this.selectedBlobId) {
                const blob = this.sim.blobs.find(b => b.id === this.selectedBlobId);
                if (blob) {
                    genome = blob.genome;
                    this.targetName.textContent = `BLOB_${blob.id.split('-')[1]}`;
                } else {
                    this.targetName.textContent = 'NONE';
                }
            } else {
                this.targetName.textContent = 'NONE';
            }
        } else {
            // Group mode - use selected blob's group or default
            if (this.selectedBlobId) {
                const blob = this.sim.blobs.find(b => b.id === this.selectedBlobId);
                if (blob) {
                    this.editorTargetGroup = blob.groupId;
                    genome = this.sim.groupTemplates.get(blob.groupId) || null;
                    this.targetName.textContent = `GROUP_${blob.groupId}`;
                } else {
                    this.targetName.textContent = 'NONE';
                }
            } else {
                this.targetName.textContent = 'NONE';
            }
        }

        if (genome) {
            this.geneSliders.speed.value = genome.speed.toString();
            this.geneSliders.sensing.value = genome.sensingRange.toString();
            this.geneSliders.aggression.value = genome.aggression.toString();
            this.geneSliders.metabolism.value = genome.metabolism.toString();
            this.geneSliders.size.value = genome.size.toString();

            this.geneValues.speed.textContent = genome.speed.toFixed(1);
            this.geneValues.sensing.textContent = genome.sensingRange.toString();
            this.geneValues.aggression.textContent = genome.aggression.toFixed(1);
            this.geneValues.metabolism.textContent = genome.metabolism.toFixed(1);
            this.geneValues.size.textContent = genome.size.toFixed(1);

            this.updateSeqBar('speed', genome.speed, 5, 100);
            this.updateSeqBar('sensing', genome.sensingRange, 1, 10);
            this.updateSeqBar('aggression', genome.aggression, 0, 100);
            this.updateSeqBar('metabolism', genome.metabolism, 0.5, 5);
            this.updateSeqBar('size', genome.size, 0.5, 2);
        }
    }

    updateSeqBar(gene: string, value: number, min: number, max: number) {
        const percent = ((value - min) / (max - min)) * 100;
        const bar = this.seqBars[gene as keyof typeof this.seqBars];
        if (bar) bar.style.width = `${percent}%`;
    }

    applyGenes() {
        const newGenome: Genome = {
            speed: parseFloat(this.geneSliders.speed.value),
            sensingRange: parseInt(this.geneSliders.sensing.value),
            aggression: parseFloat(this.geneSliders.aggression.value),
            metabolism: parseFloat(this.geneSliders.metabolism.value),
            size: parseFloat(this.geneSliders.size.value),
        };

        if (this.editorMode === 'individual') {
            if (this.selectedBlobId) {
                const blob = this.sim.blobs.find(b => b.id === this.selectedBlobId);
                if (blob) {
                    blob.genome = newGenome;
                    this.log(`GENE_EDIT: INDIVIDUAL_${blob.id.split('-')[1]}`, 'system');
                    this.renderInspector(blob);
                }
            }
        } else {
            // Group mode
            if (this.editorTargetGroup !== null) {
                this.sim.groupTemplates.set(this.editorTargetGroup, newGenome);
                const groupBlobs = this.sim.blobs.filter(b => b.groupId === this.editorTargetGroup);
                for (const blob of groupBlobs) {
                    blob.genome = { ...newGenome };
                }
                this.log(`GENE_EDIT: GROUP_${this.editorTargetGroup} [${groupBlobs.length} MODIFIED]`, 'system');
            }
        }

        this.closeGeneEditor();
    }

    updateSpeedDisplay() {
        this.speedDisplay.innerText = `${this.sim.speed}x`;
        this.log(`SPEED_SET: ${this.sim.speed}x`, 'system');
    }

    setupToggles() {
        const toggles = document.querySelectorAll('.icon-btn');

        // Vector View (Eye)
        toggles[0].addEventListener('click', () => {
            this.renderer.showVector = !this.renderer.showVector;
            toggles[0].classList.toggle('active');
            this.log(`VIEW_MODE: VECTORS ${this.renderer.showVector ? 'ON' : 'OFF'}`, 'info');
        });

        // Heatmap (Thermometer)
        toggles[1].addEventListener('click', () => {
            this.renderer.showHeatmap = !this.renderer.showHeatmap;
            toggles[1].classList.toggle('active');
            this.log(`VIEW_MODE: HEATMAP ${this.renderer.showHeatmap ? 'ON' : 'OFF'}`, 'info');
        });

        // Grid (Hash)
        toggles[2].addEventListener('click', () => {
            this.renderer.showGrid = !this.renderer.showGrid;
            toggles[2].classList.toggle('active');
            this.log(`VIEW_MODE: GRID ${this.renderer.showGrid ? 'ON' : 'OFF'}`, 'info');
        });
    }

    updateButtons() {
        this.btnStart.disabled = this.sim.isRunning;
        this.btnPause.disabled = !this.sim.isRunning;
    }

    updateStats() {
        this.tickCounter.innerText = this.sim.tickCount.toString();
        this.popCounter.innerText = this.sim.blobs.length.toString();

        // Count per group
        const counts = [0, 0, 0, 0];
        for (const blob of this.sim.blobs) {
            counts[blob.groupId]++;
        }

        for (let i = 0; i < 4; i++) {
            const el = document.getElementById(`pop-${i}`);
            if (el) el.innerText = counts[i].toString();
        }

        // Update Inspector if selected blob exists
        if (this.selectedBlobId) {
            const blob = this.sim.blobs.find(b => b.id === this.selectedBlobId);
            if (blob) {
                this.renderInspector(blob);
            } else {
                this.inspectorContent.innerHTML = '<div class="empty-state">SPECIMEN_LOST</div>';
                this.selectedBlobId = null;
            }
        }

        this.drawChart();
    }

    selectBlob(blob: BlobEntity | null) {
        if (!blob) {
            this.selectedBlobId = null;
            this.renderer.selectedBlobId = null;
            this.inspectorContent.innerHTML = '<div class="empty-state">NO_SELECTION</div>';
            return;
        }

        this.selectedBlobId = blob.id;
        this.renderer.selectedBlobId = blob.id;
        this.renderInspector(blob);
        this.log(`SPECIMEN_SELECTED: ${blob.id}`, 'info');
    }

    renderInspector(blob: BlobEntity) {
        const g = blob.genome;
        const color = GROUP_COLORS[blob.groupId];

        this.inspectorContent.innerHTML = `
      <div style="border-left: 4px solid ${color}; padding-left: 0.5rem;">
        <div style="font-weight: bold; color: ${color}">ID: ${blob.id}</div>
        <div style="font-size: 0.8rem; opacity: 0.7">GRP: ${blob.groupId} | GEN: ${blob.generation}</div>
      </div>
      <div style="margin-top: 0.5rem; display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; font-size: 0.85rem;">
        <div>STATE: <span style="color: #fff">${blob.state.toUpperCase()}</span></div>
        <div>AGE: ${blob.age}</div>
        <div>NRG: ${Math.floor(blob.energy)}</div>
      </div>
      <div style="margin-top: 0.5rem; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 0.5rem;">
        <div style="font-size: 0.75rem; letter-spacing: 1px; margin-bottom: 0.25rem;">GENOME_SEQ</div>
        <div class="stat-row" data-tooltip="Speed: Movement probability"><span>SPD</span> <span>${g.speed.toFixed(1)}</span></div>
        <div class="stat-row" data-tooltip="Sensing Range: Vision radius"><span>SNS</span> <span>${g.sensingRange}</span></div>
        <div class="stat-row" data-tooltip="Aggression: Combat tendency"><span>AGR</span> <span>${g.aggression.toFixed(1)}</span></div>
        <div class="stat-row" data-tooltip="Metabolism: Energy cost per tick"><span>MET</span> <span>${g.metabolism.toFixed(2)}</span></div>
        <div class="stat-row" data-tooltip="Size: Physical scale"><span>SIZ</span> <span>${g.size.toFixed(2)}</span></div>
      </div>
    `;
    }

    drawChart() {
        const ctx = this.chartCtx;
        const w = this.chartCanvas.width;
        const h = this.chartCanvas.height;
        const history = this.sim.history;

        ctx.clearRect(0, 0, w, h);

        // Background
        ctx.fillStyle = '#0b0d10';
        ctx.fillRect(0, 0, w, h);

        if (history.length < 2) return;

        const maxPop = Math.max(...history.map(h => h.pops.reduce((a, b) => a + b, 0)), 50);

        // Draw lines for each group
        for (let g = 0; g < 4; g++) {
            ctx.strokeStyle = GROUP_COLORS[g];
            ctx.lineWidth = 1.5;
            ctx.beginPath();

            for (let i = 0; i < history.length; i++) {
                const x = (i / (history.length - 1)) * w;
                const y = h - ((history[i].pops[g] / maxPop) * h);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
    }

    exportData() {
        const headers = ['Tick', 'Group0', 'Group1', 'Group2', 'Group3'];
        const rows = this.sim.history.map(h => [h.tick, ...h.pops].join(','));
        const csv = [headers.join(','), ...rows].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `petri_sim_data_${Date.now()}.csv`;
        a.click();
        this.log('DATA_EXPORT_COMPLETE', 'system');
    }

    log(message: string, type: 'system' | 'info' | 'alert' = 'info') {
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.innerText = `> ${message}`;
        this.logContainer.appendChild(entry);
        this.logContainer.scrollTop = this.logContainer.scrollHeight;
    }
}
