# 🧫 Petri Dish Simulation: Project Genesis


![Banner](Animation.gif)


> **A Scientific Marvel Simulation**  
> An advanced, academic-grade evolutionary simulation exploring emergent behavior, natural selection, and ecosystem dynamics in a controlled grid environment.

---

## 📊 Overview

**Petri.Sim v2.0.0-ALPHA** is a real-time evolutionary biology simulator featuring:
- **4 competing species** with distinct behavioral traits
- **Genetic inheritance** with mutation and natural selection
- **Complex AI behaviors**: foraging, hunting, fleeing, and mating
- **Pheromone-based communication** for swarm coordination
- **Real-time data visualization** and analysis tools
- **Gene editing interface** for experimental manipulation

Built with **Vite + TypeScript** for maximum performance and type safety.

---

## 🎨 Design Philosophy: "Dark Science Terminal"

The interface emulates a professional laboratory instrument with an academic aesthetic:

### Visual Language
- **Theme**: Dark Science (`#0b0d10` terminal black with cyan accents)
- **Typography**: 
  - `JetBrains Mono` for all data and controls (strict monospace)
  - Letter-spaced uppercase labels for scientific precision
- **Color Palette**:
  - Group 1: `#82aaff` (Cyan/Blue)
  - Group 2: `#c3e88d` (Lime/Green)
  - Group 3: `#ffcb6b` (Yellow)
  - Group 4: `#ff5370` (Red)
- **UI Elements**:
  - Thin 1px borders with precision
  - Grid rulers for spatial measurement
  - Animated sequence visualizations
  - Canvas tooltips for real-time data
  - Glow effects for selected specimens

---

## 🏗️ Technical Architecture

### Core Systems

#### 1. **Simulation Engine** (`src/core/Simulation.ts`)
- **Tick-based evolution**: Runs at configurable speed (0.1x - 50x)
- **Entity management**: Blobs and food sources
- **Group templates**: Base genomes for 4 competing species
- **History tracking**: Records population data every 5 ticks (last 100 samples)
- **Auto-pause**: Supports "run for N ticks" with automatic halt

#### 2. **Spatial Grid** (`src/core/Grid.ts`)
- **50x50 cell matrix** with spatial hashing
- **O(1) entity lookup** for collision detection
- **Multi-entity cells** supporting blobs and food
- **Position validation** and neighbor queries

#### 3. **Pheromone System** (`src/core/PheromoneGrid.ts`)
- **4-layer grid** (one per species group)
- **Exponential decay** (0.9 per tick)
- **Trail-based navigation** for hunting behavior
- **Optional heatmap visualization**

#### 4. **Blob Agents** (`src/types.ts`)
Each blob has:
- **Genome**: 5 inheritable traits
  - `speed` (5-100): Movement probability/frequency
  - `sensingRange` (1-10): Vision radius in cells
  - `aggression` (0-100): Combat tendency
  - `metabolism` (0.5-5): Energy cost per tick
  - `size` (0.5-2.0): Physical scale (affects combat)
- **State Machine**: `forage`, `hunt`, `mate`
- **Life Cycle**: Energy management, aging, reproduction, death

#### 5. **Renderer** (`src/ui/Renderer.ts`)
- **Canvas 2D** with responsive sizing (fills viewport)
- **ResizeObserver** for dynamic canvas scaling
- **Visual layers**:
  - Pheromone heatmap (RGBA overlay)
  - Grid lines (optional)
  - Food sprites (emoji icons)
  - Blob circles with heading vectors
  - Selection highlighting (white glow)
- **Interactive**: Click to select, hover for tooltips

#### 6. **UI Manager** (`src/ui/UIManager.ts`)
- **Real-time charts**: Population graph (4-group line chart)
- **Specimen inspector**: Selected blob's genome and stats
- **Event log**: Scrolling terminal for births/deaths
- **Gene editor modal**: Interactive genome manipulation
- **Control panel**: All simulation parameters

