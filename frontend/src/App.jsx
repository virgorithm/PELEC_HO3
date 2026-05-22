import { Check, Clock, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import './App.css';

const API_URL = 'https://imxris.pythonanywhere.com/api/tasks/';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const pendingTasks = useMemo(
    () => tasks.filter((task) => !task.is_completed),
    [tasks]
  );

  const completedTasks = useMemo(
    () => tasks.filter((task) => task.is_completed),
    [tasks]
  );

  useEffect(() => {
    fetch(API_URL)
      .then((response) => response.json())
      .then((data) => setTasks(data))
      .catch(() => setError('Connect the Django API to show your tasks.'))
      .finally(() => setIsLoading(false));
  }, []);

  const addTask = () => {
    const cleanTitle = title.trim();

    if (cleanTitle === '') {
      return;
    }

    fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: cleanTitle,
        is_completed: false,
      }),
    })
      .then((response) => response.json())
      .then((data) => {
        setTasks([data, ...tasks]);
        setTitle('');
        setError('');
      })
      .catch(() => setError('Task was not added. Check if Django is running.'));
  };

  const toggleTask = (task) => {
    fetch(`${API_URL}${task.id}/`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        is_completed: !task.is_completed,
      }),
    })
      .then((response) => response.json())
      .then((updatedTask) => {
        setTasks(tasks.map((item) =>
          item.id === updatedTask.id ? updatedTask : item
        ));
      })
      .catch(() => setError('Task was not updated.'));
  };

  const deleteTask = (id) => {
    fetch(`${API_URL}${id}/`, {
      method: 'DELETE',
    })
      .then(() => {
        setTasks(tasks.filter((task) => task.id !== id));
      })
      .catch(() => setError('Task was not deleted.'));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    addTask();
  };

  const renderTask = (task) => (
    <article className="task-item" key={task.id}>
      <div className="status-icon" aria-hidden="true">
        {task.is_completed ? <Check size={22} /> : <Clock size={22} />}
      </div>

      <div className="task-content">
        <h2>{task.title}</h2>
        <p>{task.is_completed ? 'Completed' : 'Not Completed'}</p>
      </div>

      <div className="task-actions">
        <button
          className={task.is_completed ? 'undo-button' : 'complete-button'}
          onClick={() => toggleTask(task)}
          type="button"
        >
          {task.is_completed ? (
            <>
              <RotateCcw size={16} />
              Undo
            </>
          ) : (
            <>
              <Check size={16} />
              Done
            </>
          )}
        </button>

        <button
          className="delete-button"
          onClick={() => deleteTask(task.id)}
          type="button"
        >
          <Trash2 size={16} />
          Delete
        </button>
      </div>
    </article>
  );

  return (
    <main className="app-shell">
      <section className="task-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">TASK MANAGER</p>
            <h1>Helping humans pretend to be organized </h1>
          </div>

          <div className="task-count">
            <span>{completedTasks.length}</span>
            <small>done</small>
          </div>
        </div>

        <form className="task-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Add a new task"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />

          <button type="submit">
            <Plus size={20} />
            Add
          </button>
        </form>

        {error && <p className="message error">{error}</p>}

        {isLoading && <p className="message">Loading tasks...</p>}

        {!isLoading && tasks.length === 0 && (
          <p className="message">No tasks yet. Add your first one above.</p>
        )}

        <div className="task-groups">
          <section>
            <div className="group-header">
              <h2>Pending Tasks</h2>
              <span>{pendingTasks.length}</span>
            </div>

            <div className="task-list">
              {pendingTasks.map(renderTask)}
            </div>
          </section>

          <section>
            <div className="group-header">
              <h2>Completed Tasks</h2>
              <span>{completedTasks.length}</span>
            </div>

            <div className="task-list">
              {completedTasks.map(renderTask)}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

export default App;