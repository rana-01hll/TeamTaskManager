import { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, getInitials, stringToColor, statusConfig, priorityConfig, isOverdue } from '../utils/helpers';
import toast from 'react-hot-toast';
import TaskModal from '../components/tasks/TaskModal';

export default function TasksPage() {
  const { isAdmin, user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '', project: '', search: '' });

  const fetchTasks = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.project) params.append('project', filters.project);

    Promise.all([api.get(`/tasks?${params}`), api.get('/projects')])
      .then(([tRes, pRes]) => {
        setTasks(tRes.data.tasks);
        setProjects(pRes.data.projects);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(fetchTasks, [filters.status, filters.priority, filters.project]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      toast.success('Task deleted');
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const res = await api.put(`/tasks/${taskId}`, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t._id === taskId ? res.data.task : t)));
      toast.success('Status updated');
    } catch {
      toast.error('Failed to update');
    }
  };

  const filtered = tasks.filter((t) =>
    !filters.search ||
    t.title.toLowerCase().includes(filters.search.toLowerCase()) ||
    t.description?.toLowerCase().includes(filters.search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="text-gray-500 text-sm mt-1">{filtered.length} task{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <button onClick={() => { setEditTask(null); setModal(true); }} className="btn-primary">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Task
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3">
        <input
          className="input max-w-xs"
          placeholder="Search tasks..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select className="select max-w-[140px]" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All Status</option>
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select className="select max-w-[140px]" value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        <select className="select max-w-[180px]" value={filters.project} onChange={(e) => setFilters({ ...filters, project: e.target.value })}>
          <option value="">All Projects</option>
          {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        {(filters.status || filters.priority || filters.project || filters.search) && (
          <button onClick={() => setFilters({ status: '', priority: '', project: '', search: '' })} className="btn-ghost btn-sm">
            Clear
          </button>
        )}
      </div>

      {/* Task list */}
      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-gray-200 rounded-2xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <p className="text-gray-400 text-sm">No tasks found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((task) => {
            const sc = statusConfig[task.status] || {};
            const pc = priorityConfig[task.priority] || {};
            const overdue = isOverdue(task.dueDate) && task.status !== 'completed';
            const isOwn = task.assignedTo?._id === user?._id;

            return (
              <div key={task._id} className="card p-4 group hover:shadow-md transition-all duration-200">
                <div className="flex items-center gap-4">
                  {/* Checkbox / status toggle */}
                  <button
                    onClick={() => handleStatusChange(task._id, task.status === 'completed' ? 'todo' : 'completed')}
                    disabled={!isAdmin && !isOwn}
                    className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                      task.status === 'completed'
                        ? 'bg-emerald-500 border-emerald-500'
                        : 'border-gray-300 hover:border-brand-500'
                    } ${(!isAdmin && !isOwn) ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                  >
                    {task.status === 'completed' && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={`font-medium text-sm ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                        {task.title}
                      </p>
                      {task.tags?.map((tag) => (
                        <span key={tag} className="hidden sm:inline badge bg-gray-100 text-gray-500 text-xs">{tag}</span>
                      ))}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      {task.project && (
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: task.project.color }} />
                          {task.project.name}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-3 flex-shrink-0">
                    <span className={pc.color}>{pc.label}</span>
                    <span className={sc.color}>{sc.label}</span>
                    {task.dueDate && (
                      <span className={`text-xs font-medium ${overdue ? 'text-red-500' : 'text-gray-400'}`}>
                        {formatDate(task.dueDate)}{overdue && ' ⚠'}
                      </span>
                    )}
                    {task.assignedTo ? (
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                        style={{ backgroundColor: stringToColor(task.assignedTo.name) }}
                        title={task.assignedTo.name}
                      >
                        {getInitials(task.assignedTo.name)}
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center" title="Unassigned">
                        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => { setEditTask(task); setModal(true); }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(task._id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && (
        <TaskModal
          task={editTask}
          onClose={() => setModal(false)}
          onSaved={() => { setModal(false); fetchTasks(); }}
        />
      )}
    </div>
  );
}