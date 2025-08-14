'use client'
import React, { useState, useEffect } from 'react'

const page = () => {
  const [todos, setTodos] = useState([])
  const [task, setTask] = useState('')
  const [description, setDescription] = useState('')
  const [filter, setFilter] = useState('all') // all, active, completed
  const [editingId, setEditingId] = useState(null)
  const [editingTask, setEditingTask] = useState('')
  const [editingDescription, setEditingDescription] = useState('')

  // Load todos from localStorage on component mount
  useEffect(() => {
    const savedTodos = localStorage.getItem('todos')
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos))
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
      createdAt: new Date().toLocaleString()
    }

    setTodos([newTodo, ...todos])
    setTask('')
    setDescription('')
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
  }

  const saveEdit = () => {
    if (editingTask.trim() === '') return

    setTodos(todos.map(todo => 
      todo.id === editingId 
        ? { ...todo, task: editingTask.trim(), description: editingDescription.trim() }
        : todo
    ))
    setEditingId(null)
    setEditingTask('')
    setEditingDescription('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditingTask('')
    setEditingDescription('')
  }

  const clearCompleted = () => {
    setTodos(todos.filter(todo => !todo.completed))
  }

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed
    if (filter === 'completed') return todo.completed
    return true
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
          {filteredTodos.length === 0 ? (
            <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
              <p className="text-xl">No todos found!</p>
              <p className="text-sm mt-2">
                {filter === 'active' && 'No active tasks. Great job!'}
                {filter === 'completed' && 'No completed tasks yet.'}
                {filter === 'all' && 'Start by adding your first task above.'}
              </p>
            </div>
          ) : (
            filteredTodos.map(todo => (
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
                      <p className="text-xs text-gray-400 mt-2">
                        Created: {todo.createdAt}
                      </p>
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