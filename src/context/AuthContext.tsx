"use client"
import React, { createContext, useContext, useState, useEffect } from 'react'

export interface MediaItem {
  id: string
  title: string
  creator: string // Director, Author, Artist, Studio
  year: number
  genre: string
  type: 'movie' | 'book' | 'music' | 'game'
  coverUrl: string
  duration?: string // e.g. "2h 49m" or "42m"
  pages?: number // e.g. 384 pages
  streamUrl: string // Mock stream URL or snake-arcade
  description: string
  tags: string[]
  uploadedBy: string // Username of uploader
}

export interface DiaryLog {
  id: string
  userId: string // Logged in username
  mediaId: string
  mediaType: 'movie' | 'book' | 'music' | 'game'
  rating: number // 1 to 5 stars
  recommended: boolean // thumbs up/down
  loggedAt: string
  discoveryDate: string
  discoveryStory: string
  review: string
  liked: boolean
}

export interface User {
  username: string
  email: string
  avatar: string
}

export interface BookBookmark {
  page: number
  fontSize: 'sm' | 'md' | 'lg'
  theme: 'dark' | 'sepia' | 'light'
  dateSaved: string
}

export interface MovieBookmark {
  timestamp: number
  dateSaved: string
}

interface AuthContextType {
  user: User | null
  login: (username: string, email: string) => boolean
  signup: (username: string, email: string) => boolean
  logout: () => void
  accounts: User[] // Registered local accounts database
  
  // Shared Catalog State
  catalog: MediaItem[]
  uploadMedia: (media: Omit<MediaItem, 'id' | 'uploadedBy'>) => void
  updateMedia: (id: string, media: Omit<MediaItem, 'id' | 'uploadedBy'>) => void
  deleteMedia: (id: string) => void
  
  // User Personal Library Collections
  userLibrary: string[] // List of mediaIds in current user's library
  addToLibrary: (mediaId: string) => void
  removeFromLibrary: (mediaId: string) => void
  
  // Custom Library Shelves/Collections
  customCollections: Record<string, string[]> // Shelves for current user: { shelfName: mediaIds[] }
  createCollection: (name: string) => void
  addMediaToCollection: (collectionName: string, mediaId: string) => void
  removeMediaFromCollection: (collectionName: string, mediaId: string) => void
  
  // Simulated Playtime / Experience Trackers
  playtimes: Record<string, number> // Key: "username_mediaId", Value: minutes played
  incrementPlaytime: (mediaId: string, minutes: number) => void
  
  // Reviews & logs database
  diary: DiaryLog[]
  addLog: (log: Omit<DiaryLog, 'id' | 'userId'>) => void
  deleteLog: (logId: string) => void
  
