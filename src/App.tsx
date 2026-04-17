/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Calendar, 
  Flag, 
  ListTodo, 
  Settings, 
  Menu, 
  X,
  Search,
  Filter,
  BarChart3,
  LogOut,
  Clock,
  Briefcase,
  User,
  Zap,
  Heart,
  TrendingUp,
  Target
} from 'lucide-react';
import { format, isToday, parseISO, startOfWeek, addDays, isSameDay } from 'date-fns';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area 
} from 'recharts';
import { cn } from './lib/utils';
import { Task, Category, Priority } from './types';

// Mock/Initial Data
const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Design System Review',
    description: 'Review the new professional design tokens for Aura Todo.',
    completed: false,
    priority: 'high',
    category: 'Work',
    dueDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Morning Yoga',
    completed: true,
    priority: 'medium',
    category: 'Health',
    dueDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  }
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('aura-tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });
  const [activeTab, setActiveTab] = useState<'all' | 'today' | 'analytics'>('all');
  const [filterCategory, setFilterCategory] = useState<Category | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('aura-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = filterCategory === 'All' || task.category === filterCategory;
      const matchesTab = 
        activeTab === 'all' || 
        (activeTab === 'today' && task.dueDate && isToday(parseISO(task.dueDate)));
      
      return matchesSearch && matchesCategory && matchesTab;
    }).sort((a, b) => {
      // Sort by completion first, then priority
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const priorityWeight = { high: 3, medium: 2, low: 1 };
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    });
  }, [tasks, activeTab, filterCategory, searchQuery]);

  const stats = useMemo(() => {
    const completedToday = tasks.filter(t => t.completed && t.dueDate && isToday(parseISO(t.dueDate))).length;
    return {
      completedToday,
      totalCount: tasks.length,
      progress: tasks.length > 0 ? (tasks.filter(t => t.completed).length / tasks.length) * 100 : 0
    };
  }, [tasks]);

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const categoryIcons: Record<string, React.ReactNode> = {
    Work: <Briefcase className="w-4 h-4" />,
    Personal: <User className="w-4 h-4" />,
    Aura: <Zap className="w-4 h-4" />,
    Urgent: <Flag className="w-4 h-4 text-brand-danger" />,
    Health: <Heart className="w-4 h-4 text-brand-success" />,
  };

  return (
    <div className="min-h-screen flex bg-zinc-50 overflow-hidden font-sans">
      {/* Sidebar - Desktop */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-[240px] bg-white border-r border-bento-border transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full p-8 gap-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-extrabold tracking-tight text-brand-primary">Aura Todo</h1>
            </div>
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-2 hover:bg-zinc-100 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1">
            <ul className="space-y-3">
              <SidebarNavItem 
                active={activeTab === 'all'} 
                onClick={() => setActiveTab('all')}
                label="Overview"
              />
              <SidebarNavItem 
                active={activeTab === 'today'} 
                onClick={() => setActiveTab('today')}
                label="My Tasks"
              />
              <SidebarNavItem 
                active={false} 
                onClick={() => {}}
                label="Calendar"
              />
              <SidebarNavItem 
                active={filterCategory !== 'All'} 
                onClick={() => {}}
                label="Categories"
              />
              <SidebarNavItem 
                active={activeTab === 'analytics'} 
                onClick={() => setActiveTab('analytics')}
                label="Analytics"
              />
            </ul>
          </nav>

          <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="w-8 h-8 rounded-full bg-zinc-200" />
            <div className="text-[13px] font-bold">Alex Rivera</div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative h-screen">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-white/80 backdrop-blur-md border-bottom border-zinc-200 px-6 py-4 flex items-center justify-between">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 rounded-lg hover:bg-zinc-100">
            <Menu className="w-6 h-6" />
          </button>
          <h2 className="text-lg font-bold">Today</h2>
          <div className="w-10 h-10 rounded-full bg-zinc-100" />
        </header>

        <div className="max-w-6xl mx-auto px-10 py-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 auto-rows-fr">
            {activeTab === 'analytics' ? (
              <div className="md:col-span-12">
                <AnalyticsView tasks={tasks} />
              </div>
            ) : (
              <>
                <header className="md:col-span-12 flex justify-between items-center mb-2">
                  <h1 className="text-[28px] font-bold">Good Morning, Alex</h1>
                  <div className="text-sm text-gray-500 font-medium">{format(new Date(), 'EEEE, MMM do')}</div>
                </header>

                <div className="bento-card md:col-span-6 md:row-span-4">
                  <div className="card-title">Today's Focus</div>
                  <div className="mb-6">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input 
                        type="text" 
                        placeholder="Search tasks..." 
                        className="w-full h-10 pl-10 pr-4 rounded-xl border border-bento-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto min-h-[400px]">
                    <AnimatePresence mode="popLayout">
                      {filteredTasks.length > 0 ? (
                        filteredTasks.map((task) => (
                          <TaskItem 
                            key={task.id} 
                            task={task} 
                            onToggle={() => toggleTask(task.id)}
                            onDelete={() => deleteTask(task.id)}
                          />
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
                          <ListTodo className="w-12 h-12 mb-4 opacity-20" />
                          <p className="text-sm">No tasks found</p>
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="bento-card md:col-span-6 md:row-span-2 bg-brand-primary text-white border-none py-8">
                  <div className="card-title !text-white/70">Efficiency Score</div>
                  <div className="text-[48px] font-extrabold mt-auto">{Math.round(stats.progress)}%</div>
                  <div className="text-sm opacity-90">Overall task completion progress!</div>
                </div>

                <div className="bento-card md:col-span-3 md:row-span-2 text-center items-center justify-center">
                  <div className="card-title">Day</div>
                  <div className="day-name text-sm text-gray-500 uppercase font-bold tracking-tight mb-1">{format(new Date(), 'EEEE')}</div>
                  <div className="text-[48px] font-bold leading-none mb-2">{format(new Date(), 'd')}</div>
                  <div className="text-[11px] text-gray-400 font-medium">
                    {tasks.filter(t => t.dueDate && isToday(parseISO(t.dueDate))).length} Focused Tasks Today
                  </div>
                </div>

                <div className="bento-card md:col-span-3 md:row-span-2">
                  <div className="card-title">Projects</div>
                  <div className="space-y-4">
                    {(['Work', 'Health', 'Aura'] as Category[]).map(cat => {
                      const catTasks = tasks.filter(t => t.category === cat);
                      const completed = catTasks.filter(t => t.completed).length;
                      const progress = catTasks.length > 0 ? (completed / catTasks.length) * 100 : 0;
                      return (
                        <div key={cat} className="space-y-1.5 cursor-pointer hover:opacity-80 transition-all" onClick={() => setFilterCategory(cat === filterCategory ? 'All' : cat)}>
                          <div className="flex justify-between items-center">
                            <span className="text-[12px] font-bold">{cat}</span>
                            <span className="text-[10px] text-gray-400">{Math.round(progress)}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              className={cn(
                                "h-full rounded-full transition-all",
                                cat === 'Urgent' ? "bg-brand-danger" : 
                                cat === 'Health' ? "bg-brand-success" : "bg-brand-primary"
                              )} 
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Floating Add Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsAddingTask(true)}
          className="fixed bottom-8 right-8 w-14 h-14 bg-zinc-900 text-white rounded-2xl shadow-2xl flex items-center justify-center z-40"
        >
          <Plus className="w-8 h-8" />
        </motion.button>
      </main>

      {/* New Task Overlay */}
      <AnimatePresence>
        {isAddingTask && (
          <AddTaskModal 
            onClose={() => setIsAddingTask(false)} 
            onAdd={(task) => {
              setTasks(prev => [task, ...prev]);
              setIsAddingTask(false);
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarNavItem({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) {
  return (
    <li 
      onClick={onClick}
      className={cn(
        "text-sm font-bold px-3.5 py-2.5 rounded-lg cursor-pointer transition-colors",
        active ? "bg-blue-50 text-brand-primary" : "text-gray-500 hover:bg-gray-50"
      )}
    >
      {label}
    </li>
  );
}

function NavItem({ active, onClick, icon, label, count }: { 
  active: boolean, 
  onClick: () => void, 
  icon: React.ReactNode, 
  label: string,
  count?: number
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center justify-between px-3 py-3 rounded-xl transition-all",
        active ? "bg-zinc-900 text-white shadow-lg shadow-zinc-200" : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700"
      )}
    >
      <div className="flex items-center gap-3">
        {icon}
        <span className="font-semibold text-sm">{label}</span>
      </div>
      {count !== undefined && (
        <span className={cn(
          "text-xs px-2 py-0.5 rounded-full font-bold",
          active ? "bg-white/20" : "bg-zinc-100 text-zinc-500"
        )}>{count}</span>
      )}
    </button>
  );
}

interface TaskItemProps {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
}

function AnalyticsView({ tasks }: { tasks: Task[] }) {
  const chartData = useMemo(() => {
    const start = startOfWeek(new Date());
    return Array.from({ length: 7 }).map((_, i) => {
      const day = addDays(start, i);
      const completed = tasks.filter(t => t.completed && t.dueDate && isSameDay(parseISO(t.dueDate), day)).length;
      return {
        name: format(day, 'EEE'),
        completed
      };
    });
  }, [tasks]);

  const totalCompleted = tasks.filter(t => t.completed).length;
  const completionRate = tasks.length > 0 ? Math.round((totalCompleted / tasks.length) * 100) : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-8"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon={<TrendingUp className="w-5 h-5 text-brand-success" />}
          label="Completion Rate"
          value={`${completionRate}%`}
          desc="Overall productivity"
        />
        <StatCard 
          icon={<Target className="w-5 h-5 text-brand-accent" />}
          label="Weekly Total"
          value={totalCompleted.toString()}
          desc="Tasks finished this week"
        />
        <StatCard 
          icon={<Zap className="w-5 h-5 text-brand-warning" />}
          label="Aura Score"
          value="98"
          desc="Based on focus quality"
        />
      </div>

      <div className="glass-card p-8">
        <h3 className="text-xl font-bold mb-8 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-zinc-400" />
          Weekly Performance
        </h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorComp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#18181b" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#18181b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#888' }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#888' }}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
              />
              <Area 
                type="monotone" 
                dataKey="completed" 
                stroke="#18181b" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorComp)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ icon, label, value, desc }: { icon: React.ReactNode, label: string, value: string, desc: string }) {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{label}</span>
        {icon}
      </div>
      <div className="text-3xl font-black mb-1">{value}</div>
      <p className="text-xs text-zinc-500 font-medium">{desc}</p>
    </div>
  );
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete }) => {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-none group">
      <button 
        onClick={onToggle}
        className={cn(
          "w-5 h-5 border-2 rounded-md flex items-center justify-center transition-all",
          task.completed ? "bg-brand-primary border-brand-primary" : "border-gray-200"
        )}
      >
        {task.completed && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
      </button>
      <div className="flex-1 min-w-0">
        <p className={cn(
          "text-[15px] font-semibold transition-all truncate",
          task.completed ? "line-through text-gray-400" : "text-gray-900"
        )}>
          {task.title}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-500">
          {task.category}
        </span>
        <button 
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-brand-danger transition-all"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function AddTaskModal({ onClose, onAdd }: { onClose: () => void, onAdd: (task: Task) => void }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<Category>('Work');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAdd({
      id: Date.now().toString(),
      title,
      completed: false,
      priority,
      category,
      dueDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-zinc-900/40 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl relative"
      >
        <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-zinc-100 rounded-xl transition-colors">
          <X className="w-5 h-5 text-zinc-400" />
        </button>

        <h3 className="text-2xl font-bold mb-6">New Task</h3>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 block">What needs to be done?</label>
            <input 
              autoFocus
              type="text" 
              placeholder="e.g., Finalize project roadmap" 
              className="input-field"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 block">Priority</label>
              <select 
                className="input-field appearance-none cursor-pointer"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 block">Category</label>
              <select 
                className="input-field appearance-none cursor-pointer"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
              >
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Aura">Aura</option>
                <option value="Health">Health</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn-primary w-full">
            Create Task
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}