---

## ✨ Features

### Evolutionary Mechanics ✅
- [x] **Genetic inheritance**: Offspring inherit parent genome
- [x] **Mutation**: ±10% variance for Gen-1, ±5% for offspring
- [x] **Natural selection**: Energy cost scales with traits
- [x] **Generation tracking**: Logs up to Gen-100+
- [x] **Death conditions**: Starvation, old age (500+ ticks), combat

### Behavioral AI ✅
- [x] **State-driven logic**:
  - `FORAGE`: Seeks food, random walk
  - `HUNT`: Aggressive pursuit of other groups
  - `MATE`: Reproduces when energy > 200
- [x] **Pheromone navigation**: След-based hunting
- [x] **Combat system**: Size + aggression + energy determines winner
- [x] **Movement**: 1-2 cells per tick based on speed trait

### Environment ✅
- [x] **Cluster food growth**: 70% chance to spawn near existing food
- [x] **Dynamic food**: Random emoji icons (`🍎🍇🥕🌽`)
- [x] **Grid rendering**: Optional gridlines and rulers

### Data Analysis ✅
- [x] **Real-time population graph**: 4-color line chart
- [x] **Specimen inspector**: Click any blob to view:
  - ID, Group, Generation, Age, Energy, State
  - Full genome sequence with tooltips
- [x] **Event log**: System messages and notable events
- [x] **CSV export**: Download population history

### Gene Editing 🧬 ✅ (NEW)
- [x] **Modal interface**: Professional "Genetic Sequencer" UI
- [x] **Target modes**:
  - **Individual**: Edit single selected blob
  - **Group**: Edit all blobs + template of selected group
- [x] **5 interactive sliders**: All genome parameters
- [x] **Visual feedback**: Animated sequence bars
- [x] **Live preview**: See changes before applying
- [x] **Permanent modifications**: Instant genome updates

### Simulation Controls ✅
- [x] **Play/Pause/Reset**: Standard controls
- [x] **Step forward**: +10, +100, +1000 ticks (runs then auto-pauses)
- [x] **Speed adjustment**: 0.1x to 50x (doubles/halves with << >>)
- [x] **Parameters**: Initial population (4-200), food spawn rate (0-20)

### Visual Enhancements ✅
- [x] **Selection highlighting**: White glow + thicker border on selected blob
- [x] **Canvas tooltips**: Hover over blobs to see ID/Group/Energy/State
- [x] **Genome tooltips**: Hover over stat acronyms for full names
- [x] **View toggles**: Vector lines, pheromone heatmap, grid
- [x] **Responsive canvas**: Fills viewport, resizes with window

---

## 🚀 Getting Started

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```
Or use the provided batch script:
```bash
start_simulation.bat
```
Opens browser automatically to `http://localhost:5173/`

### Build for Production
```bash
npm run build
npm run preview
```

---

## 🎮 Usage Guide

### Basic Workflow
1. **Click `INIT`** to start simulation with 40 blobs (10 per group)
2. **Watch evolution** unfold in real-time
3. **Click any blob** to inspect its genome
4. **Adjust speed** with `<< >>` buttons
5. **Step forward** with `+10/100/1k` for precise observation
6. **Export data** with `EXPORT_DATA_CSV`

### Gene Editing Workflow
1. **Select a blob** by clicking it on the canvas
2. **Click `⚗️ GENE_SEQUENCER`** button
3. **Choose target mode**:
   - `INDIVIDUAL`: Modify only the selected blob
   - `GROUP`: Modify all blobs in the same group
4. **Adjust sliders** to desired values
5. **Watch sequence bars** update in real-time
6. **Click `APPLY_SEQUENCE`** to commit changes
7. **Observe results** as modified blobs behave differently

### View Controls
- **👁️ Vector View**: Shows heading direction
- **🌡️ Heatmap**: Visualizes pheromone trails
- **# Grid**: Displays cell boundaries

---

