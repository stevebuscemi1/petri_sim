# Contributing to Petri Sim

First off, thank you for considering contributing to Petri Sim! 🧫

## How Can I Contribute?

### Reporting Bugs 🐛

Before creating bug reports, please check existing issues to avoid duplicates. When you create a bug report, include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps to reproduce the problem**
- **Provide specific examples** (screenshots, recordings)
- **Describe the behavior you observed** and what you expected
- **Include your environment details** (OS, browser, Node.js version)

### Suggesting Enhancements ✨

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion:

- **Use a clear and descriptive title**
- **Provide a detailed description** of the suggested enhancement
- **Explain why this enhancement would be useful**
- **Include mockups or examples** if applicable

### Pull Requests 🔧

- Fill in the required template
- Follow the TypeScript coding style used throughout the project
- Include comments for complex logic
- Update documentation (README.md) if needed
- Test your changes thoroughly

## Development Process

### Setup
```bash
git clone https://github.com/stevebuscemi1/petri_sim.git
cd petri_sim
npm install
npm run dev
```

### Code Style
- Use **TypeScript** with strict mode
- Follow existing naming conventions:
  - `camelCase` for variables and functions
  - `PascalCase` for classes and types
  - `UPPER_SNAKE_CASE` for constants
- Use **meaningful variable names**
- Add **JSDoc comments** for public methods
- Keep lines under 100 characters when practical

### Testing Changes
- Test in multiple browsers (Chrome, Firefox, Safari)
- Verify performance with 1000+ ticks
- Check responsive behavior at different window sizes
- Test all UI controls and modal interactions

### Commit Messages
Use clear, descriptive commit messages:
```
feat: Add cross-group hybridization
fix: Correct pheromone decay calculation
docs: Update README with new features
style: Format code with prettier
refactor: Simplify blob movement logic
```

Prefix types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code formatting (no logic changes)
- `refactor`: Code restructuring
- `perf`: Performance improvements
- `test`: Adding tests
- `chore`: Maintenance tasks

## Project Structure

```
src/
├── core/          # Simulation engine
├── ui/            # Rendering and UI management
├── types.ts       # TypeScript definitions
├── main.ts        # Entry point
└── style.css      # Dark Science theme
```

## Areas for Contribution

### High Priority
- [ ] Variable grid sizes
- [ ] Customizable mutation parameters UI
- [ ] Save/Load simulation states
- [ ] Advanced statistics dashboard
- [ ] Performance optimizations for large populations

### Medium Priority
- [ ] Cross-group hybridization
- [ ] Environmental hazards (toxic zones)
- [ ] Seasonal food scarcity patterns
- [ ] Replay/playback mode
- [ ] More visualization options

### Good First Issues
- [ ] Add keyboard shortcuts
- [ ] Improve mobile responsiveness
- [ ] Add more emoji food icons
- [ ] Enhance tooltip information
- [ ] Add sound effects (optional toggle)

## Questions?

Feel free to open an issue with the `question` label or reach out via GitHub Discussions.

## Code of Conduct

Be respectful, constructive, and collaborative. We're all here to learn and build something cool together! 🚀

---

**Thank you for contributing to Petri.Sim!** 🧬

E-mail: minequest.subsystem972@passinbox.com
