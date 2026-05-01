import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, getInitials, stringToColor, statusConfig, priorityConfig, isOverdue } from '../utils/helpers';
import toast from 'react-hot-toast';
import TaskModal from '../components/tasks/TaskModal';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [taskModal, setTaskModal] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const fetchData = async () => {
    try {
      const [pRes, tRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/tasks?project=${id}`),
      ]);
      setProject(pRes.data.project);
      setTasks(tRes.data.tasks);
    } catch (err) {
      toast.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      toast.success('Task deleted');
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    } catch {
      toast.error('Failed to delete task');
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-64 bg-gray-200 rounded-xl" />
        <div className="h-32 bg-gray-200 rounded-2xl" />
        <div className="h-64 bg-gray-200 rounded-2xl" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Project not found</p>
        <Link to="/projects" className="btn-primary mt-4 inline-flex">Back to Projects</Link>
      </div>
    );
  }

  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const progress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link to="/projects" className="hover:text-brand-600 transition-colors">Projects</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">{project.name}</span>
      </div>

      {/* Project header */}
      <div className="card p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl flex-shrink-0" style={{ backgroundColor: project.color }} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-display text-2xl font-bold text-gray-900">{project.name}</h1>
              <span className="badge bg-emerald-100 text-emerald-700 capitalize">{project.status}</span>
            </div>
            {project.description && <p className="text-gray-500 text-sm mt-1">{project.description}</p>}

            <div className="flex items-center gap-6 mt-4 text-sm text-gray-500">
              <span>Owner: <strong className="text-gray-900">{project.owner?.name}</strong></span>
              {project.dueDate && (
                <span className={isOverdue(project.dueDate) ? 'text-red-500 font-medium' : ''}>
                  Due: {formatDate(project.dueDate)}
                </span>
              )}
              <span>{tasks.length} task{tasks.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

        {/* Progress */}
        {tasks.length > 0 && (
          <div className="mt-5">
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="text-gray-500">{completedCount} of {tasks.length} completed</span>
              <span className="font-semibold text-gray-900">{progress}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${progress}%`, backgroundColor: project.color }}
              />
            </div>
          </div>
        )}

        {/* Members */}
        {project.members?.length > 0 && (
          <div className="mt-5 flex items-center gap-3">
            <span className="text-sm text-gray-500">Team:</span>
            <div className="flex -space-x-2">
              {project.members.map((m) => (
                <div
                  key={m._id}
                  title={m.name}
                  className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: stringToColor(m.name) }}
                >
                  {getInitials(m.name)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tasks */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900 text-lg">Tasks</h2>
          {isAdmin && (
            <button onClick={() => { setEditTask(null); setTaskModal(true); }} className="btn-primary btn-sm">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              Add Task
            </button>
          )}
        </div>

        {tasks.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-gray-400 text-sm">No tasks in this project yet.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => {
              const sc = statusConfig[task.status] || {};
              const pc = priorityConfig[task.priority] || {};
              const overdue = isOverdue(task.dueDate) && task.status !== 'completed';

              return (
                <div key={task._id} className="card p-4 flex items-center gap-4 group hover:shadow-md transition-all duration-200">
                  {/* Status dot */}
                  <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${sc.dot}`} />

                  {/* Title & description */}
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium text-sm ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-gray-400 truncate mt-0.5">{task.description}</p>
                    )}
                  </div>

                  {/* Meta */}
                  <div className="hidden sm:flex items-center gap-3 flex-shrink-0">
                    <span className={pc.color}>{pc.label}</span>
                    {task.dueDate && (
                      <span className={`text-xs ${overdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                        {formatDate(task.dueDate)}
                        {overdue && ' ⚠'}
                      </span>
                    )}
                    {task.assignedTo && (
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                        style={{ backgroundColor: stringToColor(task.assignedTo.name) }}
                        title={task.assignedTo.name}
                      >
                        {getInitials(task.assignedTo.name)}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  {isAdmin && (
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => { setEditTask(task); setTaskModal(true); }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteTask(task._id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {taskModal && (
        <TaskModal
          task={editTask}
          defaultProjectId={id}
          onClose={() => setTaskModal(false)}
          onSaved={() => { setTaskModal(false); fetchData(); }}
        />
      )}
    </div>
  );
}