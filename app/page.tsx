'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'

type Area = 'school' | 'work' | 'training' | 'nutrition' | 'life'
type Energy = 'low' | 'medium' | 'high'
type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'ride fuel'
type Task = {
  id: string
  title: string
  area: Area
  energy: Energy
  estimatedMinutes: number | null
  completed: boolean
}
type CalendarBlock = {
  id: string
  title: string
  area: Area
  date: string
  startTime: string
  endTime: string
}
type Meal = {
  id: string
  name: string
  mealType: MealType
  date: string
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
}

const AREAS: Area[] = ['school', 'work', 'training', 'nutrition', 'life']
const ENERGIES: Energy[] = ['low', 'medium', 'high']
const MEAL_TYPES: MealType[] = [
  'breakfast',
  'lunch',
  'dinner',
  'snack',
  'ride fuel',
]

const TASKS_KEY = 'pace-tasks'
const BLOCKS_KEY = 'pace-calendar-blocks'
const MEALS_KEY = 'pace-meals'

function todayString() {
  const date = new Date()
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return localDate.toISOString().slice(0, 10)
}

function loadSaved<T>(key: string, fallback: T): T {
  try {
    const saved = window.localStorage.getItem(key)
    return saved ? (JSON.parse(saved) as T) : fallback
  } catch {
    return fallback
  }
}

function cardStyle(): React.CSSProperties {
  return {
    background: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: 16,
    padding: 20,
  }
}

function inputStyle(): React.CSSProperties {
  return {
    width: '100%',
    boxSizing: 'border-box',
    padding: '10px 12px',
    border: '1px solid #cbd5e1',
    borderRadius: 8,
    background: 'white',
    color: '#0f172a',
    fontSize: 14,
  }
}

function buttonStyle(kind: 'primary' | 'secondary' = 'primary'): React.CSSProperties {
  return {
    border: 0,
    borderRadius: 8,
    padding: '10px 14px',
    background: kind === 'primary' ? '#0f172a' : '#e2e8f0',
    color: kind === 'primary' ? 'white' : '#0f172a',
    cursor: 'pointer',
    fontWeight: 700,
  }
}

