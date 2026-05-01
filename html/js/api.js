const API_URL = 'https://1nightproject-api.onrender.com/api';

const api = {
  async request(method, path, body) {
    const token = localStorage.getItem('token');
    const res = await fetch(API_URL + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401) { localStorage.clear(); window.location.href = 'login.html'; }
      throw new Error(data.message || 'Request failed');
    }
    return data;
  },
  get: (path) => api.request('GET', path),
  post: (path, body) => api.request('POST', path, body),
  put: (path, body) => api.request('PUT', path, body),
  delete: (path) => api.request('DELETE', path),
};

function getUser() {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
}
function isAdmin() { return getUser()?.role === 'admin'; }
function requireAuth() { if (!localStorage.getItem('token')) window.location.href = 'login.html'; }

function getInitials(name = '') {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}
function stringToColor(str = '') {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return `hsl(${hash % 360}, 60%, 50%)`;
}
function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function isOverdue(d) { return d && new Date(d) < new Date(); }

function toast(msg, type = 'success') {
  const t = document.createElement('div');
  t.className = `fixed top-4 right-4 z-50 px-4 py-3 rounded-xl text-white text-sm font-medium shadow-lg transition-all ${type === 'success' ? 'bg-emerald-600' : 'bg-red-500'}`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

const priorityColors = { low: 'bg-gray-100 text-gray-600', medium: 'bg-amber-100 text-amber-700', high: 'bg-red-100 text-red-600', urgent: 'bg-red-200 text-red-800' };
const statusColors = { todo: 'bg-gray-100 text-gray-600', 'in-progress': 'bg-blue-100 text-blue-700', completed: 'bg-emerald-100 text-emerald-700' };

function sidebar() {
  const user = getUser();
  const nav = [
    { href: 'dashboard.html', label: 'Dashboard', icon: '🏠' },
    { href: 'projects.html', label: 'Projects', icon: '📁' },
    { href: 'tasks.html', label: 'Tasks', icon: '✅' },
    { href: 'kanban.html', label: 'Kanban', icon: '📋' },
    { href: 'team.html', label: 'Team', icon: '👥' },
  ];
  const current = window.location.pathname.split('/').pop();
  return `
    <aside class="fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-100 flex flex-col z-20">
      <div class="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
        <div class="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
          <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
          </svg>
        </div>
        <span class="font-bold text-xl text-gray-900">TaskFlow</span>
      </div>
      <nav class="flex-1 px-3 py-4 space-y-1">
        ${nav.map(n => `
          <a href="${n.href}" class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${current === n.href ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'}">
            <span>${n.icon}</span>${n.label}
          </a>`).join('')}
      </nav>
      <div class="p-4 border-t border-gray-100">
        <div class="flex items-center gap-3 p-2 rounded-xl">
          <div class="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
            style="background-color:${stringToColor(user?.name || '')}">
            ${getInitials(user?.name || '')}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold text-gray-900 truncate">${user?.name || ''}</p>
            <p class="text-xs text-gray-500 capitalize">${user?.role || ''}</p>
          </div>
          <button onclick="localStorage.clear(); window.location.href='login.html'"
            class="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors" title="Logout">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
          </button>
        </div>
      </div>
    </aside>
    <div class="ml-64 flex-1 min-h-screen bg-gray-50">`;
}
