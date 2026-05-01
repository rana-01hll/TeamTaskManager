import { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { getInitials, stringToColor, priorityConfig } from '../utils/helpers';
import toast from 'react-hot-toast';
import TaskModal from '../components/tasks/TaskModal';

const COLUMNS = [
  { key: 'todo', label: 'To Do', color: 'bg-gray-100', dot: 'bg-gray-400' },
  { key: 'in-progress', label: 'In Progress', color: 'bg-blue-50', dot: 'bg-blue-500' },
  { key: 'completed', label: 'Completed', color: 'bg-emerald-50', dot: 'bg-emerald-500' },
];

export default function KanbanPage() {
  const { isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const fetchTasks = () => {
    setLoading(true);
    api.get('/tasks')
      .then((r) => setTasks(r.data.tasks))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(fetchTasks, []);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const res = await api.put(`/tasks/${taskId}`, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t._id === taskId ? res.data.task : t)));
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse grid grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <div key={i} className="h-96 bg-gray-200 rounded-2xl" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Kanban Board</h1>
          <p className="text-gray-500 text-sm mt-1">{tasks.length} total tasks</p>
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.key);
          return (
            <div key={col.key} className={`rounded-2xl p-4 ${col.color}`}>
              <div className="flex items-center gap-2 mb-4">
                <span className={`w-2.5 h-2.5 rounded-full ${col.dot}`} />
                <h2 className="font-semibold text-gray-700 text-sm">{col.label}</h2>
                <span className="ml-auto text-xs font-medium text-gray-400 bg-white px-2 py-0.5 rounded-full">
                  {colTasks.length}
                </span>
              </div>

              <div className="space-y-2">
                {colTasks.map((task) => {
                  const pc = priorityConfig[task.priority] || {};
                  return (
                    <div key={task._id} className="card p-3 group">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-gray-900 flex-1">{task.title}</p>
                        {isAdmin && (
                          <button
                            onClick={() => { setEditTask(task); setModal(true); }}
                            className="opacity-0 group-hover:opacity-100 p-1 rounded text-gray-400 hover:text-brand-600 transition-all"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                        )}
                      </div>

                      {task.project && (
                        <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ backgroundColor: task.project.color }} />
                          {task.project.name}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-3">
                        <span className={pc.color + ' text-xs'}>{pc.label}</span>
                        <div className="flex items-center gap-2">
                          {task.assignedTo && (
                            <div
                              className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                              style={{ backgroundColor: stringToColor(task.assignedTo.name) }}
                              title={task.assignedTo.name}
                            >
                              {getInitials(task.assignedTo.name)}
                            </div>
                          )}
                          {col.key !== 'completed' && (
                            <button
                              onClick={() => handleStatusChange(task._id, col.key === 'todo' ? 'in-progress' : 'completed')}
                              className="text-xs text-brand-600 hover:text-brand-700 font-medium"
                            >
                              {col.key === 'todo' ? 'Start →' : 'Done ✓'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {colTasks.length === 0 && (
                  <div className="text-center py-8 text-gray-400 text-sm">No tasks</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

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
