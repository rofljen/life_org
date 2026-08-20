'use client'

import { useState } from 'react'

type Task = {
  id: string
  title: string
  area: 'school' | 'work' | 'training' | 'nutrition' | 'life'
  energy: 'low' | 'medium' | 'high'
  estimatedMinutes?: number
  completed: boolean
}

const areas: Task['area'][] = [
  'school',
  'work',
  'training',
  'nutrition',
  'life',
]

const energies: Task['energy'][] = ['low', 'medium', 'high']

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 'first-task',
      title: 'Build the Pace dashboard',
      area: 'life',
      energy: 'medium',
      estimatedMinutes: 30,
      completed: false,
    },
  ])

  const [title, setTitle] = useState('')
  const [area, setArea] = useState<Task['area']>('life')
  const [energy, setEnergy] = useState<Task['energy']>('medium')
  const [minutes, setMinutes] = useState('')

  function addTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const cleanTitle = title.trim()
    if (!cleanTitle) return

    setTasks((currentTasks) => [
      {
        id: crypto.randomUUID(),
        title: cleanTitle,
        area,
        energy,
        estimatedMinutes: minutes ? Number(minutes) : undefined,
        completed: false,
      },
      ...currentTasks,
    ])

    setTitle('')
    setMinutes('')
  }

  function toggleTask(id: string) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    )
  }

  const incompleteCount = tasks.filter((task) => !task.completed).length

  return (
    <main
      style={{
        maxWidth: 760,
        margin: '0 auto',
        minHeight: '100vh',
        padding: '56px 24px',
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
          Pace
        </p>

        <h1 style={{ fontSize: 38, margin: '10px 0 8px' }}>Today</h1>

        <p style={{ margin: 0, color: '#475569' }}>
          {incompleteCount} task{incompleteCount === 1 ? '' : 's'} remaining
        </p>
      </header>

      <form
        onSubmit={addTask}
        style={{
          display: 'grid',
          gap: 12,
          padding: 20,
          marginBottom: 28,
          background: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: 16,
        }}
      >
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="What needs doing?"
          style={{
            padding: 12,
            border: '1px solid #cbd5e1',
            borderRadius: 8,
            fontSize: 16,
          }}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 12,
          }}
        >
          <select
            value={area}
            onChange={(event) => setArea(event.target.value as Task['area'])}
            style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }}
          >
            {areas.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <select
            value={energy}
            onChange={(event) =>
              setEnergy(event.target.value as Task['energy'])
            }
            style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }}
          >
            {energies.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <input
            type="number"
            min="1"
            value={minutes}
            onChange={(event) => setMinutes(event.target.value)}
            placeholder="Minutes"
            style={{
              padding: 10,
              border: '1px solid #cbd5e1',
              borderRadius: 8,
              fontSize: 14,
            }}
          />
        </div>

        <button
          type="submit"
          style={{
            padding: 12,
            border: 0,
            borderRadius: 8,
            background: '#0f172a',
            color: 'white',
            cursor: 'pointer',
            fontSize: 15,
            fontWeight: 700,
          }}
        >
          Add task
        </button>
      </form>

      <section style={{ display: 'grid', gap: 12 }}>
        {tasks.map((task) => (
          <article
            key={task.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: 16,
              background: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
            }}
          >
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => toggleTask(task.id)}
              style={{ width: 18, height: 18 }}
            />

            <div style={{ flex: 1 }}>
              <p
                style={{
                  margin: 0,
                  fontSize: 16,
                  fontWeight: 600,
                  color: task.completed ? '#94a3b8' : '#0f172a',
                  textDecoration: task.completed ? 'line-through' : 'none',
                }}
              >
                {task.title}
              </p>

              <p
                style={{
                  margin: '5px 0 0',
                  color: '#64748b',
                  fontSize: 14,
                  textTransform: 'capitalize',
                }}
              >
                {task.area} · {task.energy} energy
                {task.estimatedMinutes ? ` · ${task.estimatedMinutes} min` : ''}
              </p>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}
