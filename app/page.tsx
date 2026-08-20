'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type TaskArea = 'school' | 'work' | 'training' | 'nutrition' | 'life'
type TaskEnergy = 'low' | 'medium' | 'high'

type Task = {
  id: string
  title: string
  area: TaskArea
  energy: TaskEnergy
  estimated_minutes: number | null
  due_date: string | null
  scheduled_for: string | null
  completed_at: string | null
}

const areas: TaskArea[] = ['school', 'work', 'training', 'nutrition', 'life']
const energies: TaskEnergy[] = ['low', 'medium', 'high']

const today = new Date().toISOString().slice(0, 10)

export default function Home() {
  const supabase = createClient()
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')
  const [area, setArea] = useState<TaskArea>('life')
  const [energy, setEnergy] = useState<TaskEnergy>('medium')
  const [minutes, setMinutes] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadTasks() {
    setLoading(true)

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .or(`scheduled_for.eq.${today},scheduled_for.is.null`)
      .order('completed_at', { ascending: true })
      .order('created_at', { ascending: false })

    if (error) alert(error.message)
    setTasks((data ?? []) as Task[])
    setLoading(false)
  }

  useEffect(() => {
    loadTasks()
  }, [])

  async function addTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!title.trim()) return

    const { error } = await supabase.from('tasks').insert({
      title: title.trim(),
      area,
      energy,
      estimated_minutes: minutes ? Number(minutes) : null,
      scheduled_for: today,
    })

    if (error) {
      alert(error.message)
      return
    }

    setTitle('')
    setMinutes('')
    await loadTasks()
  }

  async function toggleTask(task: Task) {
    const { error } = await supabase
      .from('tasks')
      .update({
        completed_at: task.completed_at ? null : new Date().toISOString(),
      })
      .eq('id', task.id)

    if (error) {
      alert(error.message)
      return
    }

    await loadTasks()
  }

  const remaining = tasks.filter((task) => !task.completed_at)

  return (
    <main className="mx-auto min-h-screen max-w-3xl bg-slate-50 px-6 py-12 text-slate-900">
      <header className="mb-8">
        <p className="text-sm font-medium uppercase tracking-widest text-slate-500">
          Pace
        </p>
        <h1 className="mt-2 text-3xl font-bold">Today</h1>
        <p className="mt-1 text-slate-600">
          {remaining.length} task{remaining.length === 1 ? '' : 's'} remaining
        </p>
      </header>

      <form
        onSubmit={addTask}
        className="mb-8 grid gap-3 rounded-xl bg-white p-5 shadow-sm"
      >
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="What needs doing?"
          className="rounded-md border border-slate-300 px-3 py-2"
          autoFocus
        />

        <div className="grid grid-cols-3 gap-3">
          <select
            value={area}
            onChange={(event) => setArea(event.target.value as TaskArea)}
            className="rounded-md border border-slate-300 px-3 py-2"
          >
            {areas.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <select
            value={energy}
            onChange={(event) => setEnergy(event.target.value as TaskEnergy)}
            className="rounded-md border border-slate-300 px-3 py-2"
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
            className="rounded-md border border-slate-300 px-3 py-2"
          />
        </div>

        <button
          type="submit"
          className="rounded-md bg-slate-900 px-4 py-2 font-medium text-white"
        >
          Add task
        </button>
      </form>

      {loading ? (
        <p className="text-slate-500">Loading tasks…</p>
      ) : (
        <section className="space-y-3">
          {tasks.map((task) => (
            <article
              key={task.id}
              className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm"
            >
              <input
                type="checkbox"
                checked={Boolean(task.completed_at)}
                onChange={() => toggleTask(task)}
                className="h-5 w-5"
              />

              <div className="min-w-0 flex-1">
                <p
                  className={
                    task.completed_at
                      ? 'text-slate-400 line-through'
                      : 'font-medium'
                  }
                >
                  {task.title}
                </p>
                <p className="text-sm capitalize text-slate-500">
                  {task.area} · {task.energy} energy
                  {task.estimated_minutes
                    ? ` · ${task.estimated_minutes} min`
                    : ''}
                </p>
              </div>
            </article>
          ))}

          {!tasks.length && (
            <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
              Add the first task you have been carrying around in your head.
            </p>
          )}
        </section>
      )}
    </main>
  )
}
