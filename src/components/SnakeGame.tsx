"use client"
import React, { useState, useEffect, useRef } from 'react'
import { Play, RotateCcw, AlertTriangle } from 'lucide-react'
import styles from './SnakeGame.module.css'

interface SnakeGameProps {
  onScoreUpdate?: (score: number) => void
}

const GRID_SIZE = 20
const CELL_COUNT = 20
const SPEED = 120 // ms per tick

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'
type Point = { x: number; y: number }

export default function SnakeGame({ onScoreUpdate }: SnakeGameProps) {
  const [gameState, setGameState] = useState<'IDLE' | 'PLAYING' | 'GAME_OVER'>('IDLE')
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }])
  const [food, setFood] = useState<Point>({ x: 5, y: 5 })
  const [direction, setDirection] = useState<Direction>('RIGHT')
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const nextDirectionRef = useRef<Direction>('RIGHT')

  // Load High Score from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('pannon_snake_highscore')
    if (saved) {
      setHighScore(parseInt(saved))
    }
  }, [])

  // Draw Game Loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear Canvas
    ctx.fillStyle = '#0a0a0c'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw grid lines (tactile grid)
    ctx.strokeStyle = '#14161a'
    ctx.lineWidth = 0.5
    for (let i = 0; i <= CELL_COUNT; i++) {
      ctx.beginPath()
      ctx.moveTo(i * GRID_SIZE, 0)
      ctx.lineTo(i * GRID_SIZE, canvas.height)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(0, i * GRID_SIZE)
      ctx.lineTo(canvas.width, i * GRID_SIZE)
      ctx.stroke()
    }

    // Draw Food (Emerald Gold Glow)
    ctx.fillStyle = '#10b981'
    ctx.beginPath()
    const foodRadius = GRID_SIZE / 2 - 2
    ctx.arc(
      food.x * GRID_SIZE + GRID_SIZE / 2,
      food.y * GRID_SIZE + GRID_SIZE / 2,
      foodRadius,
      0,
      2 * Math.PI
    )
    ctx.fill()

    // Draw Snake (Gold Leaf segments)
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#f1bc68' : '#d9a04a'
      ctx.strokeStyle = '#070709'
      ctx.lineWidth = 1.5
      
      const padding = 1
      ctx.fillRect(
        segment.x * GRID_SIZE + padding,
        segment.y * GRID_SIZE + padding,
        GRID_SIZE - padding * 2,
        GRID_SIZE - padding * 2
      )
      ctx.strokeRect(
        segment.x * GRID_SIZE + padding,
        segment.y * GRID_SIZE + padding,
        GRID_SIZE - padding * 2,
        GRID_SIZE - padding * 2
      )
    })
  }, [snake, food])

  // Move Snake Game Logic Loop
  useEffect(() => {
    if (gameState !== 'PLAYING') return

    const gameTick = () => {
      setSnake((prevSnake) => {
        const head = { ...prevSnake[0] }
        const currentDir = nextDirectionRef.current
        setDirection(currentDir)

        switch (currentDir) {
          case 'UP': head.y -= 1; break
          case 'DOWN': head.y += 1; break
          case 'LEFT': head.x -= 1; break
          case 'RIGHT': head.x += 1; break
        }

        // 1. Collision detection (Walls or Self)
        const wallHit = head.x < 0 || head.x >= CELL_COUNT || head.y < 0 || head.y >= CELL_COUNT
        const selfHit = prevSnake.some((segment) => segment.x === head.x && segment.y === head.y)

        if (wallHit || selfHit) {
          setGameState('GAME_OVER')
          // Save High Score
          if (score > highScore) {
            setHighScore(score)
            localStorage.setItem('pannon_snake_highscore', score.toString())
          }
          return prevSnake
        }

        const newSnake = [head, ...prevSnake]

        // 2. Food Eaten Check
        if (head.x === food.x && head.y === food.y) {
          const newScore = score + 10
          setScore(newScore)
          if (onScoreUpdate) onScoreUpdate(newScore)
          generateFood(newSnake)
        } else {
          newSnake.pop() // Remove tail segment if food is not eaten
        }

        return newSnake
      })
    }

    gameIntervalRef.current = setInterval(gameTick, SPEED)

    return () => {
      if (gameIntervalRef.current) clearInterval(gameIntervalRef.current)
    }
  }, [gameState, food, score, highScore])

  // Food random generator
  const generateFood = (currentSnake: Point[]) => {
    let newFood: Point
    let onSnake = true
    while (onSnake) {
      newFood = {
        x: Math.floor(Math.random() * CELL_COUNT),
        y: Math.floor(Math.random() * CELL_COUNT)
      }
      onSnake = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      )
    }
    setFood(newFood!)
  }

  // Keyboard controls listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'PLAYING') return

      let nextDir: Direction = direction

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (direction !== 'DOWN') nextDir = 'UP'
          break
        case 'ArrowDown':
        case 's':
        case 'S':
          if (direction !== 'UP') nextDir = 'DOWN'
          break
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (direction !== 'RIGHT') nextDir = 'LEFT'
          break
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (direction !== 'LEFT') nextDir = 'RIGHT'
          break
        default:
          return // do nothing for other keys
      }

      nextDirectionRef.current = nextDir
      e.preventDefault() // prevent arrow key screen scrolling
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [gameState, direction])

  const handleStartGame = () => {
    setSnake([{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }])
    setScore(0)
    setDirection('RIGHT')
    nextDirectionRef.current = 'RIGHT'
    generateFood([{ x: 10, y: 10 }])
    setGameState('PLAYING')
  }

  const handleVirtualPress = (dir: Direction) => {
    if (gameState !== 'PLAYING') return
    
    let nextDir = direction
    if (dir === 'UP' && direction !== 'DOWN') nextDir = 'UP'
    if (dir === 'DOWN' && direction !== 'UP') nextDir = 'DOWN'
    if (dir === 'LEFT' && direction !== 'RIGHT') nextDir = 'LEFT'
    if (dir === 'RIGHT' && direction !== 'LEFT') nextDir = 'RIGHT'
    
    nextDirectionRef.current = nextDir
  }

  return (
    <div className={styles.gameContainer}>
      <div className={styles.gameHUD}>
        <div className={styles.hudScore}>SCORE: <span>{score}</span></div>
        <div className={styles.hudScore}>HIGH SCORE: <span>{highScore}</span></div>
      </div>

      <div className={styles.arcadeWindow}>
        <canvas
          ref={canvasRef}
          width={GRID_SIZE * CELL_COUNT}
          height={GRID_SIZE * CELL_COUNT}
          className={styles.canvas}
        />

        {gameState === 'IDLE' && (
          <div className={styles.arcadeOverlay}>
            <div className={styles.overlayTextBlock}>
              <h2>PANNON RETRO ARCADE</h2>
              <p>Control Snake using <strong>Arrow Keys</strong> or <strong>WASD</strong>. Avoid crashing into walls or yourself.</p>
              <button onClick={handleStartGame} className="btn-pannon-play">
                <Play size={16} fill="currentColor" />
                <span>Start Arcade Game</span>
              </button>
            </div>
          </div>
        )}

        {gameState === 'GAME_OVER' && (
          <div className={styles.arcadeOverlay}>
            <div className={styles.overlayTextBlock}>
              <h2 className={styles.gameOverTitle}>GAME OVER</h2>
              <p>You crashed! Score: <strong>{score}</strong></p>
              {score >= highScore && score > 0 && <span className={styles.newHighScoreBadge}>NEW SERVER RECORD!</span>}
              <button onClick={handleStartGame} className="btn-pannon-gold" style={{ marginTop: '16px' }}>
                <RotateCcw size={16} />
                <span>Play Again</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Virtual D-Pad buttons for layout accessibility */}
      <div className={styles.virtualDPad}>
        <div className={styles.dpadRow}>
          <button onClick={() => handleVirtualPress('UP')} className={styles.dpadBtn}>▲</button>
        </div>
        <div className={styles.dpadRow}>
          <button onClick={() => handleVirtualPress('LEFT')} className={styles.dpadBtn}>◀</button>
          <div className={styles.dpadCenter}></div>
          <button onClick={() => handleVirtualPress('RIGHT')} className={styles.dpadBtn}>▶</button>
        </div>
        <div className={styles.dpadRow}>
          <button onClick={() => handleVirtualPress('DOWN')} className={styles.dpadBtn}>▼</button>
        </div>
      </div>
    </div>
  )
}
