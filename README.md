# 🎲 Live Multiplayer Guessing Game

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-20.x-green?logo=node.js)
![Socket.io](https://img.shields.io/badge/Socket.io-4.7.2-blue?logo=socket.io)
![Express](https://img.shields.io/badge/Express-4.18-lightgrey?logo=express)
![License](https://img.shields.io/badge/license-MIT-orange)

**A real-time, chat-style multiplayer guessing game built for the Altschool Backend Engineering Program**



</div>

---


## 🌟 Overview

The **Live Multiplayer Guessing Game** is a real-time web application where friends can create game sessions, take turns being the Game Master, and compete to guess answers within a 60-second time limit. Built with a focus on **real-time communication**, **state management**, and **clean architecture**, this project demonstrates mastery of WebSockets, event-driven programming, and backend engineering best practices.

The interface is designed to feel like a modern chat application, where game events, guesses, and system messages flow naturally alongside player conversation.

---

## ✅ Features & Requirements Mapping

Every feature below directly maps to the assessment requirements:

| # | Requirement | Implementation |
|---|-------------|----------------|
| 1 | Chat-style interface | ✅ Glassmorphic UI with message bubbles, system alerts, and live input |
| 2 | Game Master creates session | ✅ `create_game` event creates room with master's socket ID as room ID |
| 3 | Players join before start | ✅ `join_game` event validates room status is `'waiting'` |
| 4 | See number of players | ✅ Live `playerCount` in game info bar + `player_update` broadcast |
| 5 | Game Master creates Q&A | ✅ `create_question` event with `/q [question] \| [answer]` command |
| 6 | >2 players to start | ✅ `start_game` validates `room.players.size > 2` |
| 7.1 | 3 attempts per player | ✅ `attemptsLeft` tracked per player, decrements on wrong guess |
| 7.2 | No joining mid-game | ✅ Validation rejects `join_game` when `status !== 'waiting'` |
| 8.1 | Round ends on correct guess | ✅ `handleGuess` detects match, ends round, reveals answer |
| 8.2 | Round ends on timeout | ✅ 60-second `setInterval` triggers `handleTimeExpired` |
| 9.1 | Others can't guess after winner | ✅ `roundEnded` flag blocks further guesses |
| 9.2 | Winner & answer displayed | ✅ `round_ended` event broadcasts winner + answer to all |
| 9.3 | 10 points to winner | ✅ `player.score += 10` on correct guess |
| 10.1 | No guessing after timeout | ✅ Same `roundEnded` flag blocks guesses |
| 10.2 | No winner displayed | ✅ `winner: null` in `round_ended` payload |
| 10.3 | No points assigned | ✅ Score logic skipped in timeout handler |
| 10.4 | Answer displayed | ✅ Answer included in `round_ended` payload |
| 11 | Live scoreboard | ✅ Sorted, real-time scoreboard with current user highlight 👑 |
| 12 | Game Master rotation | ✅ `transitionToNextRound` rotates master to next player |
| 13 | Session cleanup | ✅ `handleDisconnect` deletes room when `players.size === 0` |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                      │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  index.html (HTML + CSS + Vanilla JS + Socket.io)     │  │
│  └───────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────┘
                             │ WebSocket (Socket.io)
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                      SERVER (Node.js)                        │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  HTTP Server (Express) + Socket.io Server             │  │
│  └───────────────────────────────────────────────────────┘  │
│                             │                                │
│                             ▼                                │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              Event Layer (src/events/)                │  │
│  │   roomEvents.js  •  gameEvents.js  •  chatEvents.js   │  │
│  └───────────────────────────────────────────────────────┘  │
│                             │                                │
│                             ▼                                │
│  ┌───────────────────────────────────────────────────────┐  │
│  │            Controller Layer (src/controllers/)        │  │
│  │   roomController.js  •  gameController.js             │  │
│  │   chatController.js                                   │  │
│  └───────────────────────────────────────────────────────┘  │
│                             │                                │
│                             ▼                                │
│  ┌───────────────────────────────────────────────────────┐  │
│  │           State Management (src/utils/)               │  │
│  │              gameStore.js (In-Memory Map)             │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Why In-Memory Storage?
Game sessions are **ephemeral** — they exist only while players are connected. Using MongoDB or a database would add unnecessary latency and complexity. An in-memory `Map` provides:
- ⚡ Sub-millisecond read/write operations
- 🧹 Automatic cleanup when rooms empty
- 🎯 Perfect fit for real-time game state

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Runtime | **Node.js 20.x** | JavaScript runtime |
| Web Framework | **Express 4.18** | HTTP server & static file serving |
| Real-time | **Socket.io 4.7.2** | Bidirectional WebSocket communication |
| State | **Native Map** | In-memory game session storage |
| Frontend | **Vanilla JS + CSS3** | Lightweight, dependency-free UI |
| Environment | **dotenv** | Secure environment variable management |
| Dev Tools | **nodemon** | Auto-restart during development |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed ([Download](https://nodejs.org/))
- npm 9+ installed
- A modern web browser (Chrome, Firefox, Edge, Safari)

### Local Installation

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env
# Or manually create .env with:
# PORT=5000
# NODE_ENV=development

# 4. Start the development server
npm run dev
```

The app will be running at **http://localhost:5000**

### Production Start
```bash
npm start
```

## 🎮 How to Play

### Quick Start (Local Testing)

Open **3-4 browser tabs** at `http://localhost:5000` (or your deployed URL).

#### Step 1: Create a Game
- **Tab 1**: Enter username eg `Alice` → Click **"Create Game"**
- Copy the **Room ID** shown in the chat

#### Step 2: Join the Game
- **Tab 2**: Enter eg `Bob`, paste Room ID → **"Join Game"**
- **Tab 3**: Enter eg `Charlie`, paste Room ID → **"Join Game"**
- **Tab 4**: Enter eg `Diana`, paste Room ID → **"Join Game"**

#### Step 3: Set a Question (Game Master)
In Tab 1 (Alice), type:
```
/q What is the capital of France? | Paris
```
Press Enter. You'll see: *"Question set! Type '/start' when players are ready."*

#### Step 4: Start the Game
In Tab 1, type:
```
/start
```
Press Enter. All tabs update instantly with the question and a 60-second timer.

#### Step 5: Guess
- **Tab 2 (Bob)**: Type `London` → Enter → *"Wrong guess! 2 attempts left."*
- **Tab 3 (Charlie)**: Type `Paris` → Enter → 🎉 **WINNER!** +10 points
- Watch the **Live Scoreboard** update in real-time

#### Step 6: Next Round
The Game Master role automatically rotates. The new master can set a new question with `/q` and `/start`.

### Game Master Commands

| Command | Format | Example |
|---------|--------|---------|
| Set Question | `/q [question] \| [answer]` | `/q What is 2+2? \| 4` |
| Start Game | `/start` | `/start` |

---

## 📡 Socket.io Events Documentation

### Client → Server Events

#### `create_game`
Creates a new game session. The creator becomes the Game Master.
```javascript
// Payload
{ username: "Alice" }

// Server Response
socket.emit('game_created', { roomId: "abc123...", message: "Game created!" })
```

#### `join_game`
Joins an existing game session.
```javascript
// Payload
{ username: "Bob", roomId: "abc123..." }

// Server Response
socket.emit('game_joined', { roomId: "abc123...", message: "Joined!" })
// OR on error
socket.emit('error', { message: "Game is already in progress." })
```

#### `create_question`
Game Master sets the question and answer for the round.
```javascript
// Payload
{ question: "What is the capital of France?", answer: "Paris" }

// Server Response
socket.emit('question_created', { message: "Question created." })
```

#### `start_game`
Game Master starts the round (requires >2 players).
```javascript
// Payload: none

// Server Broadcast
io.to(roomId).emit('game_started', { question: "...", timeLeft: 60 })
```

#### `submit_guess`
Player submits a guess.
```javascript
// Payload
{ guess: "Paris" }

// Server Response (to sender)
socket.emit('guess_result', { correct: false, attemptsLeft: 2 })
// OR
socket.emit('guess_result', { correct: true, attemptsLeft: 3 })

// Server Broadcast (on round end)
io.to(roomId).emit('round_ended', { 
  winner: "Charlie", 
  answer: "paris", 
  reason: "correct_guess",
  players: [...]
})
```

#### `send_message`
Player sends a chat message.
```javascript
// Payload
{ message: "Good game!" }

// Server Broadcast
io.to(roomId).emit('receive_message', { 
  username: "Bob", 
  message: "Good game!", 
  timestamp: "2026-10-25T..." 
})
```

#### `leave_game`
Player manually leaves the room.
```javascript
// Payload: none
// Server updates player list and broadcasts
```

### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `player_update` | `{ players, playerCount, gameMasterId, status }` | Player list changed |
| `timer_update` | `{ timeLeft }` | Timer tick (every second) |
| `player_attempt_update` | `{ playerId, username, attemptsLeft }` | Player used an attempt |
| `game_master_changed` | `{ gameMasterId }` | Master role rotated |
| `next_round` | `{ newGameMasterId, newGameMasterUsername, players }` | Round transitioned |
| `error` | `{ message }` | Validation error |

---

## 📂 Project Structure

```
guessing-game/
├── public/
│   └── index.html              # Frontend UI (HTML + CSS + JS)
├── src/
│   ├── config/                 # (Reserved for future DB config)
│   ├── controllers/
│   │   ├── roomController.js   # Room lifecycle logic
│   │   ├── gameController.js   # Game play & scoring logic
│   │   └── chatController.js   # Chat messaging logic
│   ├── events/
│   │   ├── roomEvents.js       # Socket event bindings (rooms)
│   │   ├── gameEvents.js       # Socket event bindings (game)
│   │   └── chatEvents.js       # Socket event bindings (chat)
│   ├── utils/
│   │   └── gameStore.js        # In-memory Map for game state
│   └── app.js                  # Express app configuration
├── .env                        # Environment variables (not in git)
├── .gitignore
├── package.json
├── README.md
└── server.js                   # HTTP + Socket.io server entry
```

---

## 🧪 Testing Scenarios

Use these scenarios to validate all requirements:

### Scenario 1: Happy Path
- [ ] Create game with 4 players
- [ ] Game Master sets question and starts game
- [ ] Player guesses correctly → wins round, gets 10 points
- [ ] Next round starts with new Game Master

### Scenario 2: Timeout
- [ ] Start game, no one guesses correctly
- [ ] Timer reaches 0 → round ends, no winner, answer revealed

### Scenario 3: Attempt Limit
- [ ] Player makes 3 wrong guesses
- [ ] 4th guess is blocked with error message

### Scenario 4: Late Joiner
- [ ] Start a game with 3 players
- [ ] Try to join with a 4th tab → rejected with error

### Scenario 5: Disconnection & Cleanup
- [ ] All players close their tabs
- [ ] Check server logs → room is deleted

### Scenario 6: Game Master Leaves
- [ ] Game Master disconnects mid-game
- [ ] Role rotates to next player automatically

---

## 🔮 Known Limitations & Future Improvements

### Current Limitations
- Game state is lost on server restart (in-memory storage)
- No user authentication (players are anonymous)
- No persistent history of past games or scores

### Planned Improvements
- 🔐 **User Authentication**: JWT-based login with persistent profiles
- 🗄️ **Database Integration**: MongoDB for game history and leaderboards
- 🎨 **Custom Rooms**: Password-protected rooms, custom timers, difficulty levels
- 🏅 **Global Leaderboard**: Persistent rankings across sessions
- 📱 **Mobile App**: React Native companion app
- 🧪 **Unit Tests**: Jest + Supertest for controller coverage

---

## 🤝 Contributing

This is an assessment project, but feedback is welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Isaac Sackey Sackitey**  
Altschool Backend Engineering Student  
📧 Email: sackitey68@gmail.com] 
🔗 LinkedIn: https://www.linkedin.com/in/isaac-sackey-sackitey-0235672a5/

---

## 📝 Assessment Details

- **Program**: Altschool of Backend Engineering
- **Semester**: Third Semester
- **Assessment**: Assessment 1 — Guessing Game


---

<div align="center">

**Built with ❤️ and lots of ☕ for the Altschool Backend Engineering Program**

*If this project helped you, consider giving it a ⭐ on GitHub!*

</div>
