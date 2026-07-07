import { useState, useEffect } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL

const CATEGORIES = [
  { key: 'goal', label: '🎯 목표', color: '#6366f1' },
  { key: 'work', label: '💼 업무', color: '#0ea5e9' },
  { key: 'personal', label: '🌿 개인', color: '#10b981' },
]

function CategoryColumn({ category }) {
  const [todos, setTodos] = useState([])
  const [inputTitle, setInputTitle] = useState('')
  const [editId, setEditId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchTodos = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}?category=${category.key}`)
      const data = await res.json()
      setTodos(data)
    } catch {
      console.error('서버 연결 오류')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTodos()
  }, [])

  const handleAdd = async () => {
    if (!inputTitle.trim()) return
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: inputTitle.trim(), category: category.key }),
      })
      if (res.ok) {
        setInputTitle('')
        fetchTodos()
      }
    } catch {
      alert('할일 추가에 실패했습니다.')
    }
  }

  const handleToggle = async (todo) => {
    try {
      const res = await fetch(`${API_URL}/${todo._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !todo.completed }),
      })
      if (res.ok) fetchTodos()
    } catch {
      alert('상태 변경에 실패했습니다.')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('정말 삭제하시겠습니까?')) return
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      if (res.ok) fetchTodos()
    } catch {
      alert('삭제에 실패했습니다.')
    }
  }

  const handleEditStart = (todo) => {
    setEditId(todo._id)
    setEditTitle(todo.title)
  }

  const handleEditSave = async (id) => {
    if (!editTitle.trim()) return
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editTitle.trim() }),
      })
      if (res.ok) {
        setEditId(null)
        setEditTitle('')
        fetchTodos()
      }
    } catch {
      alert('수정에 실패했습니다.')
    }
  }

  const handleEditCancel = () => {
    setEditId(null)
    setEditTitle('')
  }

  const completedCount = todos.filter((t) => t.completed).length

  return (
    <div className="column" style={{ '--col-color': category.color }}>
      <div className="column-header">
        <h2 className="column-title">{category.label}</h2>
        <span className="column-badge">
          {completedCount}/{todos.length}
        </span>
      </div>

      <div className="column-input">
        <input
          type="text"
          className="col-input-text"
          placeholder="할일 입력..."
          value={inputTitle}
          onChange={(e) => setInputTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <button className="col-btn-add" onClick={handleAdd}>+</button>
      </div>

      <div className="column-body">
        {loading ? (
          <p className="col-empty">불러오는 중...</p>
        ) : todos.length === 0 ? (
          <p className="col-empty">할일이 없습니다</p>
        ) : (
          <ul className="col-todo-list">
            {todos.map((todo) => (
              <li key={todo._id} className={`col-todo-item ${todo.completed ? 'completed' : ''}`}>
                <button
                  className={`col-checkbox ${todo.completed ? 'checked' : ''}`}
                  onClick={() => handleToggle(todo)}
                />

                <div className="col-todo-content">
                  {editId === todo._id ? (
                    <input
                      className="col-input-edit"
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleEditSave(todo._id)
                        if (e.key === 'Escape') handleEditCancel()
                      }}
                      autoFocus
                    />
                  ) : (
                    <span className="col-todo-title">{todo.title}</span>
                  )}
                </div>

                <div className="col-actions">
                  {editId === todo._id ? (
                    <>
                      <button className="col-btn col-btn-save" onClick={() => handleEditSave(todo._id)}>✓</button>
                      <button className="col-btn col-btn-cancel" onClick={handleEditCancel}>✕</button>
                    </>
                  ) : (
                    <>
                      <button className="col-btn col-btn-edit" onClick={() => handleEditStart(todo)}>✏️</button>
                      <button className="col-btn col-btn-delete" onClick={() => handleDelete(todo._id)}>🗑️</button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">📝 할일 관리</h1>
      </header>
      <div className="board">
        {CATEGORIES.map((cat) => (
          <CategoryColumn key={cat.key} category={cat} />
        ))}
      </div>
    </div>
  )
}

export default App
