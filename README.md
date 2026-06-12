# Pannon 🌌
> A Premium Homelab Media Hub & Shared Archival Ledger

Pannon is a modern, self-contained media dashboard designed for family and friends to organize, stream, and catalog their collective library of **Movies, Audio, Books, and Games**. 

Wrapped in an **Obsidian & Gold Leaf** dark-mode visual aesthetic, it blends smooth transitions and micro-animations with a robust feature set inspired by game cabinet UI layouts.

---

## 🎨 Visual Identity & Premium Aesthetics
- **Obsidian & Gold Leaf Theme**: High-contrast, dark-mode design system utilizing tailored HSL gradients, golden border glows, and velvet card structures.
- **Dynamic Interactions**: Features micro-animations, glassmorphism filters, smooth hover card scalings, and modern CSS transitions.
- **Responsive Layout**: Adapts seamlessly to standard desktop monitors, tablets, and mobile phones.

---

## ✨ Key Features

### 📂 Catalog & Library CRUD
- **Comprehensive Catalog Feed**: Add, edit, and remove titles dynamically with a modular upload interface.
- **Personal Libraries**: Register multiple users on the local homelab network, save items to individual shelves, and manage custom curated collections (e.g. *Favorites, Sci-Fi Classics, To-Watch*).
- **Playtime & Reading Bookmarks**: Programmatic playtime tracking for audio and games, and custom page bookmarks for books (including sepia, dark, and light reading theme switches).

### 🕹️ Media Playback Cabinet & Arcade Overrides
- **Multi-Player Engine**: Custom play panel supporting embedded SoundCloud audio streams (both HTML codes and direct tracks) and interactive YouTube trailers.
- **Pannon Snake Retro**: An embedded, playable arcade game designed directly into the dashboard. Steer with arrows, survive, and track playtimes.

### 🎲 Discover Roulette
- An interactive recommender widget that cycles through catalog listings to suggest randomly chosen, unreviewed media pieces to inspire your next experience.

### 📊 Server Activity Ledger
- **Activity Feed**: Log reactions, ratings, reviews, and discovery narratives.
- **Contribution Matrix**: An interactive, GitHub-style contribution tracking grid illustrating global activity trends across the calendar year.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18.x or later)
- npm or yarn

### Installation & Run

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/pannon.git
   cd pannon
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🏗️ Architecture & Stack
- **Framework**: Next.js (App Router, Turbopack)
- **State Management**: React Context (`AuthContext`) persisted with `localStorage` for zero-setup homelab servers.
- **Styling**: Vanilla CSS Modules (custom gold glows, CSS variables, and layout resets).
- **Icons**: Lucide React.
