import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const API = '/api/tasks';
const columns = [
  { id: 'backlog', label: 'Backlog', hint: 'To get to' },
  { id: 'doing', label: 'In progress', hint: 'In motion' },
  { id: 'done', label: 'Done', hint: 'Shipped' },
];
const seed = [
  { id: 'demo-1', title: 'Map the next release', description: 'Choose the small set of improvements that matter most.', status: 'backlog', priority: 'high', createdAt: new Date().toISOString() },
  { id: 'demo-2', title: 'Tidy up the onboarding flow', description: 'Make the first run feel clear and quick.', status: 'doing', priority: 'medium', createdAt: new Date().toISOString() },
  { id: 'demo-3', title: 'Write a handoff note', description: 'Share what changed and what is still open.', status: 'done', priority: 'low', createdAt: new Date().toISOString() },
];
const readLocal = () => { try { return JSON.parse(localStorage.getItem('sprintly-demo-tasks')) ?? seed; } catch { return seed; } };
const persistLocal = (items) => localStorage.setItem('sprintly-demo-tasks', JSON.stringify(items));

function App() {
  const [tasks, setTasks] = useState([]);
  const [demo, setDemo] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { (async () => {
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error('database unavailable');
      const data = await response.json(); setTasks(data.tasks); setDemo(false);
    } catch {
      setTasks(readLocal()); setDemo(true);
    } finally { setLoading(false); }
  })(); }, []);

  const shown = useMemo(() => tasks.filter((task) => {
    const text = `${task.title} ${task.description}`.toLowerCase();
    return (!query || text.includes(query.toLowerCase()))
      && (statusFilter === 'all' || task.status === statusFilter)
      && (priorityFilter === 'all' || task.priority === priorityFilter);
  }), [tasks, query, statusFilter, priorityFilter]);

  function notify(message) { setToast(message); window.setTimeout(() => setToast(''), 2400); }
  async function saveTask(values, editingId) {
    if (demo) {
      const updated = editingId
        ? tasks.map((task) => task.id === editingId ? { ...task, ...values, updatedAt: new Date().toISOString() } : task)
        : [{ ...values, id: `local-${Date.now()}`, createdAt: new Date().toISOString() }, ...tasks];
      setTasks(updated); persistLocal(updated); setModal(null); notify(editingId ? 'Task updated' : 'Task added'); return;
    }
    const response = await fetch(editingId ? `${API}/${editingId}` : API, {
      method: editingId ? 'PATCH' : 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(values),
    });
    const body = response.status === 204 ? {} : await response.json();
    if (!response.ok) throw new Error(body.error ?? 'Could not save task.');
    setTasks((current) => editingId ? current.map((task) => task.id === editingId ? body.task : task) : [body.task, ...current]);
    setModal(null); notify(editingId ? 'Task updated' : 'Task added');
  }
  async function changeStatus(task, status) {
    if (demo) {
      const next = tasks.map((item) => item.id === task.id ? { ...item, status } : item); setTasks(next); persistLocal(next); return;
    }
    try {
      const response = await fetch(`${API}/${task.id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status }) });
      const body = await response.json(); if (!response.ok) throw new Error(body.error);
      setTasks((items) => items.map((item) => item.id === task.id ? body.task : item));
    } catch (error) { notify(error.message); }
  }
  async function deleteTask(task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    if (demo) { const next = tasks.filter((item) => item.id !== task.id); setTasks(next); persistLocal(next); return; }
    try {
      const response = await fetch(`${API}/${task.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Could not delete this task.');
      setTasks((items) => items.filter((item) => item.id !== task.id)); notify('Task deleted');
    } catch (error) { notify(error.message); }
  }
  const totalActive = tasks.filter((task) => task.status !== 'done').length;

  return <div className="app-shell">
    <aside className="rail">
      <div className="brand-mark" aria-label="Sprintly"><span>↗</span></div>
      <div className="rail-spacer" />
      <div className="avatar" title="Sprintly workspace">S</div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>My board</strong></div>
        <div className="topbar-right"><span className={`sync-pill ${demo ? 'demo' : ''}`}><i />{demo ? 'Local demo' : 'Synced'}</span><button className="avatar small" aria-label="Profile">S</button></div>
      </header>
      {demo && <div className="notice"><strong>Demo mode</strong> — saved in this browser. Add <code>MONGO_URI</code> to connect shared MongoDB persistence.</div>}
      <section className="page-heading">
        <div><div className="eyebrow">YOUR SPACE <span>·</span> {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}</div><h1>Make the next step <em>visible.</em></h1><p>A little clarity goes a long way.</p></div>
        <button className="primary-button" onClick={() => setModal({})}><span>＋</span> New task</button>
      </section>
      <section className="toolbar" aria-label="Task filters">
        <label className="searchbox"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks" aria-label="Search tasks" /><kbd>⌘ K</kbd></label>
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status"><option value="all">All statuses</option>{columns.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} aria-label="Filter by priority"><option value="all">All priorities</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option></select>
        <div className="task-count"><strong>{totalActive}</strong> active</div>
      </section>
      <section className="board" aria-label="Task board">
        {columns.map((column, index) => {
          const items = shown.filter((task) => task.status === column.id);
          return <div className="lane" key={column.id}>
            <div className="lane-heading"><div className="lane-title"><span className={`lane-dot dot-${column.id}`} /> <h2>{column.label}</h2><span className="count-badge">{items.length}</span></div><span className="lane-hint">{column.hint}</span></div>
            <div className="task-list">
              {loading ? <div className="empty-state">Gathering your tasks…</div> : items.length === 0 ? <div className="empty-state"><span>✳</span><strong>{query ? 'No matches' : 'Nothing here yet'}</strong><small>{query ? 'Try a different search.' : 'Add a task to get moving.'}</small></div> : items.map((task, taskIndex) => <TaskCard key={task.id} task={task} index={taskIndex} onEdit={() => setModal(task)} onDelete={() => deleteTask(task)} onStatus={(status) => changeStatus(task, status)} />)}
            </div>
            <button className="add-inline" onClick={() => setModal({ status: column.id })}>＋ Add a task</button>
          </div>;
        })}
      </section>
      <footer className="footer"><span>SPRINTLY <b>·</b> A SMALL BOARD FOR BIG MOMENTUM</span><span>{tasks.length} tasks in your space</span></footer>
    </main>
    {modal && <TaskModal task={modal.id ? modal : null} initialStatus={modal.status ?? 'backlog'} onClose={() => setModal(null)} onSave={saveTask} />}
    {toast && <div className="toast" role="status">{toast}</div>}
  </div>;
}

function TaskCard({ task, index, onEdit, onDelete, onStatus }) {
  const next = task.status === 'backlog' ? 'doing' : task.status === 'doing' ? 'done' : 'backlog';
  return <article className="task-card" style={{ animationDelay: `${index * 45}ms` }}>
    <div className="card-meta"><span className={`priority priority-${task.priority}`}><i />{task.priority}</span><button className="more-button" aria-label={`More actions for ${task.title}`} onClick={onEdit}>···</button></div>
    <button className="task-title" onClick={onEdit}>{task.title}</button>
    {task.description && <p className="task-description">{task.description}</p>}
    <div className="card-bottom"><span className="task-id">#{String(task.id).slice(-5).toUpperCase()}</span><div className="card-actions"><button onClick={() => onStatus(next)} title={`Move to ${next}`}>↗</button><button onClick={onDelete} title="Delete task">×</button></div></div>
  </article>;
}

function TaskModal({ task, initialStatus, onClose, onSave }) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [status, setStatus] = useState(task?.status ?? initialStatus);
  const [priority, setPriority] = useState(task?.priority ?? 'medium');
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    if (!title.trim()) { setError('Add a title before saving.'); return; }
    try { await onSave({ title: title.trim(), description: description.trim(), status, priority }, task?.id); }
    catch (problem) { setError(problem.message); }
  }
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div className="modal-head"><div><span className="eyebrow">{task ? 'TASK DETAILS' : 'NEW TASK'}</span><h2 id="modal-title">{task ? 'Shape the next step' : 'Put it on the board'}</h2></div><button className="close-button" onClick={onClose} aria-label="Close">×</button></div>
    <form onSubmit={submit}><label className="field-label">Task title<input autoFocus maxLength="120" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs doing?" /></label><label className="field-label">Description <span>OPTIONAL</span><textarea maxLength="600" rows="3" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add a little context…" /></label>
      <div className="field-row"><label className="field-label">Status<select value={status} onChange={(e) => setStatus(e.target.value)}>{columns.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label><label className="field-label">Priority<select value={priority} onChange={(e) => setPriority(e.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label></div>
      {error && <p className="form-error" role="alert">{error}</p>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button">{task ? 'Save changes' : 'Create task'} <span>↗</span></button></div>
    </form>
  </section></div>;
}

createRoot(document.getElementById('root')).render(<App />);
