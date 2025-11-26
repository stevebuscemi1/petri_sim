import './style.css';
import { Simulation } from './core/Simulation';
import { Renderer } from './ui/Renderer';
import { UIManager } from './ui/UIManager';

// Init
const canvas = document.getElementById('sim-canvas') as HTMLCanvasElement;
const sim = new Simulation(50, 50);
const renderer = new Renderer(canvas, sim);
const ui = new UIManager(sim, renderer);

// Game Loop
let lastTickTime = 0;

function loop(timestamp: number) {
    // 1. Handle Simulation Tick
    // Base interval is 1000ms. Speed 2x -> 500ms. Speed 10x -> 100ms.
    const interval = 1000 / sim.speed;

    if (timestamp - lastTickTime > interval) {
        if (sim.isRunning) {
            sim.tick();
            ui.updateStats();
        }
        lastTickTime = timestamp;
    }

    // 2. Render (Every frame)
    renderer.draw();

    requestAnimationFrame(loop);
}

// Start Loop
requestAnimationFrame(loop);

// Initial Reset to show something (empty grid)
sim.reset(40);
sim.pause(); // Start paused
ui.updateButtons();
ui.updateStats();