  // Bookmarks
  bookBookmarks: Record<string, BookBookmark> // Key: "username_mediaId"
  saveBookBookmark: (mediaId: string, bookmark: BookBookmark) => void
  movieBookmarks: Record<string, MovieBookmark> // Key: "username_mediaId"
  saveMovieBookmark: (mediaId: string, timestamp: number) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const INITIAL_CATALOG: MediaItem[] = [
  // MOVIES
  {
    id: 'm1',
    title: 'Interstellar',
    creator: 'Christopher Nolan',
    year: 2014,
    genre: 'Sci-Fi / Adventure',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=600&auto=format&fit=crop&q=80',
    duration: '2h 49m',
    streamUrl: 'https://www.youtube.com/watch?v=zSWdZAIBjSU',
    description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
    tags: ['Sci-Fi', 'Classic', 'Epic'],
    uploadedBy: 'system'
  },
  {
    id: 'm2',
    title: 'Dune: Part Two',
    creator: 'Denis Villeneuve',
    year: 2024,
    genre: 'Sci-Fi / Action',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    duration: '2h 46m',
    streamUrl: 'https://www.youtube.com/watch?v=Way9Dexny3w',
    description: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.',
    tags: ['Sci-Fi', 'Atmospheric', 'Action'],
    uploadedBy: 'system'
  },
  {
    id: 'm3',
    title: 'Inception',
    creator: 'Christopher Nolan',
    year: 2010,
    genre: 'Sci-Fi / Thriller',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop&q=80',
    duration: '2h 28m',
    streamUrl: 'https://www.youtube.com/watch?v=YoHD9XEInc0',
    description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea.',
    tags: ['Sci-Fi', 'MindBending', 'Action'],
    uploadedBy: 'system'
  },
  {
    id: 'm4',
    title: 'Spirited Away',
    creator: 'Hayao Miyazaki',
    year: 2001,
    genre: 'Animation / Fantasy',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
    duration: '2h 5m',
    streamUrl: 'https://www.youtube.com/watch?v=ByXuk9QqQkk',
    description: 'During her family\'s move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits.',
    tags: ['Animation', 'StudioGhibli', 'Fantasy'],
    uploadedBy: 'system'
  },
  {
    id: 'm5',
    title: 'The Matrix',
    creator: 'Lana & Lilly Wachowski',
    year: 1999,
    genre: 'Sci-Fi / Action',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80',
    duration: '2h 16m',
    streamUrl: 'https://www.youtube.com/watch?v=vKQi3bBA1y8',
    description: 'When a beautiful stranger leads computer hacker Neo to a forbidding underworld, he discovers the shocking truth about his reality.',
    tags: ['Sci-Fi', 'Cyberpunk', 'Classic'],
    uploadedBy: 'system'
  },
  {
    id: 'm6',
    title: 'Spider-Man: Into the Spider-Verse',
    creator: 'Bob Persichetti',
    year: 2018,
    genre: 'Animation / Action',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?w=600&auto=format&fit=crop&q=80',
    duration: '1h 57m',
    streamUrl: 'https://www.youtube.com/watch?v=g4Hbz2jLxLk',
    description: 'Teen Miles Morales becomes the Spider-Man of his universe, and must join with five spider-powered individuals from other dimensions to stop a threat.',
    tags: ['Animation', 'Superhero', 'VisualMasterpiece'],
    uploadedBy: 'system'
  },
  {
    id: 'm7',
    title: 'Blade Runner 2049',
    creator: 'Denis Villeneuve',
    year: 2017,
    genre: 'Sci-Fi / Drama',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    duration: '2h 44m',
    streamUrl: 'https://www.youtube.com/watch?v=gCcx85zlyz4',
    description: 'A new blade runner, LAPD Officer K, unearths a long-buried secret that has the potential to plunge what is left of society into chaos.',
    tags: ['Sci-Fi', 'Cyberpunk', 'Atmospheric'],
    uploadedBy: 'system'
  },
  {
    id: 'm8',
    title: 'Whiplash',
    creator: 'Damien Chazelle',
    year: 2014,
    genre: 'Drama / Music',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=600&auto=format&fit=crop&q=80',
    duration: '1h 46m',
    streamUrl: 'https://www.youtube.com/watch?v=7d_jQyG8DQY',
    description: 'A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an instructor who will stop at nothing to realize a student\'s potential.',
    tags: ['Drama', 'Intense', 'Music'],
    uploadedBy: 'system'
  },
  {
    id: 'm9',
    title: 'The Dark Knight',
    creator: 'Christopher Nolan',
    year: 2008,
    genre: 'Action / Crime / Thriller',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=600&auto=format&fit=crop&q=80',
    duration: '2h 32m',
    streamUrl: 'https://www.youtube.com/watch?v=EXeTwQWrcwY',
    description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    tags: ['Action', 'Comic', 'Masterpiece'],
    uploadedBy: 'system'
  },
  {
    id: 'm10',
    title: 'Everything Everywhere All at Once',
    creator: 'Daniel Kwan, Daniel Scheinert',
    year: 2022,
    genre: 'Sci-Fi / Action / Comedy',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    duration: '2h 19m',
    streamUrl: 'https://www.youtube.com/watch?v=wxN1T1UxQ2A',
    description: 'A middle-aged Chinese immigrant is swept up into an insane adventure in which she alone can save existence by exploring other universes and connecting with the lives she could have led.',
    tags: ['Sci-Fi', 'Multiverse', 'Acclaimed'],
    uploadedBy: 'system'
  },
  {
    id: 'm11',
    title: 'Princess Mononoke',
    creator: 'Hayao Miyazaki',
    year: 1997,
    genre: 'Animation / Fantasy / Adventure',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=600&auto=format&fit=crop&q=80',
    duration: '2h 14m',
    streamUrl: 'https://www.youtube.com/watch?v=4OiM_ABiZg4',
    description: 'On a journey to find the cure for a Tatarigami\'s curse, Ashitaka finds himself in the middle of a war between the forest gods and Tatara, a mining colony. In this quest he also meets San, the Mononoke Hime.',
    tags: ['Animation', 'StudioGhibli', 'Fantasy'],
    uploadedBy: 'system'
  },
  {
    id: 'm12',
    title: 'Parasite',
    creator: 'Bong Joon Ho',
    year: 2019,
    genre: 'Thriller / Drama / Comedy',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=600&auto=format&fit=crop&q=80',
    duration: '2h 12m',
    streamUrl: 'https://www.youtube.com/watch?v=5xH0HfJHsaY',
    description: 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',
    tags: ['Thriller', 'Masterpiece', 'OscarWinner'],
    uploadedBy: 'system'
  },
  {
    id: 'm13',
    title: 'Spider-Man: Across the Spider-Verse',
    creator: 'Joaquim Dos Santos, Kemp Powers',
    year: 2023,
    genre: 'Animation / Action / Sci-Fi',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1608889175123-8ec330b86f84?w=600&auto=format&fit=crop&q=80',
    duration: '2h 20m',
    streamUrl: 'https://www.youtube.com/watch?v=shW9i6k8cB0',
    description: 'Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence. When the heroes clash on how to handle a new threat, Miles must redefine what it means to be a hero.',
    tags: ['Animation', 'Superhero', 'VisualSpectacle'],
    uploadedBy: 'system'
  },
  {
    id: 'm14',
    title: 'Your Name.',
    creator: 'Makoto Shinkai',
    year: 2016,
    genre: 'Animation / Romance / Drama',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1495107334309-fcf20504a5ab?w=600&auto=format&fit=crop&q=80',
    duration: '1h 46m',
    streamUrl: 'https://www.youtube.com/watch?v=s0wTdCGKrJY',
    description: 'Two strangers find themselves linked in a bizarre way. When a connection is formed, will distance be the only thing to keep them apart?',
    tags: ['Animation', 'Romance', 'Heartwarming'],
    uploadedBy: 'system'
  },
  {
    id: 'm15',
    title: 'Pulp Fiction',
    creator: 'Quentin Tarantino',
    year: 1994,
    genre: 'Crime / Drama',
    type: 'movie',
    coverUrl: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=600&auto=format&fit=crop&q=80',
    duration: '2h 34m',
    streamUrl: 'https://www.youtube.com/watch?v=s7EdQ4FqbhY',
    description: 'The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.',
    tags: ['Crime', 'CultClassic', 'NonLinear'],
    uploadedBy: 'system'
  },
  
  // BOOKS
  {
    id: 'b1',
    title: 'Project Hail Mary',
    creator: 'Andy Weir',
    year: 2021,
    genre: 'Sci-Fi / Thriller',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
    pages: 476,
    streamUrl: 'mock-book-reader',
    description: 'Ryland Grace is the sole survivor on a desperate, last-chance mission to save humanity from an extinction-level threat.',
    tags: ['Sci-Fi', 'HardScience', 'PageTurner'],
    uploadedBy: 'system'
  },
  {
    id: 'b2',
    title: 'Neuromancer',
    creator: 'William Gibson',
    year: 1984,
    genre: 'Cyberpunk',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&auto=format&fit=crop&q=80',
    pages: 271,
    streamUrl: 'mock-book-reader',
    description: 'A burnt-out computer hacker is hired by a mysterious employer to pull off the ultimate hack.',
    tags: ['Cyberpunk', 'Classic', 'Foundational'],
    uploadedBy: 'system'
  },
  {
    id: 'b3',
    title: 'Dune',
    creator: 'Frank Herbert',
    year: 1965,
    genre: 'Sci-Fi / Space Opera',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&auto=format&fit=crop&q=80',
    pages: 604,
    streamUrl: 'mock-book-reader',
    description: 'Set on the desert planet Arrakis, Dune is the story of the boy Paul Atreides, who would become the mysterious man known as Muad\'Dib.',
    tags: ['Sci-Fi', 'Masterpiece', 'Epic'],
    uploadedBy: 'system'
  },
  {
    id: 'b4',
    title: 'The Hobbit',
    creator: 'J.R.R. Tolkien',
    year: 1937,
    genre: 'Fantasy / Classic',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1621351183012-e2f9972dd9bf?w=600&auto=format&fit=crop&q=80',
    pages: 310,
    streamUrl: 'mock-book-reader',
    description: 'Bilbo Baggins is a hobbit who enjoys a comfortable, unambitious life, rarely traveling any farther than his pantry. But his contentment is disturbed when the wizard Gandalf and a company of dwarves arrive on his doorstep.',
    tags: ['Fantasy', 'Adventure', 'Classic'],
    uploadedBy: 'system'
  },
  {
    id: 'b5',
    title: 'Atomic Habits',
    creator: 'James Clear',
    year: 2018,
    genre: 'Self-Improvement',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?w=600&auto=format&fit=crop&q=80',
    pages: 320,
    streamUrl: 'mock-book-reader',
    description: 'No matter your goals, Atomic Habits offers a proven framework for improving every day. James Clear reveals practical strategies that will teach you how to form good habits, break bad ones, and master the tiny behaviors that lead to remarkable results.',
    tags: ['Growth', 'Psychology', 'Productivity'],
    uploadedBy: 'system'
  },
  {
    id: 'b6',
    title: '1984',
    creator: 'George Orwell',
    year: 1949,
    genre: 'Dystopian / Fiction',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?w=600&auto=format&fit=crop&q=80',
    pages: 328,
    streamUrl: 'mock-book-reader',
    description: 'Winston Smith toes the Party line, rewriting history to satisfy the Ministry of Truth. With every lie he writes, Winston grows to hate the Party that seeks power for its own sake and persecutes those who dare to commit thoughtcrimes.',
    tags: ['Dystopian', 'Political', 'Classic'],
    uploadedBy: 'system'
  },
  {
    id: 'b7',
    title: 'The Martian',
    creator: 'Andy Weir',
    year: 2011,
    genre: 'Sci-Fi / Adventure',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=600&auto=format&fit=crop&q=80',
    pages: 369,
    streamUrl: 'mock-book-reader',
    description: 'Six days ago, astronaut Mark Watney became one of the first people to walk on Mars. Now, he\'s sure he\'ll be the first person to die there.',
    tags: ['Sci-Fi', 'Survival', 'Witty'],
    uploadedBy: 'system'
  },
  {
    id: 'b8',
    title: 'Snow Crash',
    creator: 'Neal Stephenson',
    year: 1992,
    genre: 'Sci-Fi / Cyberpunk',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1544256718-3bcf237f3974?w=600&auto=format&fit=crop&q=80',
    pages: 470,
    streamUrl: 'mock-book-reader',
    description: 'In reality, Hiro Protagonist delivers pizza for Uncle Enzo\'s CosoNostra Pizza Inc., but in the Metaverse he\'s a warrior prince. Plunging headlong into the enigma of a new computer virus that\'s striking down hackers everywhere, he races along the neon-lit streets.',
    tags: ['Cyberpunk', 'VirtualReality', 'Action'],
    uploadedBy: 'system'
  },
  {
    id: 'b9',
    title: 'Brave New World',
    creator: 'Aldous Huxley',
    year: 1932,
    genre: 'Dystopian / Sci-Fi',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=600&auto=format&fit=crop&q=80',
    pages: 268,
    streamUrl: 'mock-book-reader',
    description: 'A masterpiece of dystopian fiction, this book anticipates developments in reproductive technology, sleep-learning, psychological manipulation, and classical conditioning that combine to profoundly change society.',
    tags: ['Dystopian', 'Philosophical', 'Classic'],
    uploadedBy: 'system'
  },
  {
    id: 'b10',
    title: 'Hyperion',
    creator: 'Dan Simmons',
    year: 1989,
    genre: 'Sci-Fi / Space Opera',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=600&auto=format&fit=crop&q=80',
    pages: 482,
    streamUrl: 'mock-book-reader',
    description: 'On the eve of Armageddon, with the entire galaxy at war, seven pilgrims embark on a final voyage to the legendary Time Tombs on Hyperion, seeking answers from the Shrike.',
    tags: ['Sci-Fi', 'SpaceOpera', 'Intricate'],
    uploadedBy: 'system'
  },
  {
    id: 'b11',
    title: 'The Name of the Wind',
    creator: 'Patrick Rothfuss',
    year: 2007,
    genre: 'Fantasy / Adventure',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80',
    pages: 662,
    streamUrl: 'mock-book-reader',
    description: 'Told in Kvothe\'s own voice, this is the tale of the magically gifted young man who grows to be the most notorious wizard the world has ever seen.',
    tags: ['Fantasy', 'Lyrical', 'Adventure'],
    uploadedBy: 'system'
  },
  {
    id: 'b12',
    title: 'Foundation',
    creator: 'Isaac Asimov',
    year: 1951,
    genre: 'Sci-Fi / Classic',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=600&auto=format&fit=crop&q=80',
    pages: 255,
    streamUrl: 'mock-book-reader',
    description: 'For twelve thousand years the Galactic Empire has ruled supreme. Now it is dying. But only Hari Seldon, creator of the revolutionary science of psychohistory, can see into the future.',
    tags: ['Sci-Fi', 'GrandScale', 'Classic'],
    uploadedBy: 'system'
  },
  {
    id: 'b13',
    title: 'Deep Work',
    creator: 'Cal Newport',
    year: 2016,
    genre: 'Self-Improvement / Productivity',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&auto=format&fit=crop&q=80',
    pages: 304,
    streamUrl: 'mock-book-reader',
    description: 'One of the most valuable skills in our economy is becoming increasingly rare. If you master this skill, you\'ll achieve extraordinary results. Deep work is the ability to focus without distraction on a cognitively demanding task.',
    tags: ['Productivity', 'Focus', 'NonFiction'],
    uploadedBy: 'system'
  },
  {
    id: 'b14',
    title: 'The Fellowship of the Ring',
    creator: 'J.R.R. Tolkien',
    year: 1954,
    genre: 'Fantasy / Classic',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    pages: 398,
    streamUrl: 'mock-book-reader',
    description: 'The first volume in the epic fantasy trilogy, following the hobbit Frodo Baggins as he inherits the One Ring and begins his quest to destroy it in the fires of Mount Doom.',
    tags: ['Fantasy', 'WorldBuilding', 'Classic'],
    uploadedBy: 'system'
  },
  {
    id: 'b15',
    title: 'Sapiens: A Brief History of Humankind',
    creator: 'Yuval Noah Harari',
    year: 2011,
    genre: 'History / Science / Non-Fiction',
    type: 'book',
    coverUrl: 'https://images.unsplash.com/photo-1447069387593-a5de0862481e?w=600&auto=format&fit=crop&q=80',
    pages: 443,
    streamUrl: 'mock-book-reader',
    description: 'From a renowned historian comes a groundbreaking narrative of humanity\'s creation and evolution, exploring how biology and history have defined us and enhanced our understanding of what it means to be human.',
    tags: ['History', 'Philosophy', 'Enlightening'],
    uploadedBy: 'system'
  },

  // MUSIC
  {
    id: 'mu1',
    title: 'Random Access Memories',
    creator: 'Daft Punk',
    year: 2013,
    genre: 'Electronic / Nu-Disco',
    type: 'music',
    coverUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=600&auto=format&fit=crop&q=80',
    duration: '1h 14m',
    streamUrl: 'https://soundcloud.com/daftpunk/get-lucky',
    description: 'Daft Punk pays tribute to the late 1970s and early 1980s American music, particularly from Los Angeles.',
    tags: ['Electronic', 'Disco', 'Audiophile'],
    uploadedBy: 'system'
  },
  {
    id: 'mu2',
    title: 'Dark Side of the Moon',
    creator: 'Pink Floyd',
    year: 1973,
    genre: 'Progressive Rock',
    type: 'music',
    coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    duration: '42m 50s',
    streamUrl: 'https://soundcloud.com/pinkfloyd/money',
    description: 'The Dark Side of the Moon is the eighth studio album by the English rock band Pink Floyd. It explores themes of conflict, greed, time, and mental illness.',
    tags: ['ProgRock', 'Psychedelic', 'Masterpiece'],
    uploadedBy: 'system'
  },
  {
    id: 'mu3',
    title: 'After Hours',
    creator: 'The Weeknd',
    year: 2020,
    genre: 'R&B / Synth-pop',
    type: 'music',
    coverUrl: 'https://images.unsplash.com/photo-1583795128727-6ec3642408f8?w=600&auto=format&fit=crop&q=80',
    duration: '56m 12s',
    streamUrl: 'https://soundcloud.com/theweeknd/blinding-lights',
    description: 'After Hours is the fourth studio album by Canadian singer the Weeknd. It is a concept album focusing on promiscuity, overindulgence, and regret.',
    tags: ['Pop', 'R&B', 'SynthWave'],
    uploadedBy: 'system'
  },
  {
    id: 'mu4',
    title: 'Kind of Blue',
    creator: 'Miles Davis',
    year: 1959,
    genre: 'Jazz / Modal Jazz',
    type: 'music',
    coverUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=600&auto=format&fit=crop&q=80',
    duration: '45m 44s',
    streamUrl: 'https://soundcloud.com/miles-davis-official/so-what',
    description: 'Kind of Blue is a studio album by American jazz trumpeter Miles Davis. It is regarded by many critics as jazz\'s greatest record, Davis\'s masterpiece, and one of the most influential albums of all time.',
    tags: ['Jazz', 'Trumpet', 'Classic'],
    uploadedBy: 'system'
  },
  {
    id: 'mu5',
    title: 'Discovery',
    creator: 'Daft Punk',
    year: 2001,
    genre: 'Electronic / House',
    type: 'music',
    coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=600&auto=format&fit=crop&q=80',
    duration: '1h 0m',
    streamUrl: 'https://soundcloud.com/daftpunk/one-more-time',
    description: 'Discovery is the second studio album by the French electronic music duo Daft Punk. It marks a shift from the Chicago house sound of their debut album to a synthpop, house, and disco-inspired aesthetic.',
    tags: ['House', 'Electro', 'Dance'],
    uploadedBy: 'system'
  },
  {
    id: 'mu6',
    title: 'Nightcall',
    creator: 'Kavinsky',
    year: 2013,
    genre: 'Electronic / Synthwave',
    type: 'music',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80',
    duration: '4m 19s',
    streamUrl: 'https://soundcloud.com/deadcruiser/nightcall',
    description: 'A classic synthwave track featuring haunting vocoder vocals, famously featured in the opening credits of the neo-noir film Drive.',
    tags: ['Synthwave', 'Moody', 'Driving'],
    uploadedBy: 'system'
  },
  {
    id: 'mu7',
    title: 'Strobe',
    creator: 'deadmau5',
    year: 2009,
    genre: 'Electronic / Progressive House',
    type: 'music',
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80',
    duration: '10m 37s',
    streamUrl: 'https://soundcloud.com/deadmau5/strobe',
    description: 'Widely considered one of the greatest progressive house tracks of all time, Strobe builds a beautiful melodic pattern into a heavy peak.',
    tags: ['ProgHouse', 'EDM', 'Melodic'],
    uploadedBy: 'system'
  },
  {
    id: 'mu8',
    title: 'Intro',
    creator: 'The xx',
    year: 2009,
    genre: 'Indie Pop / Chillout',
    type: 'music',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
    duration: '2m 8s',
    streamUrl: 'https://soundcloud.com/thexxofficial/intro',
    description: 'The iconic instrumental opening track from The xx\'s debut album, featuring a atmospheric guitar loop and deep bass kick.',
    tags: ['Minimal', 'Indie', 'Chill'],
    uploadedBy: 'system'
  },
  {
    id: 'mu9',
    title: 'Resonance',
    creator: 'HOME',
    year: 2014,
    genre: 'Electronic / Synthwave',
    type: 'music',
    coverUrl: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=600&auto=format&fit=crop&q=80',
    duration: '3m 32s',
    streamUrl: 'https://soundcloud.com/home-2001/resonance',
    description: 'A warm, nostalgic synth track that came to define the chillwave and vaporwave subgenres online.',
    tags: ['Chillwave', 'Nostalgic', 'LoFi'],
    uploadedBy: 'system'
  },
  {
    id: 'mu10',
    title: 'Starboy',
    creator: 'The Weeknd ft. Daft Punk',
    year: 2016,
    genre: 'R&B / Pop',
    type: 'music',
    coverUrl: 'https://images.unsplash.com/photo-1487180142328-0c4e37023af5?w=600&auto=format&fit=crop&q=80',
    duration: '3m 50s',
    streamUrl: 'https://soundcloud.com/theweeknd/starboy-1',
    description: 'The hit single collaborating with Daft Punk, combining dark moody synth basslines with high-pitched pop hooks.',
    tags: ['Pop', 'R&B', 'DaftPunk'],
    uploadedBy: 'system'
  },
  {
    id: 'mu11',
    title: 'Language',
    creator: 'Porter Robinson',
    year: 2012,
    genre: 'Electronic / Progressive House',
    type: 'music',
    coverUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&auto=format&fit=crop&q=80',
    duration: '6m 8s',
    streamUrl: 'https://soundcloud.com/porter-robinson/language-original-mix',
    description: 'An uplifting electronic masterpiece that blends a beautiful piano breakdown with powerful synth chords.',
    tags: ['Uplifting', 'EDM', 'ProgHouse'],
    uploadedBy: 'system'
  },
  {
    id: 'mu12',
    title: 'Giorgio by Moroder',
    creator: 'Daft Punk',
    year: 2013,
    genre: 'Electronic / Nu-Disco',
    type: 'music',
    coverUrl: 'https://images.unsplash.com/photo-1484755560693-a4074577af3a?w=600&auto=format&fit=crop&q=80',
    duration: '9m 4s',
    streamUrl: 'https://soundcloud.com/daftpunk/giorgio-by-moroder',
    description: 'A biographical synth-odyssey featuring spoken word from disco pioneer Giorgio Moroder, shifting from 70s disco to modern orchestrations.',
    tags: ['Electronic', 'Disco', 'Prog'],
    uploadedBy: 'system'
  },
  {
    id: 'mu13',
    title: 'Leave the World Behind',
    creator: 'Lune & Swedish House Mafia',
    year: 2009,
    genre: 'Electronic / House',
    type: 'music',
    coverUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80',
    duration: '2m 44s',
    streamUrl: 'https://soundcloud.com/swedishhousemafia/leave-the-world-behind',
    description: 'A landmark house single that brought together the members of Swedish House Mafia before their official group formation.',
    tags: ['House', 'EDM', 'Energetic'],
    uploadedBy: 'system'
  },

  // GAMES
  {
    id: 'g1',
    title: 'Pannon Snake Retro',
    creator: 'Retro Arcade Dev',
    year: 1997,
    genre: 'Arcade / Retro',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'snake-arcade',
    description: 'Play a game of retro Snake inside Pannon. Steer using Arrow keys, collect food bits to grow, and try to establish the server high score!',
    tags: ['Arcade', 'Retro', 'Playable'],
    uploadedBy: 'system'
  },
  {
    id: 'g2',
    title: 'Hades II',
    creator: 'Supergiant Games',
    year: 2024,
    genre: 'Rogue-like / Action',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'Battle beyond the Underworld using dark sorcery to confront the Titan of Time in this bewitching rogue-like dungeon crawler.',
    tags: ['Rogue-like', 'Action', 'Atmospheric'],
    uploadedBy: 'system'
  },
  {
    id: 'g3',
    title: 'Celeste',
    creator: 'Extremely OK Games',
    year: 2018,
    genre: 'Platformer / Pixel Art',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'Help Madeline survive her inner demons on her journey to the top of Celeste Mountain, in this super-tight platformer from the creators of TowerFall.',
    tags: ['Platformer', 'Indie', 'PixelArt'],
    uploadedBy: 'system'
  },
  {
    id: 'g4',
    title: 'The Witcher 3: Wild Hunt',
    creator: 'CD Projekt Red',
    year: 2015,
    genre: 'RPG / Action RPG',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'You are Geralt of Rivia, mercenary monster slayer. Before you stands a war-torn, monster-infested continent you can explore at will. Your current contract? Tracking down Ciri — the Child of Prophecy, a living weapon that can alter the shape of the world.',
    tags: ['RPG', 'OpenWorld', 'StoryRich'],
    uploadedBy: 'system'
  },
  {
    id: 'g5',
    title: 'Portal 2',
    creator: 'Valve Corporation',
    year: 2011,
    genre: 'Puzzle / Sci-Fi',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'The single-player portion of Portal 2 introduces a cast of dynamic new characters, a host of fresh puzzle elements, and a much larger set of devious test chambers.',
    tags: ['Puzzle', 'Co-op', 'Comedy'],
    uploadedBy: 'system'
  },
  {
    id: 'g6',
    title: 'Elden Ring',
    creator: 'FromSoftware',
    year: 2022,
    genre: 'Action RPG / Open World',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring and become an Elden Lord in the Lands Between.',
    tags: ['ActionRPG', 'Difficult', 'Masterpiece'],
    uploadedBy: 'system'
  },
  {
    id: 'g7',
    title: 'Hollow Knight',
    creator: 'Team Cherry',
    year: 2017,
    genre: 'Action-Adventure / Metroidvania',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'Forge your own path in Hollow Knight! An epic action-adventure through a vast ruined kingdom of insects and heroes.',
    tags: ['Metroidvania', 'Indie', 'Atmospheric'],
    uploadedBy: 'system'
  },
  {
    id: 'g8',
    title: 'Outer Wilds',
    creator: 'Mobius Digital',
    year: 2019,
    genre: 'Adventure / Mystery',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'A space-exploration mystery about a solar system trapped in an endless time loop. Uncover the secrets of a vanished civilization.',
    tags: ['Exploration', 'StoryRich', 'Unique'],
    uploadedBy: 'system'
  },
  {
    id: 'g9',
    title: 'Cyberpunk 2077',
    creator: 'CD Projekt Red',
    year: 2020,
    genre: 'RPG / Action RPG',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'Cyberpunk 2077 is an open-world, action-adventure RPG set in Night City, a megalopolis obsessed with power, glamour, and body modification.',
    tags: ['Cyberpunk', 'RPG', 'OpenWorld'],
    uploadedBy: 'system'
  },
  {
    id: 'g10',
    title: 'Red Dead Redemption 2',
    creator: 'Rockstar Games',
    year: 2018,
    genre: 'Action-Adventure / Open World',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1533240332313-0db49b439ad3?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'Arthur Morgan and the Van der Linde gang are outlaws on the run. With federal agents and the best bounty hunters massing on their heels, the gang must rob, steal and fight their way across the rugged heartland of America.',
    tags: ['OpenWorld', 'Realistic', 'Masterpiece'],
    uploadedBy: 'system'
  },
  {
    id: 'g11',
    title: 'Subnautica',
    creator: 'Unknown Worlds Entertainment',
    year: 2018,
    genre: 'Survival / Adventure',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'Descend into the depths of an alien underwater world filled with wonder and peril. Craft equipment, pilot submarines, and outsmart wildlife to survive.',
    tags: ['Survival', 'Underwater', 'Exploration'],
    uploadedBy: 'system'
  },
  {
    id: 'g12',
    title: 'Tunic',
    creator: 'Andrew Shouldice',
    year: 2022,
    genre: 'Action-Adventure / Puzzle',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'Explore a land filled with lost legends, ancient powers, and ferocious monsters in TUNIC, an isometric action-game about a small fox on a big adventure.',
    tags: ['ZeldaLike', 'Cute', 'Mystery'],
    uploadedBy: 'system'
  },
  {
    id: 'g13',
    title: 'Death Stranding',
    creator: 'Kojima Productions',
    year: 2019,
    genre: 'Action-Adventure / Sci-Fi',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'From legendary game creator Hideo Kojima comes an all-new, genre-defying experience. Sam Bridges must brave a world utterly transformed by the Death Stranding.',
    tags: ['Sci-Fi', 'Cinematic', 'Atmospheric'],
    uploadedBy: 'system'
  },
  {
    id: 'g14',
    title: 'Minecraft',
    creator: 'Mojang Studios',
    year: 2011,
    genre: 'Sandbox / Survival',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'Explore infinite worlds and build everything from the simplest of homes to the grandest of castles. Play in creative mode with unlimited resources or mine deep into the world in survival mode.',
    tags: ['Sandbox', 'Crafting', 'Classic'],
    uploadedBy: 'system'
  },
  {
    id: 'g15',
    title: 'Slay the Spire',
    creator: 'Mega Crit Games',
    year: 2019,
    genre: 'Roguelike / Deckbuilder',
    type: 'game',
    coverUrl: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=600&auto=format&fit=crop&q=80',
    streamUrl: 'mock-game-launcher',
    description: 'We fused card games and roguelikes together to make the best single player deckbuilder we could. Craft a unique deck, encounter bizarre creatures, discover relics of immense power, and Slay the Spire!',
    tags: ['Roguelike', 'CardGame', 'Strategy'],
    uploadedBy: 'system'
  }
]

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [accounts, setAccounts] = useState<User[]>([])
  