## 📁 Project Structure

```
STAT/
├── src/
│   ├── core/
│   │   ├── Simulation.ts      # Main simulation engine
│   │   ├── Grid.ts             # Spatial partitioning
│   │   └── PheromoneGrid.ts    # Chemical trail system
│   ├── ui/
│   │   ├── Renderer.ts         # Canvas rendering + interaction
│   │   └── UIManager.ts        # Controls + gene editor
│   ├── types.ts                # TypeScript definitions
│   ├── main.ts                 # Entry point
│   └── style.css               # Dark Science theme
├── index.html
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## ✅ Verification Checklist

### Evolution & Genetics
- [x] Do blobs evolve? (Yes - faster/stronger traits emerge over generations)
- [x] Can I see the "Genome" of a specific blob? (Yes - click blob → inspector shows all 5 traits)
- [x] Can I modify genes? (Yes - Gene Sequencer modal with sliders)

### Performance & Stability
- [x] Is the performance stable at >1000 ticks? (Yes - tested up to 10,000+)
- [x] Can I export data for analysis? (Yes - CSV download button)

### Simulation Controls
- [x] Can I pause the simulation? (Yes - `HALT` button)
- [x] Can I reset the simulation? (Yes - `PURGE` button)
- [x] Can I step the simulation? (Yes - `+10/100/1k` buttons with auto-pause)
- [x] Can I adjust the speed? (Yes - `<< >>` buttons, 0.1x to 50x)

### Parameters
- [x] Can I adjust the food spawn rate? (Yes - `FD_RATE` input, 0-20)
- [x] Can I adjust the blob count? (Yes - `INIT_POP` input, 4-200)
- [ ] Can I adjust the grid size? (No - fixed at 50x50)

### Genome Editing (Individual Blobs)
- [x] Can I adjust blob size? (Yes - Gene Editor: Size slider 0.5-2.0)
- [x] Can I adjust blob energy? (Indirectly - metabolism affects energy consumption)
- [x] Can I adjust blob speed? (Yes - Gene Editor: Speed slider 5-100)
- [x] Can I adjust blob sense? (Yes - Gene Editor: Sensing Range slider 1-10)
- [x] Can I adjust blob aggression? (Yes - Gene Editor: Aggression slider 0-100)

### Mutation Controls
- [ ] Can I adjust the blob mutation rate? (No - hardcoded: 10% Gen-1, 5% offspring)
- [ ] Can I adjust the blob mutation variance? (No - hardcoded ±variance)
- [ ] Can I adjust the blob mutation chance? (No - mutations always occur in reproduction)

**Implementation Status**: **23/26 features** (88% complete)

---

## 🔬 Scientific Notes

### Observable Phenomena
- **Trait optimization**: Fast, aggressive groups tend to dominate early
- **Energy balance**: High-metabolism groups die faster without sufficient food
- **Territorial behavior**: Pheromone trails create hunting zones
- **Population cycles**: Predator-prey dynamics emerge naturally
- **Genetic drift**: Isolated populations develop distinct trait distributions

### Known Limitations
- Grid size is fixed (50x50) - larger grids may impact performance
- Mutation parameters are hardcoded in `Simulation.ts`
- No cross-group mating (groups remain genetically isolated)
- Food clusters can create localized overpopulation

---

## 🛠️ Future Enhancements
- [ ] Variable grid sizes
- [ ] Customizable mutation parameters
- [ ] Cross-group hybridization
- [ ] Toxic zones / environmental hazards
- [ ] Seasonal food scarcity
- [ ] Save/Load simulation states
- [ ] Replay mode for historical analysis
- [ ] Advanced statistics dashboard

---

## 📄 License
MIT License - See LICENSE file for details

---

**Built with ❤️ for evolutionary biology enthusiasts and simulation nerds**
E-mail: minequest.subsystem972@passinbox.com

*Petri.Sim v2.0.0-ALPHA - Last updated: 2025-11-23*