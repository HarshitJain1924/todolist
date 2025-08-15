
'use client'
import React, { useState, useEffect } from 'react'

const page = () => {
  const [todos, setTodos] = useState([])
  const [task, setTask] = useState('')
  const [description, setDescription] = useState('')
  const [project, setProject] = useState('')
  const [priority, setPriority] = useState('medium') // low | medium | high
  const [dueDate, setDueDate] = useState('') // yyyy-mm-dd

  const [filter, setFilter] = useState('all') // all, active, completed
  const [projectFilter, setProjectFilter] = useState('all')
  const [sortBy, setSortBy] = useState('created-desc') // created-desc | due-asc | priority-desc

  const [editingId, setEditingId] = useState(null)
  const [editingTask, setEditingTask] = useState('')
  const [editingDescription, setEditingDescription] = useState('')
  const [editingProject, setEditingProject] = useState('')
  const [editingPriority, setEditingPriority] = useState('medium')
  const [editingDueDate, setEditingDueDate] = useState('')
  const [editingSubtaskText, setEditingSubtaskText] = useState('')

  // Load todos from localStorage on component mount
  useEffect(() => {
    const savedTodos = localStorage.getItem('todos')
    if (savedTodos) {
      try {
        const parsed = JSON.parse(savedTodos)
        // Backfill missing fields for older items
        const normalized = Array.isArray(parsed)
          ? parsed.map(t => ({
              id: t.id ?? Date.now() + Math.random(),
              task: t.task ?? '',
              description: t.description ?? '',
              completed: !!t.completed,
              createdAt: t.createdAt ?? new Date().toISOString(),
              project: t.project ?? '',
              priority: t.priority ?? 'medium',
              dueDate: t.dueDate ?? '',
              subtasks: Array.isArray(t.subtasks) ? t.subtasks : []
            }))
          : []
        setTodos(normalized)
      } catch (e) {
        console.error('Failed to parse todos from localStorage', e)
      }
    }
  }, [])

  // Save todos to localStorage whenever todos change
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])

  const addTodo = (e) => {
    e.preventDefault()
    if (task.trim() === '') return

    const newTodo = {
      id: Date.now(),
      task: task.trim(),
      description: description.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
      project: project.trim(),
      priority,
      dueDate, // keep as yyyy-mm-dd string
      subtasks: []
    }

    setTodos([newTodo, ...todos])
    setTask('')
    setDescription('')
    setProject('')
    setPriority('medium')
    setDueDate('')
  }

  const toggleTodo = (id) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }

  const deleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id))
  }

  const startEditing = (todo) => {
    setEditingId(todo.id)
    setEditingTask(todo.task)
    setEditingDescription(todo.description)
  setEditingProject(todo.project || '')
  setEditingPriority(todo.priority || 'medium')
  setEditingDueDate(todo.dueDate || '')
  setEditingSubtaskText('')
  }

  const saveEdit = () => {
    if (editingTask.trim() === '') return

    setTodos(todos.map(todo => 
      todo.id === editingId 
    ? { 
      ...todo, 
      task: editingTask.trim(), 
      description: editingDescription.trim(),
      project: editingProject.trim(),
      priority: editingPriority,
      dueDate: editingDueDate
      }
        : todo
    ))
    setEditingId(null)
    setEditingTask('')
    setEditingDescription('')
  setEditingProject('')
  setEditingPriority('medium')
  setEditingDueDate('')
  setEditingSubtaskText('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditingTask('')
    setEditingDescription('')
  }

  const clearCompleted = () => {
    setTodos(todos.filter(todo => !todo.completed))
  }

  // Subtasks helpers (only when editing)
  const addSubtaskToEditing = () => {
    if (!editingId || editingSubtaskText.trim() === '') return
    setTodos(prev => prev.map(todo => {
      if (todo.id !== editingId) return todo
      const newSub = {
        id: Date.now(),
        text: editingSubtaskText.trim(),
        completed: false
      }
      return { ...todo, subtasks: [...(todo.subtasks || []), newSub] }
    }))
    setEditingSubtaskText('')
  }

  const toggleSubtask = (todoId, subId) => {
    setTodos(prev => prev.map(todo => {
      if (todo.id !== todoId) return todo
      return {
        ...todo,
        subtasks: (todo.subtasks || []).map(s => s.id === subId ? { ...s, completed: !s.completed } : s)
      }
    }))
  }

  const deleteSubtask = (todoId, subId) => {
    setTodos(prev => prev.map(todo => {
      if (todo.id !== todoId) return todo
      return {
        ...todo,
        subtasks: (todo.subtasks || []).filter(s => s.id !== subId)
      }
    }))
  }

  const projectList = Array.from(new Set(todos.map(t => (t.project || '').trim()).filter(Boolean)))

  const filteredTodos = todos
    .filter(todo => {
      if (filter === 'active') return !todo.completed
      if (filter === 'completed') return todo.completed
      return true
    })
    .filter(todo => {
      if (projectFilter === 'all') return true
      return (todo.project || '').trim() === projectFilter
    })

  const priorityOrder = { high: 3, medium: 2, low: 1 }

  const sortedTodos = [...filteredTodos].sort((a, b) => {
    if (sortBy === 'created-desc') return (b.createdAt || '').localeCompare(a.createdAt || '')
    if (sortBy === 'due-asc') {
      const ad = a.dueDate || '9999-12-31'
      const bd = b.dueDate || '9999-12-31'
      return ad.localeCompare(bd)
    }
    if (sortBy === 'priority-desc') {
      return (priorityOrder[b.priority || 'medium'] - priorityOrder[a.priority || 'medium'])
    }
    return 0
  })

  const completedCount = todos.filter(todo => todo.completed).length
  const activeCount = todos.filter(todo => !todo.completed).length

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <h1 className='bg-gradient-to-r from-blue-600 to-purple-600 text-white text-5xl font-bold text-center p-8 rounded-lg mb-8 shadow-lg'>
          My Todo's List
        </h1>
        
        {/* Add Todo Form */}
        <form onSubmit={addTodo} className="bg-white p-6 rounded-lg shadow-md mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <input 
              type='text' 
              value={task}
              onChange={(e) => setTask(e.target.value)}
              className='flex-1 text-lg border-gray-300 border-2 px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200' 
              placeholder='Enter Task Here'
              required
            />
            <input 
              type='text' 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className='flex-1 text-lg border-gray-300 border-2 px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200' 
              placeholder='Enter Description Here (Optional)'
            />
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              value={project}
              onChange={(e) => setProject(e.target.value)}
              className='text-lg border-gray-300 border-2 px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
              placeholder='Project/List (e.g., Work, Personal)'
              list="projectOptions"
            />
            <datalist id="projectOptions">
              {projectList.map(p => (
                <option key={p} value={p} />
              ))}
            </datalist>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className='text-lg border-gray-300 border-2 px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
            >
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </select>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className='text-lg border-gray-300 border-2 px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
            />
            <button 
              type="submit"
              className='bg-blue-500 hover:bg-blue-600 text-white text-lg px-6 py-3 rounded-lg transition-colors duration-200 font-medium min-w-[120px]'
            >
              Add Task
            </button>
          </div>
        </form>

        {/* Stats and Filters */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex gap-6 text-sm text-gray-600">
              <span>Total: {todos.length}</span>
              <span>Active: {activeCount}</span>
              <span>Completed: {completedCount}</span>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg transition-colors duration-200 ${
                  filter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('active')}
                className={`px-4 py-2 rounded-lg transition-colors duration-200 ${
                  filter === 'active' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Active
              </button>
              <button
                onClick={() => setFilter('completed')}
                className={`px-4 py-2 rounded-lg transition-colors duration-200 ${
                  filter === 'completed' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Completed
              </button>
            </div>

            <div className="flex gap-2 items-center">
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                className='px-4 py-2 rounded-lg bg-gray-100 text-gray-700'
              >
                <option value="all">All Projects</option>
                {projectList.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className='px-4 py-2 rounded-lg bg-gray-100 text-gray-700'
              >
                <option value="created-desc">Newest</option>
                <option value="due-asc">Due date</option>
                <option value="priority-desc">Priority</option>
              </select>
            </div>

            {completedCount > 0 && (
              <button
                onClick={clearCompleted}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors duration-200"
              >
                Clear Completed
              </button>
            )}
          </div>
        </div>

        {/* Todo List */}
        <div className="space-y-3">
          {sortedTodos.length === 0 ? (
            <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
              <p className="text-xl">No todos found!</p>
              <p className="text-sm mt-2">
                {filter === 'active' && 'No active tasks. Great job!'}
                {filter === 'completed' && 'No completed tasks yet.'}
                {filter === 'all' && 'Start by adding your first task above.'}
              </p>
            </div>
          ) : (
            sortedTodos.map(todo => (
              <div 
                key={todo.id} 
                className={`bg-white p-6 rounded-lg shadow-md border-l-4 transition-all duration-200 ${
                  todo.completed ? 'border-green-500 bg-green-50' : 'border-blue-500'
                }`}
              >
                {editingId === todo.id ? (
                  <div className="space-y-4">
                    <input
                      type="text"
                      value={editingTask}
                      onChange={(e) => setEditingTask(e.target.value)}
                      className="w-full text-lg border-gray-300 border-2 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                      placeholder="Task name"
                    />
                    <input
                      type="text"
                      value={editingDescription}
                      onChange={(e) => setEditingDescription(e.target.value)}
                      className="w-full text-base border-gray-300 border-2 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                      placeholder="Description"
                    />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={editingProject}
                        onChange={(e) => setEditingProject(e.target.value)}
                        className="text-base border-gray-300 border-2 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                        placeholder="Project/List"
                        list="projectOptions"
                      />
                      <select
                        value={editingPriority}
                        onChange={(e) => setEditingPriority(e.target.value)}
                        className="text-base border-gray-300 border-2 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                      <input
                        type="date"
                        value={editingDueDate}
                        onChange={(e) => setEditingDueDate(e.target.value)}
                        className="text-base border-gray-300 border-2 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    {/* Subtasks editing */}
                    <div className="border-t pt-4 mt-2">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Subtasks</h4>
                      <div className="flex gap-2 mb-3">
                        <input
                          type="text"
                          value={editingSubtaskText}
                          onChange={(e) => setEditingSubtaskText(e.target.value)}
                          className="flex-1 text-base border-gray-300 border-2 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                          placeholder="Add a subtask"
                        />
                        <button
                          type="button"
                          onClick={addSubtaskToEditing}
                          className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm"
                        >
                          Add
                        </button>
                      </div>
                      <ul className="space-y-2">
                        {(todo.subtasks || []).map(sub => (
                          <li key={sub.id} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                            <label className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={!!sub.completed}
                                onChange={() => toggleSubtask(todo.id, sub.id)}
                              />
                              <span className={`${sub.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>{sub.text}</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => deleteSubtask(todo.id, sub.id)}
                              className="text-red-500 hover:text-red-600 text-sm"
                            >Delete</button>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={saveEdit}
                        className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors duration-200"
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors duration-200"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors duration-200 ${
                        todo.completed 
                          ? 'bg-green-500 border-green-500 text-white' 
                          : 'border-gray-300 hover:border-green-500'
                      }`}
                    >
                      {todo.completed && <span className="text-xs">✓</span>}
                    </button>
                    
                    <div className="flex-1">
                      <h3 className={`text-xl font-medium transition-all duration-200 ${
                        todo.completed ? 'line-through text-gray-500' : 'text-gray-800'
                      }`}>
                        {todo.task}
                      </h3>
                      {todo.description && (
                        <p className={`text-gray-600 mt-1 transition-all duration-200 ${
                          todo.completed ? 'line-through text-gray-400' : ''
                        }`}>
                          {todo.description}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
                        {todo.project && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">#{todo.project}</span>
                        )}
                        <span className={`px-2 py-1 rounded ${
                          (todo.priority || 'medium') === 'high' ? 'bg-red-100 text-red-700' :
                          (todo.priority || 'medium') === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {(todo.priority || 'medium').toUpperCase()}
                        </span>
                        {todo.dueDate && (
                          <span className={`px-2 py-1 rounded ${
                            (!todo.completed && todo.dueDate < new Date().toISOString().slice(0,10)) ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            Due: {todo.dueDate}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-2">
                        Created: {new Date(todo.createdAt).toLocaleString()}
                      </p>
                      {(todo.subtasks && todo.subtasks.length > 0) && (
                        <ul className="mt-3 space-y-1">
                          {todo.subtasks.map(sub => (
                            <li key={sub.id} className="flex items-start gap-2 text-sm text-gray-700">
                              <span className={`mt-1 inline-block w-2 h-2 rounded-full ${sub.completed ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                              <span className={`${sub.completed ? 'line-through text-gray-400' : ''}`}>{sub.text}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => startEditing(todo)}
                        className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white rounded transition-colors duration-200 text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded transition-colors duration-200 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-gray-500 text-sm">
          <p>Your todos are automatically saved to your browser's local storage</p>
        </footer>
      </div>
    </div>
  )
}

export default page