  // Media State databases
  const [catalog, setCatalog] = useState<MediaItem[]>([])
  const [diary, setDiary] = useState<DiaryLog[]>([])
  
  // Library details maps
  const [allUserLibraries, setAllUserLibraries] = useState<Record<string, string[]>>({})
  const [allUserCollections, setAllUserCollections] = useState<Record<string, Record<string, string[]>>>({})
  
  // Bookmarks & Playtime
  const [bookBookmarks, setBookBookmarks] = useState<Record<string, BookBookmark>>({})
  const [movieBookmarks, setMovieBookmarks] = useState<Record<string, MovieBookmark>>({})
  const [playtimes, setPlaytimes] = useState<Record<string, number>>({})

  // Initialize DBs from local storage
  useEffect(() => {
    // 1. Accounts Database
    const savedAccounts = localStorage.getItem('pannon_accounts')
    if (savedAccounts) {
      setAccounts(JSON.parse(savedAccounts))
    } else {
      const defaultAccounts = [
        { username: 'alex', email: 'alex@homelab.local', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=alex' },
        { username: 'sam', email: 'sam@homelab.local', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=sam' }
      ]
      setAccounts(defaultAccounts)
      localStorage.setItem('pannon_accounts', JSON.stringify(defaultAccounts))
    }

    // 2. Logged User
    const savedUser = localStorage.getItem('pannon_logged_user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }

    // 3. Media Shared Catalog
    const savedCatalog = localStorage.getItem('pannon_catalog')
    if (savedCatalog) {
      const parsed = JSON.parse(savedCatalog) as MediaItem[]
      // Merge all items from INITIAL_CATALOG that are not present in parsed database
      const parsedIds = new Set(parsed.map(item => item.id))
      const missingItems = INITIAL_CATALOG.filter(item => !parsedIds.has(item.id))
      if (missingItems.length > 0) {
        const merged = [...parsed, ...missingItems]
        setCatalog(merged)
        localStorage.setItem('pannon_catalog', JSON.stringify(merged))
      } else {
        setCatalog(parsed)
      }
    } else {
      setCatalog(INITIAL_CATALOG)
      localStorage.setItem('pannon_catalog', JSON.stringify(INITIAL_CATALOG))
    }

    // 4. Activity Logs (Diary)
    const savedDiary = localStorage.getItem('pannon_diary')
    if (savedDiary) {
      setDiary(JSON.parse(savedDiary))
    } else {
      const seedDiary: DiaryLog[] = [
        {
          id: 'log1',
          userId: 'alex',
          mediaId: 'm1',
          mediaType: 'movie',
          rating: 5,
          recommended: true,
          loggedAt: new Date().toISOString().split('T')[0],
          discoveryDate: new Date().toISOString().split('T')[0],
          discoveryStory: 'Added files to local storage servers.',
          review: 'One of Nolan\'s absolute best. Audio detail is legendary.',
          liked: true
        },
        {
          id: 'log2',
          userId: 'sam',
          mediaId: 'b1',
          mediaType: 'book',
          rating: 5,
          recommended: true,
          loggedAt: new Date(Date.now() - 86400000).toISOString().split('T')[0], // yesterday
          discoveryDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
          discoveryStory: 'Shared book shelf sync.',
          review: 'Absolutely amazing space thriller! Loved the relationship with Rocky.',
          liked: true
        }
      ]
      setDiary(seedDiary)
      localStorage.setItem('pannon_diary', JSON.stringify(seedDiary))
    }

    // 5. Personal Library mappings
    const savedLibraries = localStorage.getItem('pannon_user_libraries')
    if (savedLibraries) {
      setAllUserLibraries(JSON.parse(savedLibraries))
    } else {
      const defaultLibs = {
        'alex': ['m1', 'b1', 'mu1', 'g1'],
        'sam': ['b1', 'm2', 'g1']
      }
      setAllUserLibraries(defaultLibs)
      localStorage.setItem('pannon_user_libraries', JSON.stringify(defaultLibs))
    }

    // 6. Shelves
    const savedCollections = localStorage.getItem('pannon_user_collections')
    if (savedCollections) {
      setAllUserCollections(JSON.parse(savedCollections))
    }

    // 7. Bookmarks & Playtime
    const savedBookBookmarks = localStorage.getItem('pannon_book_bookmarks')
    if (savedBookBookmarks) setBookBookmarks(JSON.parse(savedBookBookmarks))

    const savedMovieBookmarks = localStorage.getItem('pannon_movie_bookmarks')
    if (savedMovieBookmarks) setMovieBookmarks(JSON.parse(savedMovieBookmarks))

    const savedPlaytimes = localStorage.getItem('pannon_playtimes')
    if (savedPlaytimes) {
      setPlaytimes(JSON.parse(savedPlaytimes))
    } else {
      const defaultPlaytimes = {
        'alex_m1': 142,
        'alex_b1': 80,
        'alex_g1': 24,
        'sam_b1': 160
      }
      setPlaytimes(defaultPlaytimes)
      localStorage.setItem('pannon_playtimes', JSON.stringify(defaultPlaytimes))
    }
  }, [])

  // --- Auth operations ---
  const login = (username: string, email: string) => {
    let matched = accounts.find(a => a.username.toLowerCase() === username.toLowerCase())
    if (!matched) {
      matched = {
        username,
        email,
        avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${username}`
      }
      const updatedAccs = [...accounts, matched]
      setAccounts(updatedAccs)
      localStorage.setItem('pannon_accounts', JSON.stringify(updatedAccs))
    }
    setUser(matched)
    localStorage.setItem('pannon_logged_user', JSON.stringify(matched))
    return true
  }

  const signup = (username: string, email: string) => {
    return login(username, email)
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('pannon_logged_user')
  }

  // --- Shared Catalog Operations ---
  const uploadMedia = (newMedia: Omit<MediaItem, 'id' | 'uploadedBy'>) => {
    const item: MediaItem = {
      ...newMedia,
      id: `media_${Date.now()}`,
      uploadedBy: user?.username || 'anonymous'
    }
    const updatedCatalog = [...catalog, item]
    setCatalog(updatedCatalog)
    localStorage.setItem('pannon_catalog', JSON.stringify(updatedCatalog))

    // Automatically add uploaded item to uploader's library
    if (user) {
      const u = user.username
      const currentLib = allUserLibraries[u] || []
      if (!currentLib.includes(item.id)) {
        const updatedLib = { ...allUserLibraries, [u]: [...currentLib, item.id] }
        setAllUserLibraries(updatedLib)
        localStorage.setItem('pannon_user_libraries', JSON.stringify(updatedLib))
      }
    }
  }

  const updateMedia = (id: string, updatedFields: Omit<MediaItem, 'id' | 'uploadedBy'>) => {
    const updatedCatalog = catalog.map(item => {
      if (item.id === id) {
        return {
          ...item,
          ...updatedFields
        }
      }
      return item
    })
    setCatalog(updatedCatalog)
    localStorage.setItem('pannon_catalog', JSON.stringify(updatedCatalog))
  }

  const deleteMedia = (id: string) => {
    // Remove from catalog
    const updatedCatalog = catalog.filter(item => item.id !== id)
    setCatalog(updatedCatalog)
    localStorage.setItem('pannon_catalog', JSON.stringify(updatedCatalog))

    // Remove from userLibrary for all users
    const updatedLibraries: Record<string, string[]> = {}
    Object.keys(allUserLibraries).forEach(username => {
      updatedLibraries[username] = (allUserLibraries[username] || []).filter(itemId => itemId !== id)
    })
    setAllUserLibraries(updatedLibraries)
    localStorage.setItem('pannon_user_libraries', JSON.stringify(updatedLibraries))

    // Remove from custom collections for all users
    const updatedCollections: Record<string, Record<string, string[]>> = {}
    Object.keys(allUserCollections).forEach(username => {
      const shelves = allUserCollections[username] || {}
      const updatedShelves: Record<string, string[]> = {}
      Object.keys(shelves).forEach(shelf => {
        updatedShelves[shelf] = (shelves[shelf] || []).filter(itemId => itemId !== id)
      })
      updatedCollections[username] = updatedShelves
    })
    setAllUserCollections(updatedCollections)
    localStorage.setItem('pannon_user_collections', JSON.stringify(updatedCollections))
    
    // Clean up diary reviews associated with this media
    const updatedDiary = diary.filter(log => log.mediaId !== id)
    setDiary(updatedDiary)
    localStorage.setItem('pannon_diary', JSON.stringify(updatedDiary))
  }

  // --- Personal User Library Operations ---
  const userLibrary = user ? (allUserLibraries[user.username] || []) : []

  const addToLibrary = (mediaId: string) => {
    if (!user) return
    const u = user.username
    const currentLib = allUserLibraries[u] || []
    if (!currentLib.includes(mediaId)) {
      const updated = { ...allUserLibraries, [u]: [...currentLib, mediaId] }
      setAllUserLibraries(updated)
      localStorage.setItem('pannon_user_libraries', JSON.stringify(updated))
    }
  }

  const removeFromLibrary = (mediaId: string) => {
    if (!user) return
    const u = user.username
    const currentLib = allUserLibraries[u] || []
    const updated = { ...allUserLibraries, [u]: currentLib.filter(id => id !== mediaId) }
    setAllUserLibraries(updated)
    localStorage.setItem('pannon_user_libraries', JSON.stringify(updated))
    
    // Also remove from any custom collections
    const userShelves = allUserCollections[u] || {}
    const updatedShelves: Record<string, string[]> = {}
    Object.keys(userShelves).forEach(shelf => {
      updatedShelves[shelf] = userShelves[shelf].filter(id => id !== mediaId)
    })
    const updatedAllShelves = { ...allUserCollections, [u]: updatedShelves }
    setAllUserCollections(updatedAllShelves)
    localStorage.setItem('pannon_user_collections', JSON.stringify(updatedAllShelves))
  }

  // --- Custom Shelves/Collections ---
  const customCollections = user ? (allUserCollections[user.username] || { 'Favorites': [], 'Backlog': [], 'Completed': [] }) : {}

  const createCollection = (name: string) => {
    if (!user) return
    const u = user.username
    const userShelves = allUserCollections[u] || { 'Favorites': [], 'Backlog': [], 'Completed': [] }
    if (userShelves[name]) return // already exists

    const updated = { ...allUserCollections, [u]: { ...userShelves, [name]: [] } }
    setAllUserCollections(updated)
    localStorage.setItem('pannon_user_collections', JSON.stringify(updated))
  }

  const addMediaToCollection = (collectionName: string, mediaId: string) => {
    if (!user) return
    const u = user.username
    const userShelves = allUserCollections[u] || { 'Favorites': [], 'Backlog': [], 'Completed': [] }
    const currentShelf = userShelves[collectionName] || []

    if (!currentShelf.includes(mediaId)) {
      const updated = {
        ...allUserCollections,
        [u]: {
          ...userShelves,
          [collectionName]: [...currentShelf, mediaId]
        }
      }
      setAllUserCollections(updated)
      localStorage.setItem('pannon_user_collections', JSON.stringify(updated))
      
      // Auto-ensure it is in the main library
      addToLibrary(mediaId)
    }
  }

  const removeMediaFromCollection = (collectionName: string, mediaId: string) => {
    if (!user) return
    const u = user.username
    const userShelves = allUserCollections[u] || {}
    const currentShelf = userShelves[collectionName] || []

    const updated = {
      ...allUserCollections,
      [u]: {
        ...userShelves,
        [collectionName]: currentShelf.filter(id => id !== mediaId)
      }
    }
    setAllUserCollections(updated)
    localStorage.setItem('pannon_user_collections', JSON.stringify(updated))
  }

  // --- Simulated Playtime incrementer ---
  const incrementPlaytime = (mediaId: string, minutes: number) => {
    if (!user) return
    const key = `${user.username}_${mediaId}`
    const current = playtimes[key] || 0
    const updated = { ...playtimes, [key]: current + minutes }
    setPlaytimes(updated)
    localStorage.setItem('pannon_playtimes', JSON.stringify(updated))
  }

  // --- Reviews & Activity Logger ---
  const addLog = (newLog: Omit<DiaryLog, 'id' | 'userId'>) => {
    if (!user) return
    const logEntry: DiaryLog = {
      ...newLog,
      id: `log_${Date.now()}`,
      userId: user.username
    }
    const updatedDiary = [logEntry, ...diary]
    setDiary(updatedDiary)
    localStorage.setItem('pannon_diary', JSON.stringify(updatedDiary))

    // Auto-ensure it is in the library when logged
    addToLibrary(newLog.mediaId)
  }

  const deleteLog = (logId: string) => {
    const updatedDiary = diary.filter(log => log.id !== logId)
    setDiary(updatedDiary)
    localStorage.setItem('pannon_diary', JSON.stringify(updatedDiary))
  }

  // --- Bookmark Syncs ---
  const saveBookBookmark = (mediaId: string, bookmark: BookBookmark) => {
    if (!user) return
    const key = `${user.username}_${mediaId}`
    const updated = { ...bookBookmarks, [key]: bookmark }
    setBookBookmarks(updated)
    localStorage.setItem('pannon_book_bookmarks', JSON.stringify(updated))
  }

  const saveMovieBookmark = (mediaId: string, timestamp: number) => {
    if (!user) return
    const key = `${user.username}_${mediaId}`
    const updated = {
      ...movieBookmarks,
      [key]: {
        timestamp,
        dateSaved: new Date().toISOString().split('T')[0]
      }
    }
    setMovieBookmarks(updated)
    localStorage.setItem('pannon_movie_bookmarks', JSON.stringify(updated))
  }

  return (
    <AuthContext.Provider value={{
      user,
      login,
      signup,
      logout,
      accounts,
      catalog,
      uploadMedia,
      updateMedia,
      deleteMedia,
      userLibrary,
      addToLibrary,
      removeFromLibrary,
      customCollections,
      createCollection,
      addMediaToCollection,
      removeMediaFromCollection,
      playtimes,
      incrementPlaytime,
      diary,
      addLog,
      deleteLog,
      bookBookmarks,
      saveBookBookmark,
      movieBookmarks,
      saveMovieBookmark
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