export default function Home() {
  const today = todayString()
  const [loaded, setLoaded] = useState(false)

  const [tasks, setTasks] = useState<Task[]>([])
  const [blocks, setBlocks] = useState<CalendarBlock[]>([])
  const [meals, setMeals] = useState<Meal[]>([])

  const [taskTitle, setTaskTitle] = useState('')
  const [taskArea, setTaskArea] = useState<Area>('life')
  const [taskEnergy, setTaskEnergy] = useState<Energy>('medium')
  const [taskMinutes, setTaskMinutes] = useState('')

  const [blockTitle, setBlockTitle] = useState('')
  const [blockArea, setBlockArea] = useState<Area>('life')
  const [blockDate, setBlockDate] = useState(today)
  const [blockStart, setBlockStart] = useState('09:00')
  const [blockEnd, setBlockEnd] = useState('10:00')

  const [mealName, setMealName] = useState('')
  const [mealType, setMealType] = useState<MealType>('breakfast')
  const [mealDate, setMealDate] = useState(today)
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [fiber, setFiber] = useState('')

  useEffect(() => {
    setTasks(loadSaved<Task[]>(TASKS_KEY, []))
    setBlocks(loadSaved<CalendarBlock[]>(BLOCKS_KEY, []))
    setMeals(loadSaved<Meal[]>(MEALS_KEY, []))
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) window.localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
  }, [tasks, loaded])

  useEffect(() => {
    if (loaded) window.localStorage.setItem(BLOCKS_KEY, JSON.stringify(blocks))
  }, [blocks, loaded])

  useEffect(() => {
    if (loaded) window.localStorage.setItem(MEALS_KEY, JSON.stringify(meals))
  }, [meals, loaded])

  const todayBlocks = useMemo(
    () =>
      blocks
        .filter((block) => block.date === today)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [blocks, today]
  )

  const todayMeals = useMemo(
    () => meals.filter((meal) => meal.date === today),
    [meals, today]
  )

  const macros = useMemo(
    () =>
      todayMeals.reduce(
        (totals, meal) => ({
          calories: totals.calories + meal.calories,
          protein: totals.protein + meal.protein,
          carbs: totals.carbs + meal.carbs,
          fat: totals.fat + meal.fat,
          fiber: totals.fiber + meal.fiber,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
      ),
    [todayMeals]
  )

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!taskTitle.trim()) return

    setTasks((current) => [
      {
        id: crypto.randomUUID(),
        title: taskTitle.trim(),
        area: taskArea,
        energy: taskEnergy,
        estimatedMinutes: taskMinutes ? Number(taskMinutes) : null,
        completed: false,
      },
      ...current,
    ])

    setTaskTitle('')
    setTaskMinutes('')
  }

  function toggleTask(id: string) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    )
  }

  function deleteTask(id: string) {
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  function addBlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!blockTitle.trim() || !blockDate || !blockStart || !blockEnd) return

    setBlocks((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        title: blockTitle.trim(),
        area: blockArea,
        date: blockDate,
        startTime: blockStart,
        endTime: blockEnd,
      },
    ])

    setBlockTitle('')
  }

  function deleteBlock(id: string) {
    setBlocks((current) => current.filter((block) => block.id !== id))
  }

  function addMeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!mealName.trim() || !mealDate) return

    setMeals((current) => [
      {
        id: crypto.randomUUID(),
        name: mealName.trim(),
        mealType,
        date: mealDate,
        calories: Number(calories) || 0,
        protein: Number(protein) || 0,
        carbs: Number(carbs) || 0,
        fat: Number(fat) || 0,
        fiber: Number(fiber) || 0,
      },
      ...current,
    ])

    setMealName('')
    setCalories('')
    setProtein('')
    setCarbs('')
    setFat('')
    setFiber('')
  }

  function deleteMeal(id: string) {
    setMeals((current) => current.filter((meal) => meal.id !== id))
  }

  const remainingTasks = tasks.filter((task) => !task.completed).length

  if (!loaded) {
    return (
      <main style={{ maxWidth: 980, margin: '0 auto', padding: 48 }}>
        Loading Pace…
      </main>
    )
  }

  return (
    <main
      style={{
        maxWidth: 980,
        margin: '0 auto',
        minHeight: '100vh',
        padding: '48px 24px 80px',
        background: '#f8fafc',
        color: '#0f172a',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <header style={{ marginBottom: 32 }}>
        <p
          style={{
            margin: 0,
            color: '#64748b',
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          Pace · Personal Operating System
        </p>
        <h1 style={{ fontSize: 40, margin: '10px 0 8px' }}>Today</h1>
        <p style={{ margin: 0, color: '#475569', fontSize: 17 }}>
          {remainingTasks} task{remainingTasks === 1 ? '' : 's'} remaining ·{' '}
          {todayBlocks.length} planned block{todayBlocks.length === 1 ? '' : 's'} ·{' '}
          {todayMeals.length} meal{todayMeals.length === 1 ? '' : 's'} logged
        </p>
      </header>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: 12,
          marginBottom: 28,
        }}
      >
        {[
          ['Calories', `${macros.calories} kcal`],
          ['Protein', `${macros.protein} g`],
          ['Carbohydrates', `${macros.carbs} g`],
          ['Fat', `${macros.fat} g`],
          ['Fiber', `${macros.fiber} g`]
        ].map(([label, value]) => (
          <div key={label} style={{ ...cardStyle(), padding: 16 }}>
            <p style={{ color: '#64748b', fontSize: 13, margin: 0 }}>{label}</p>
            <p style={{ fontSize: 24, fontWeight: 800, margin: '6px 0 0' }}>{value}</p>
          </div>
        ))}
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        <div style={cardStyle()}>
          <h2 style={{ marginTop: 0 }}>Tasks</h2>

          <form onSubmit={addTask} style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
            <input
              value={taskTitle}
              onChange={(event) => setTaskTitle(event.target.value)}
              placeholder="What needs doing?"
              style={inputStyle()}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              <select
                value={taskArea}
                onChange={(event) => setTaskArea(event.target.value as Area)}
                style={inputStyle()}
              >
                {AREAS.map((area) => <option key={area}>{area}</option>)}
              </select>

              <select
                value={taskEnergy}
                onChange={(event) => setTaskEnergy(event.target.value as Energy)}
                style={inputStyle()}
              >
                {ENERGIES.map((energy) => <option key={energy}>{energy}</option>)}
              </select>

              <input
                type="number"
                min="1"
                value={taskMinutes}
                onChange={(event) => setTaskMinutes(event.target.value)}
                placeholder="Minutes"
                style={inputStyle()}
              />
            </div>

            <button type="submit" style={buttonStyle()}>Add task</button>
          </form>

          <div style={{ display: 'grid', gap: 10 }}>
            {tasks.length === 0 && (
              <p style={{ color: '#64748b', margin: 0 }}>No tasks yet.</p>
            )}

            {tasks.map((task) => (
              <div
                key={task.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: 12,
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                }}
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                  style={{ width: 18, height: 18 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p
                    style={{
                      margin: 0,
                      fontWeight: 700,
                      textDecoration: task.completed ? 'line-through' : 'none',
                      color: task.completed ? '#94a3b8' : '#0f172a',
                    }}
                  >
                    {task.title}
                  </p>
                  <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 13 }}>
                    {task.area} · {task.energy} energy
                    {task.estimatedMinutes ? ` · ${task.estimatedMinutes} min` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteTask(task.id)}
                  style={{ ...buttonStyle('secondary'), padding: '6px 9px', fontSize: 12 }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={cardStyle()}>
          <h2 style={{ marginTop: 0 }}>Today’s schedule</h2>

          <form onSubmit={addBlock} style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
            <input
              value={blockTitle}
              onChange={(event) => setBlockTitle(event.target.value)}
              placeholder="Work, workout, meal prep…"
              style={inputStyle()}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input
                type="date"
                value={blockDate}
                onChange={(event) => setBlockDate(event.target.value)}
                style={inputStyle()}
              />
              <select
                value={blockArea}
                onChange={(event) => setBlockArea(event.target.value as Area)}
                style={inputStyle()}
              >
                {AREAS.map((area) => <option key={area}>{area}</option>)}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input
                type="time"
                value={blockStart}
                onChange={(event) => setBlockStart(event.target.value)}
                style={inputStyle()}
              />
              <input
                type="time"
                value={blockEnd}
                onChange={(event) => setBlockEnd(event.target.value)}
                style={inputStyle()}
              />
            </div>

            <button type="submit" style={buttonStyle()}>Add calendar block</button>
          </form>

          <div style={{ display: 'grid', gap: 10 }}>
            {todayBlocks.length === 0 && (
              <p style={{ color: '#64748b', margin: 0 }}>No blocks planned for today.</p>
            )}

            {todayBlocks.map((block) => (
              <div
                key={block.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: 12,
                  borderLeft: '4px solid #0f172a',
                  background: '#f8fafc',
                  borderRadius: 8,
                }}
              >
                <p style={{ margin: 0, minWidth: 92, fontSize: 13, color: '#475569' }}>
                  {block.startTime}–{block.endTime}
                </p>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 700 }}>{block.title}</p>
                  <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 13 }}>
                    {block.area}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteBlock(block.id)}
                  style={{ ...buttonStyle('secondary'), padding: '6px 9px', fontSize: 12 }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ ...cardStyle(), marginTop: 20 }}>
        <h2 style={{ marginTop: 0 }}>Meal log</h2>

        <form onSubmit={addMeal} style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8 }}>
            <input
              value={mealName}
              onChange={(event) => setMealName(event.target.value)}
              placeholder="Meal or snack description"
              style={inputStyle()}
            />
            <select
              value={mealType}
              onChange={(event) => setMealType(event.target.value as MealType)}
              style={inputStyle()}
            >
              {MEAL_TYPES.map((type) => <option key={type}>{type}</option>)}
            </select>
          </div>

          <input
            type="date"
            value={mealDate}
            onChange={(event) => setMealDate(event.target.value)}
            style={inputStyle()}
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
            <input
              type="number"
              min="0"
              value={calories}
              onChange={(event) => setCalories(event.target.value)}
              placeholder="kcal"
              style={inputStyle()}
            />
            <input
              type="number"
              min="0"
              value={protein}
              onChange={(event) => setProtein(event.target.value)}
              placeholder="Protein g"
              style={inputStyle()}
            />
            <input
              type="number"
              min="0"
              value={carbs}
              onChange={(event) => setCarbs(event.target.value)}
              placeholder="Carbs g"
              style={inputStyle()}
            />
            <input
              type="number"
              min="0"
              value={fat}
              onChange={(event) => setFat(event.target.value)}
              placeholder="Fat g"
              style={inputStyle()}
            />
            <input
              type="number"
              min="0"
              value={fiber}
              onChange={(event) => setFiber(event.target.value)}
              placeholder="Fiber g"
              style={inputStyle()}
              />
          </div>

          <button type="submit" style={buttonStyle()}>Log meal</button>
        </form>

        <div style={{ display: 'grid', gap: 10 }}>
          {todayMeals.length === 0 && (
            <p style={{ color: '#64748b', margin: 0 }}>No meals logged today.</p>
          )}

          {todayMeals.map((meal) => (
            <div
              key={meal.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: 12,
                border: '1px solid #e2e8f0',
                borderRadius: 10,
              }}
            >
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontWeight: 700 }}>{meal.name}</p>
                <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 13 }}>
                  {meal.mealType} · {meal.calories} kcal · P {meal.protein} g · C {meal.carbs} g · F {meal.fat} g · Fiber {meal.fiber} g
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteMeal(meal.id)}
                style={{ ...buttonStyle('secondary'), padding: '6px 9px', fontSize: 12 }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
