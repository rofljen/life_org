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
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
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
      },
      ...current,
    ])

    setMealName('')
