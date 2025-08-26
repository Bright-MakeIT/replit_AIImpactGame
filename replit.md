# AI 역기능 시뮬레이션 게임

## Overview

This is an educational web-based simulation role-playing game designed for classroom use that explores the negative effects of AI systems. The game simulates the interactions between different stakeholders in the digital platform ecosystem and their impact on society. Players take turns playing different roles (platform operators, creators, government officials, and citizen activists) across 5 rounds, making decisions that affect 7 different social metrics in real-time.

The game is built as a pure client-side web application using vanilla HTML, CSS, and JavaScript with Chart.js for data visualization. It features a turn-based gameplay system where each player's actions have measurable effects on societal indicators like platform engagement, citizen trust, and social conflict.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Single-page application**: Built with vanilla JavaScript, HTML5, and CSS3
- **Component-based design**: Modular JavaScript class structure with the main `AISimulationGame` class managing game state
- **Real-time visualization**: Chart.js integration for dynamic metric tracking and display
- **Responsive design**: CSS Grid and Flexbox for adaptive layouts across devices
- **Configuration-driven gameplay**: JSON-based game configuration system for easy modification of game rules and effects

### Game Logic System
- **Turn-based mechanics**: Sequential player turns across 5 rounds with state persistence
- **Metric calculation engine**: Real-time calculation of 7 social indicators based on player actions
- **Action-effect system**: JSON configuration mapping player actions to quantified social outcomes
- **Game state management**: Complete game history tracking and state serialization
- **Role-based permissions**: Different action sets available based on current player role

### Data Management
- **Local storage**: Client-side game state persistence using browser localStorage
- **JSON configuration**: External game-config.json for defining player actions, effects, and game parameters
- **State serialization**: Complete game state can be saved and restored for session continuity
- **History tracking**: Comprehensive logging of all player actions and their cumulative effects

### User Interface Design
- **Dashboard-style layout**: Real-time metrics displayed in card-based grid system
- **Interactive controls**: Dynamic action selection based on current player role
- **Visual feedback**: Color-coded metrics, animations, and status indicators
- **Accessibility features**: Semantic HTML structure with ARIA labels and keyboard navigation support

## External Dependencies

### JavaScript Libraries
- **Chart.js**: Data visualization library for rendering real-time metric charts and progress indicators
- **Font Awesome**: Icon library providing consistent iconography throughout the interface

### Browser APIs
- **localStorage API**: For persisting game state across browser sessions
- **Canvas API**: Used by Chart.js for rendering interactive charts and visualizations
- **CSS Grid and Flexbox**: Modern layout systems for responsive design

### External Resources
- **CDN delivery**: Chart.js and Font Awesome loaded via CDN for reliable external dependency management
- **Web fonts**: System fonts with fallbacks for cross-platform compatibility

The application is designed to be completely self-contained with minimal external dependencies, making it suitable for educational environments with varying internet connectivity.