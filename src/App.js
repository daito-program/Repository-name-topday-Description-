import React, { useState, useEffect } from 'react';
import { Check, Trash2, Plus, Circle, CheckCircle2, ChevronDown, ChevronRight, ChevronLeft, Menu, X, Flame, Trophy, Target, LogOut, Settings, User } from 'lucide-react';

export default function TopDayApp() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState('all');
  const [expandedTasks, setExpandedTasks] = useState(new Set());
  const [addingSubtaskTo, setAddingSubtaskTo] = useState(null);
  const [subtaskInput, setSubtaskInput] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [completionHistory, setCompletionHistory] = useState({});
  const [taskHistory, setTaskHistory] = useState({});
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalDate, setGoalDate] = useState('');
  const [showMyPage, setShowMyPage] = useState(false);
  const [recurringTasks, setRecurringTasks] = useState([]);
  const [autoCarryOver, setAutoCarryOver] = useState(true);
  const [lastProcessedDate, setLastProcessedDate] = useState('');
  const [recurringTaskInput, setRecurringTaskInput] = useState('');
  const [addingSubtaskToRecurring, setAddingSubtaskToRecurring] = useState(null);
  const [recurringSubtaskInput, setRecurringSubtaskInput] = useState('');
  const [expandedRecurringTasks, setExpandedRecurringTasks] = useState(new Set());

  const [emailInput, setEmailInput] = useState('');

  // 自動ログイン（30日間有効）
  useEffect(() => {
    const savedAuth = localStorage.getItem('topday_auth');
    if (savedAuth) {
      try {
        const auth = JSON.parse(savedAuth);
        const now = new Date().getTime();
        const thirtyDays = 30 * 24 * 60 * 60 * 1000; // 30日をミリ秒に変換
        
        // 30日以内なら自動ログイン
        if (now - auth.loginTime < thirtyDays) {
          const user = {
            email: auth.email,
            name: auth.email.split('@')[0],
            picture: null
          };
          setUser(user);
          loadUserData(auth.email);
        } else {
          // 30日経過したら認証情報を削除
          localStorage.removeItem('topday_auth');
        }
      } catch (e) {
        console.error('自動ログインエラー:', e);
      }
    }
  }, []);

  const handleEmailLogin = () => {
    if (emailInput.trim() && emailInput.includes('@')) {
      const username = emailInput.split('@')[0];
      const user = { 
        email: emailInput.trim(),
        name: username,
        picture: null
      };
      setUser(user);
      
      // 認証情報を保存（30日間有効）
      const auth = {
        email: emailInput.trim(),
        loginTime: new Date().getTime()
      };
      localStorage.setItem('topday_auth', JSON.stringify(auth));
      
      // メールアドレスをキーにしてlocalStorageからデータを読み込む
      loadUserData(emailInput.trim());
    }
  };

  const loadUserData = (email) => {
    const key = `topday_${email}`;
    const savedData = localStorage.getItem(key);
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        setTasks(data.tasks || []);
        setGoals(data.goals || []);
        setCompletionHistory(data.completionHistory || {});
        setTaskHistory(data.taskHistory || {});
        setRecurringTasks(data.recurringTasks || []);
        setAutoCarryOver(data.autoCarryOver !== undefined ? data.autoCarryOver : true);
        setLastProcessedDate(data.lastProcessedDate || '');
      } catch (e) {
        console.error('データ読み込みエラー:', e);
      }
    }
  };

  const saveUserData = () => {
    if (user && user.email) {
      const key = `topday_${user.email}`;
      const data = {
        tasks,
        goals,
        completionHistory,
        taskHistory,
        recurringTasks,
        autoCarryOver,
        lastProcessedDate
      };
      localStorage.setItem(key, JSON.stringify(data));
    }
  };

  // データが変更されたら自動保存
  useEffect(() => {
    if (user) {
      saveUserData();
    }
  }, [tasks, goals, completionHistory, taskHistory, recurringTasks, autoCarryOver, lastProcessedDate]);

  const handleLogout = () => {
    // 認証情報を削除
    localStorage.removeItem('topday_auth');
    // ユーザーデータをリセット
    setUser(null);
    setTasks([]);
    setGoals([]);
    setCompletionHistory({});
    setTaskHistory({});
    setRecurringTasks([]);
    setShowMyPage(false);
  };

  const addGoal = () => {
    if (goalName.trim() && goalDate) {
      setGoals([...goals, {
        id: Date.now(),
        name: goalName,
        date: goalDate
      }]);
      setGoalName('');
      setGoalDate('');
      setShowGoalModal(false);
    }
  };

  const deleteGoal = (id) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const addRecurringTask = (taskText) => {
    if (taskText.trim()) {
      setRecurringTasks([...recurringTasks, {
        id: Date.now(),
        text: taskText,
        subtasks: []
      }]);
      setRecurringTaskInput('');
    }
  };

  const addRecurringSubtask = (parentId) => {
    if (recurringSubtaskInput.trim()) {
      setRecurringTasks(recurringTasks.map(task => {
        if (task.id === parentId) {
          return {
            ...task,
            subtasks: [...(task.subtasks || []), {
              id: Date.now(),
              text: recurringSubtaskInput
            }]
          };
        }
        return task;
      }));
      setRecurringSubtaskInput('');
    }
  };

  const deleteRecurringSubtask = (parentId, subtaskId) => {
    setRecurringTasks(recurringTasks.map(task => {
      if (task.id === parentId) {
        return {
          ...task,
          subtasks: task.subtasks.filter(st => st.id !== subtaskId)
        };
      }
      return task;
    }));
  };

  const toggleExpandedRecurring = (id) => {
    const newExpanded = new Set(expandedRecurringTasks);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRecurringTasks(newExpanded);
  };

  const deleteRecurringTask = (id) => {
    const taskToDelete = recurringTasks.find(t => t.id === id);
    if (taskToDelete) {
      // 定常TODOリストから削除
      setRecurringTasks(recurringTasks.filter(t => t.id !== id));
      // タスクリストからも該当する定常TODOを削除
      setTasks(tasks.filter(t => !(t.isRecurring && t.text === taskToDelete.text)));
    }
  };

  const getDaysUntilGoal = (goalDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(goalDate);
    target.setHours(0, 0, 0, 0);
    const diffTime = target - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getTodayString = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  };

  // 日付が変わったときの処理
  useEffect(() => {
    if (!user) return;
    
    const today = getTodayString();
    
    if (lastProcessedDate !== today) {
      // 定常TODOを追加（サブタスク付き）
      if (recurringTasks.length > 0) {
        const newRecurringTasks = recurringTasks.map(rt => ({
          id: Date.now() + Math.random(),
          text: rt.text,
          completed: false,
          subtasks: (rt.subtasks || []).map(st => ({
            id: Date.now() + Math.random(),
            text: st.text,
            completed: false
          })),
          isRecurring: true
        }));
        setTasks(prev => [...newRecurringTasks, ...prev]);
      }

      // 未完了タスクの引き継ぎ
      if (autoCarryOver && lastProcessedDate && tasks.length > 0) {
        const incompleteTasks = tasks.filter(t => !t.completed && !t.isRecurring);
        if (incompleteTasks.length > 0) {
          // 既存のタスクはそのまま残す（日付チェックのみ）
        }
      }

      setLastProcessedDate(today);
    }
  }, [user, lastProcessedDate]);

  // 定常TODOが追加されたときにタスクリストに即座に反映
  useEffect(() => {
    if (user && recurringTasks.length > 0) {
      // 既に存在する定常TODOタスクのテキストリスト
      const existingRecurringTexts = tasks
        .filter(t => t.isRecurring)
        .map(t => t.text);
      
      // 新しく追加された定常TODO
      const newRecurringTasks = recurringTasks
        .filter(rt => !existingRecurringTexts.includes(rt.text))
        .map(rt => ({
          id: Date.now() + Math.random(),
          text: rt.text,
          completed: false,
          subtasks: (rt.subtasks || []).map(st => ({
            id: Date.now() + Math.random(),
            text: st.text,
            completed: false
          })),
          isRecurring: true
        }));
      
      if (newRecurringTasks.length > 0) {
        setTasks(prev => [...newRecurringTasks, ...prev]);
      }
    }
  }, [recurringTasks]);

  const recordCompletion = () => {
    if (!user || tasks.length === 0) return;
    
    const today = getTodayString();
    const completedToday = tasks.filter(t => t.completed).length;
    const totalToday = tasks.length;
    
    setCompletionHistory(prev => ({
      ...prev,
      [today]: {
        completed: completedToday,
        total: totalToday,
        percentage: Math.round((completedToday / totalToday) * 100)
      }
    }));
    
    setTaskHistory(prev => ({
      ...prev,
      [today]: tasks.map(t => ({
        text: t.text,
        completed: t.completed,
        subtasks: t.subtasks.map(st => ({
          text: st.text,
          completed: st.completed
        }))
      }))
    }));
  };

  useEffect(() => {
    recordCompletion();
  }, [tasks]);

  const calculateStreak = () => {
    const dates = Object.keys(completionHistory).sort().reverse();
    let streak = 0;
    let currentDate = new Date();
    
    for (let i = 0; i < 100; i++) {
      const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
      
      if (completionHistory[dateStr] && completionHistory[dateStr].percentage >= 50) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return streak;
  };

  const addTask = () => {
    if (inputValue.trim()) {
      setTasks([{
        id: Date.now(),
        text: inputValue,
        completed: false,
        subtasks: []
      }, ...tasks]);
      setInputValue('');
    }
  };

  const addSubtask = (parentId) => {
    if (subtaskInput.trim()) {
      setTasks(tasks.map(task => {
        if (task.id === parentId) {
          return {
            ...task,
            subtasks: [...task.subtasks, {
              id: Date.now(),
              text: subtaskInput,
              completed: false
            }]
          };
        }
        return task;
      }));
      setSubtaskInput('');
      // 追加後もフォーカスを維持して連続入力
    }
  };

  const toggleTask = (taskId, subtaskId = null) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        if (subtaskId === null) {
          const newCompleted = !task.completed;
          return {
            ...task,
            completed: newCompleted,
            subtasks: task.subtasks.map(st => ({ ...st, completed: newCompleted }))
          };
        } else {
          const newSubtasks = task.subtasks.map(st =>
            st.id === subtaskId ? { ...st, completed: !st.completed } : st
          );
          const allCompleted = newSubtasks.length > 0 && newSubtasks.every(st => st.completed);
          return {
            ...task,
            subtasks: newSubtasks,
            completed: allCompleted
          };
        }
      }
      return task;
    }));
  };

  const deleteTask = (taskId, subtaskId = null) => {
    if (subtaskId === null) {
      setTasks(tasks.filter(task => task.id !== taskId));
    } else {
      setTasks(tasks.map(task => {
        if (task.id === taskId) {
          return {
            ...task,
            subtasks: task.subtasks.filter(st => st.id !== subtaskId)
          };
        }
        return task;
      }));
    }
  };

  const toggleExpanded = (id) => {
    const newExpanded = new Set(expandedTasks);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedTasks(newExpanded);
  };

  const getProgress = (task) => {
    if (task.subtasks.length === 0) return task.completed ? 100 : 0;
    const completed = task.subtasks.filter(st => st.completed).length;
    return Math.round((completed / task.subtasks.length) * 100);
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active' && task.completed) return false;
    if (filter === 'completed' && !task.completed) return false;
    return true;
  });

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    active: tasks.filter(t => !t.completed).length
  };

  const streak = calculateStreak();
  const totalCompletedDays = Object.keys(completionHistory).filter(
    date => completionHistory[date].percentage >= 50
  ).length;

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    return { daysInMonth, startingDayOfWeek, year, month };
  };

  const renderCalendar = () => {
    const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentMonth);
    const days = [];
    const weekDays = ['日', '月', '火', '水', '木', '金', '土'];
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(<div key={`empty-${i}`} style={{ aspectRatio: '1', padding: '4px' }} />);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayData = completionHistory[dateStr];
      const isToday = dateStr === getTodayString();
      const dayGoals = goals.filter(goal => goal.date === dateStr);
      const hasGoal = dayGoals.length > 0;
      
      days.push(
        <div
          key={day}
          style={{
            aspectRatio: '1',
            padding: '4px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '10px',
            background: isToday ? '#1f2937' : 
                       hasGoal ? '#dc2626' :
                       dayData && dayData.percentage >= 80 ? '#374151' :
                       dayData && dayData.percentage >= 50 ? '#4b5563' :
                       dayData ? '#f3f4f6' : 'transparent',
            cursor: dayData || hasGoal ? 'pointer' : 'default',
            position: 'relative'
          }}
        >
          <div style={{
            fontSize: '13px',
            fontWeight: isToday || hasGoal || (dayData && dayData.percentage >= 50) ? '600' : '400',
            color: isToday || hasGoal || (dayData && dayData.percentage >= 50) ? '#fff' : '#6b7280'
          }}>
            {day}
          </div>
          {hasGoal && (
            <div style={{
              fontSize: '9px',
              color: '#fff',
              fontWeight: '700',
              marginTop: '1px',
              maxWidth: '100%',
              overflow: 'hidden',
              textAlign: 'center',
              padding: '0 2px',
              lineHeight: 1
            }}>
              {dayGoals[0].name.substring(0, 2)}
            </div>
          )}
          {!hasGoal && dayData && dayData.percentage >= 80 && (
            <div style={{ fontSize: '13px', marginTop: '1px' }}>🔥</div>
          )}
          {!hasGoal && dayData && dayData.percentage >= 50 && dayData.percentage < 80 && (
            <div style={{ fontSize: '13px', marginTop: '1px', color: '#fff' }}>✓</div>
          )}
        </div>
      );
    }
    
    return (
      <div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '4px',
          marginBottom: '8px'
        }}>
          {weekDays.map(day => (
            <div key={day} style={{
              textAlign: 'center',
              fontSize: '12px',
              fontWeight: '600',
              color: '#9ca3af',
              padding: '8px 0'
            }}>
              {day}
            </div>
          ))}
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '4px'
        }}>
          {days}
        </div>
      </div>
    );
  };

  const changeMonth = (delta) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + delta, 1));
  };

  const getPast5DaysHistory = () => {
    const history = [];
    const today = new Date();
    
    for (let i = 1; i <= 5; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      
      if (taskHistory[dateStr]) {
        history.push({
          date: dateStr,
          displayDate: `${date.getMonth() + 1}/${date.getDate()}`,
          dayOfWeek: ['日', '月', '火', '水', '木', '金', '土'][date.getDay()],
          tasks: taskHistory[dateStr],
          stats: completionHistory[dateStr]
        });
      }
    }
    
    return history;
  };

  const past5Days = getPast5DaysHistory();

  if (!user) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1f2937 0%, #111827 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: '20px'
      }}>
        <div style={{
          background: '#fff',
          borderRadius: '24px',
          padding: '48px 32px',
          maxWidth: '420px',
          width: '100%',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{
              fontSize: '48px',
              marginBottom: '16px'
            }}>
              📝
            </div>
            <h1 style={{
              fontSize: '28px',
              fontWeight: '700',
              color: '#1f2937',
              margin: '0 0 8px 0'
            }}>
              TopDay
            </h1>
            <p style={{
              fontSize: '15px',
              color: '#6b7280',
              margin: 0
            }}>
              毎日のタスクを管理しよう
            </p>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{
              fontSize: '13px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '8px',
              display: 'block'
            }}>
              メールアドレスを入力
            </label>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && emailInput.trim() && emailInput.includes('@')) {
                  handleEmailLogin();
                }
              }}
              placeholder="yourname@gmail.com"
              style={{
                width: '100%',
                padding: '16px',
                fontSize: '16px',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#1f2937'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>

          <button
            onClick={handleEmailLogin}
            disabled={!emailInput.trim() || !emailInput.includes('@')}
            style={{
              width: '100%',
              padding: '16px',
              background: (emailInput.trim() && emailInput.includes('@')) ? '#1f2937' : '#d1d5db',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: (emailInput.trim() && emailInput.includes('@')) ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s'
            }}
          >
            ログイン
          </button>

          <div style={{
            marginTop: '24px',
            padding: '16px',
            background: '#f9fafb',
            borderRadius: '12px',
            border: '1px solid #e5e7eb'
          }}>
            <p style={{
              fontSize: '12px',
              color: '#6b7280',
              margin: 0,
              lineHeight: 1.6
            }}>
              💡 入力したメールアドレスがあなた専用のIDになります。<br/>
              同じメールアドレスで再ログインすると、前回のデータが復元されます。<br/>
              <br/>
              🔒 一度ログインすると<strong>30日間自動ログイン</strong>されます。<br/>
              次回からはメールアドレス入力不要！
            </p>
          </div>
        </div>
      </div>
    );
  }

  // マイページ表示
  if (showMyPage) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f9fafb',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        paddingBottom: '80px'
      }}>
        <div style={{
          background: '#fff',
          padding: '20px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          borderBottom: '1px solid #e5e7eb',
          position: 'sticky',
          top: 0,
          zIndex: 50
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px'
          }}>
            <button
              onClick={() => setShowMyPage(false)}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                border: '1px solid #e5e7eb',
                background: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ChevronLeft size={20} color="#1f2937" />
            </button>
            <h1 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#1f2937',
              margin: '0'
            }}>
              マイページ
            </h1>
          </div>
        </div>

        <div style={{
          padding: '20px',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          {/* User Info */}
          <div style={{
            background: '#fff',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '16px',
            border: '1px solid #e5e7eb',
            textAlign: 'center'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: '#1f2937',
              margin: '0 auto 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '36px'
            }}>
              👤
            </div>
            <div style={{
              fontSize: '18px',
              fontWeight: '700',
              color: '#1f2937',
              marginBottom: '4px'
            }}>
              {user.name}
            </div>
            <div style={{
              fontSize: '14px',
              color: '#6b7280'
            }}>
              {user.email}
            </div>
          </div>

          {/* Settings */}
          <div style={{
            background: '#fff',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '16px',
            border: '1px solid #e5e7eb'
          }}>
            <h3 style={{
              fontSize: '16px',
              fontWeight: '700',
              color: '#1f2937',
              margin: '0 0 16px 0'
            }}>
              設定
            </h3>

            {/* Auto Carry Over */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 0',
              borderBottom: '1px solid #f3f4f6'
            }}>
              <div>
                <div style={{
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#1f2937',
                  marginBottom: '4px'
                }}>
                  未完了タスクの自動引き継ぎ
                </div>
                <div style={{
                  fontSize: '13px',
                  color: '#6b7280'
                }}>
                  未完了のタスクを次の日に自動で引き継ぎます
                </div>
              </div>
              <button
                onClick={() => setAutoCarryOver(!autoCarryOver)}
                style={{
                  width: '52px',
                  height: '32px',
                  borderRadius: '16px',
                  border: 'none',
                  background: autoCarryOver ? '#1f2937' : '#e5e7eb',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.2s'
                }}
              >
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  background: '#fff',
                  position: 'absolute',
                  top: '4px',
                  left: autoCarryOver ? '24px' : '4px',
                  transition: 'all 0.2s'
                }} />
              </button>
            </div>
          </div>

          {/* Recurring Tasks */}
          <div style={{
            background: '#fff',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '16px',
            border: '1px solid #e5e7eb'
          }}>
            <h3 style={{
              fontSize: '16px',
              fontWeight: '700',
              color: '#1f2937',
              margin: '0 0 16px 0'
            }}>
              定常TODO（毎日自動追加）
            </h3>

            {recurringTasks.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '32px 20px',
                color: '#9ca3af',
                fontSize: '14px'
              }}>
                まだ定常TODOがありません
              </div>
            ) : (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                marginBottom: '16px'
              }}>
                {recurringTasks.map(task => {
                  const isExpanded = expandedRecurringTasks.has(task.id);
                  const hasSubtasks = task.subtasks && task.subtasks.length > 0;
                  
                  return (
                    <div
                      key={task.id}
                      style={{
                        background: '#f9fafb',
                        borderRadius: '10px',
                        padding: '12px',
                        border: '1px solid #e5e7eb'
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        <div
                          onClick={() => {
                            setAddingSubtaskToRecurring(task.id);
                            setRecurringSubtaskInput('');
                            if (hasSubtasks && !isExpanded) {
                              toggleExpandedRecurring(task.id);
                            }
                          }}
                          style={{
                            flex: 1,
                            cursor: 'pointer'
                          }}
                        >
                          <div style={{
                            fontSize: '14px',
                            color: '#1f2937',
                            fontWeight: '600',
                            marginBottom: hasSubtasks ? '4px' : '0'
                          }}>
                            {task.text}
                          </div>
                          {hasSubtasks && (
                            <div style={{
                              fontSize: '11px',
                              color: '#6b7280'
                            }}>
                              サブタスク: {task.subtasks.length}個
                            </div>
                          )}
                        </div>

                        {hasSubtasks && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpandedRecurring(task.id);
                            }}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '6px',
                              border: '1px solid #e5e7eb',
                              background: '#fff',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            {isExpanded ? (
                              <ChevronDown size={16} color="#1f2937" />
                            ) : (
                              <ChevronRight size={16} color="#6b7280" />
                            )}
                          </button>
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteRecurringTask(task.id);
                          }}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '6px',
                            border: '1px solid #e5e7eb',
                            background: '#fff',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Trash2 size={14} color="#dc2626" />
                        </button>
                      </div>

                      {/* Subtasks */}
                      {isExpanded && hasSubtasks && (
                        <div style={{
                          marginTop: '8px',
                          paddingLeft: '8px',
                          borderLeft: '2px solid #e5e7eb'
                        }}>
                          {task.subtasks.map(subtask => (
                            <div
                              key={subtask.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '6px',
                                marginBottom: '4px',
                                background: '#fff',
                                borderRadius: '6px'
                              }}
                            >
                              <span style={{
                                flex: 1,
                                fontSize: '13px',
                                color: '#374151'
                              }}>
                                {subtask.text}
                              </span>
                              <button
                                onClick={() => deleteRecurringSubtask(task.id, subtask.id)}
                                style={{
                                  width: '24px',
                                  height: '24px',
                                  borderRadius: '4px',
                                  border: '1px solid #e5e7eb',
                                  background: '#fff',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                              >
                                <Trash2 size={12} color="#dc2626" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Subtask Input */}
                      {addingSubtaskToRecurring === task.id && (
                        <div style={{
                          marginTop: '8px',
                          paddingLeft: hasSubtasks ? '8px' : '0'
                        }}>
                          <div style={{
                            display: 'flex',
                            gap: '6px',
                            padding: '8px',
                            background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
                            borderRadius: '8px',
                            border: '2px dashed #1f2937'
                          }}>
                            <Plus size={16} color="#1f2937" style={{ flexShrink: 0, marginTop: '1px' }} />
                            <input
                              type="text"
                              value={recurringSubtaskInput}
                              onChange={(e) => setRecurringSubtaskInput(e.target.value)}
                              onKeyPress={(e) => {
                                if (e.key === 'Enter' && recurringSubtaskInput.trim()) {
                                  addRecurringSubtask(task.id);
                                  if (!isExpanded) {
                                    toggleExpandedRecurring(task.id);
                                  }
                                }
                              }}
                              placeholder="サブタスクを入力してEnter..."
                              autoFocus
                              style={{
                                flex: 1,
                                padding: '0',
                                fontSize: '16px',
                                border: 'none',
                                outline: 'none',
                                background: 'transparent',
                                fontWeight: '500'
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div style={{
              display: 'flex',
              gap: '8px'
            }}>
              <input
                type="text"
                value={recurringTaskInput}
                onChange={(e) => setRecurringTaskInput(e.target.value)}
                placeholder="例: 朝の運動"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && recurringTaskInput.trim()) {
                    addRecurringTask(recurringTaskInput);
                  }
                }}
                style={{
                  flex: 1,
                  padding: '12px',
                  fontSize: '16px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '10px',
                  outline: 'none'
                }}
              />
              <button
                onClick={() => {
                  if (recurringTaskInput.trim()) {
                    addRecurringTask(recurringTaskInput);
                  }
                }}
                style={{
                  padding: '12px 20px',
                  background: '#1f2937',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                追加
              </button>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '16px',
              background: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              fontSize: '15px',
              fontWeight: '600',
              color: '#dc2626',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <LogOut size={18} />
            ログアウト
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f9fafb',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      paddingBottom: '80px'
    }}>
      {/* Header */}
      <div style={{
        background: '#fff',
        padding: '12px 16px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        borderBottom: '1px solid #e5e7eb'
      }}>
        {/* Top Row: Menu, Title, User */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '8px'
        }}>
          <button
            onClick={() => setDrawerOpen(true)}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              border: '1px solid #e5e7eb',
              background: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Menu color="#1f2937" size={18} />
          </button>

          <h1 style={{
            fontSize: '16px',
            fontWeight: '700',
            color: '#1f2937',
            margin: '0'
          }}>
            TopDay
          </h1>

          <button
            onClick={() => setShowMyPage(true)}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              border: '1px solid #e5e7eb',
              background: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <User color="#6b7280" size={18} />
          </button>
        </div>

        {/* Stats Row - Simple */}
        <div style={{
          display: 'flex',
          gap: '6px',
          marginBottom: '8px',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            background: '#f3f4f6',
            padding: '6px 12px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: '600',
            color: '#6b7280',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ color: '#1f2937', fontSize: '14px' }}>{stats.completed}</span>
            <span>/</span>
            <span>{stats.total}</span>
            <span style={{ marginLeft: '2px' }}>完了</span>
          </div>
        </div>

        {/* Goals - Compact */}
        {goals.length > 0 && (
          <div style={{
            marginBottom: '8px',
            display: 'flex',
            gap: '4px',
            overflowX: 'auto',
            paddingBottom: '2px'
          }}>
            {goals.slice(0, 2).map(goal => {
              const daysUntil = getDaysUntilGoal(goal.date);
              return (
                <div
                  key={goal.id}
                  style={{
                    background: daysUntil <= 7 ? '#1f2937' : '#f3f4f6',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: '600',
                    color: daysUntil <= 7 ? '#fff' : '#1f2937',
                    whiteSpace: 'nowrap'
                  }}
                >
                  🎯 {goal.name} ({daysUntil > 0 ? `${daysUntil}日` : daysUntil === 0 ? '今日' : `+${Math.abs(daysUntil)}`})
                </div>
              );
            })}
          </div>
        )}

        {/* Filters */}
        <div style={{
          display: 'flex',
          gap: '4px'
        }}>
          {['all', 'active', 'completed'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: filter === f ? '1px solid #1f2937' : '1px solid #e5e7eb',
                background: filter === f ? '#1f2937' : '#fff',
                color: filter === f ? '#fff' : '#6b7280',
                fontSize: '11px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {f === 'all' ? 'すべて' : f === 'active' ? 'やること' : 'できた'}
            </button>
          ))}
        </div>
      </div>

      {/* Goal Modal */}
      {showGoalModal && (
        <div
          onClick={() => setShowGoalModal(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff',
              borderRadius: '20px',
              padding: '24px',
              maxWidth: '400px',
              width: '100%'
            }}
          >
            <h3 style={{
              fontSize: '18px',
              fontWeight: '700',
              color: '#1f2937',
              margin: '0 0 20px 0'
            }}>
              目標を追加
            </h3>
            <div style={{ marginBottom: '12px' }}>
              <label style={{
                fontSize: '13px',
                fontWeight: '600',
                color: '#6b7280',
                marginBottom: '6px',
                display: 'block'
              }}>
                目標名
              </label>
              <input
                type="text"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                placeholder="例: 数学のテスト"
                style={{
                  width: '100%',
                  padding: '14px',
                  fontSize: '16px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              <label style={{
                fontSize: '13px',
                fontWeight: '600',
                color: '#6b7280',
                marginBottom: '6px',
                display: 'block'
              }}>
                📅 目標達成日
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="date"
                  value={goalDate}
                  onChange={(e) => setGoalDate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '14px',
                    fontSize: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    outline: 'none',
                    boxSizing: 'border-box',
                    cursor: 'pointer',
                    background: '#f9fafb'
                  }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setShowGoalModal(false)}
                style={{
                  flex: 1,
                  padding: '14px',
                  background: '#f3f4f6',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#6b7280',
                  cursor: 'pointer'
                }}
              >
                キャンセル
              </button>
              <button
                onClick={() => {
                  if (goalName.trim() && goalDate) {
                    addGoal();
                  }
                }}
                disabled={!goalName.trim() || !goalDate}
                style={{
                  flex: 1,
                  padding: '14px',
                  background: (goalName.trim() && goalDate) ? '#1f2937' : '#d1d5db',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '15px',
                  fontWeight: '600',
                  color: '#fff',
                  cursor: (goalName.trim() && goalDate) ? 'pointer' : 'not-allowed'
                }}
              >
                追加
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drawer Overlay */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.4)',
            zIndex: 90
          }}
        />
      )}

      {/* Drawer */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: drawerOpen ? 0 : '-100%',
        bottom: 0,
        width: '85%',
        maxWidth: '400px',
        background: '#fff',
        zIndex: 100,
        transition: 'left 0.3s ease-out',
        overflowY: 'auto',
        boxShadow: '4px 0 20px rgba(0,0,0,0.15)'
      }}>
        <div style={{
          padding: '20px',
          background: '#1f2937',
          color: '#fff',
          borderBottom: '1px solid #374151'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px'
          }}>
            <h2 style={{
              fontSize: '20px',
              fontWeight: '700',
              margin: 0
            }}>
              統計とカレンダー
            </h2>
            <button
              onClick={() => setDrawerOpen(false)}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                border: 'none',
                background: 'rgba(255,255,255,0.1)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X color="#fff" size={20} />
            </button>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '12px',
            marginBottom: '12px'
          }}>
            <div style={{
              background: 'rgba(255,255,255,0.1)',
              padding: '20px',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: 'rgba(255,255,255,0.15)',
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px'
              }}>
                🔥
              </div>
              <div>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#fff' }}>
                  {streak}
                </div>
                <div style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '500' }}>
                  日連続達成
                </div>
              </div>
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.1)',
              padding: '20px',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: 'rgba(255,255,255,0.15)',
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px'
              }}>
                🏆
              </div>
              <div>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#fff' }}>
                  {totalCompletedDays}
                </div>
                <div style={{ fontSize: '13px', color: '#d1d5db', fontWeight: '500' }}>
                  合計達成日数
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowGoalModal(true)}
            style={{
              width: '100%',
              padding: '14px',
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '12px',
              color: '#fff',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <Target size={18} />
            目標を追加
          </button>
        </div>

        {goals.length > 0 && (
          <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
            <h3 style={{
              fontSize: '16px',
              fontWeight: '700',
              color: '#1f2937',
              marginBottom: '16px'
            }}>
              すべての目標
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {goals.map(goal => {
                const daysUntil = getDaysUntilGoal(goal.date);
                return (
                  <div
                    key={goal.id}
                    style={{
                      background: '#f9fafb',
                      padding: '16px',
                      borderRadius: '14px',
                      border: '1px solid #e5e7eb'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      marginBottom: '8px'
                    }}>
                      <div style={{
                        fontSize: '15px',
                        fontWeight: '600',
                        color: '#1f2937'
                      }}>
                        🎯 {goal.name}
                      </div>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        style={{
                          padding: '4px',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#9ca3af'
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div style={{
                      fontSize: '13px',
                      color: '#6b7280',
                      marginBottom: '6px'
                    }}>
                      目標日: {new Date(goal.date).toLocaleDateString('ja-JP')}
                    </div>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: daysUntil <= 7 ? '#dc2626' : '#1f2937'
                    }}>
                      {daysUntil > 0 ? `あと${daysUntil}日` : daysUntil === 0 ? '今日が本番！' : `${Math.abs(daysUntil)}日経過`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ padding: '20px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px'
          }}>
            <button
              onClick={() => changeMonth(-1)}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                border: '1px solid #e5e7eb',
                background: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ChevronLeft size={18} color="#6b7280" />
            </button>
            
            <div style={{
              fontSize: '16px',
              fontWeight: '700',
              color: '#1f2937'
            }}>
              {currentMonth.getFullYear()}年 {currentMonth.getMonth() + 1}月
            </div>
            
            <button
              onClick={() => changeMonth(1)}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                border: '1px solid #e5e7eb',
                background: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ChevronRight size={18} color="#6b7280" />
            </button>
          </div>

          {renderCalendar()}

          <div style={{
            marginTop: '24px',
            padding: '16px',
            background: '#f9fafb',
            borderRadius: '14px',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{
              fontSize: '13px',
              fontWeight: '600',
              color: '#6b7280',
              marginBottom: '12px'
            }}>
              達成度の見方
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  background: '#dc2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '8px',
                  color: '#fff',
                  fontWeight: '700'
                }}>テス</div>
                <span style={{ fontSize: '13px', color: '#374151', fontWeight: '500' }}>目標の日（赤背景に最初の2文字）</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  background: '#374151',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px'
                }}>🔥</div>
                <span style={{ fontSize: '13px', color: '#374151', fontWeight: '500' }}>80%以上達成</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  background: '#4b5563',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11px',
                  color: '#fff',
                  fontWeight: '600'
                }}>✓</div>
                <span style={{ fontSize: '13px', color: '#374151', fontWeight: '500' }}>50-79%達成</span>
              </div>
            </div>
          </div>

          {streak >= 3 && (
            <div style={{
              marginTop: '20px',
              padding: '24px',
              background: '#1f2937',
              borderRadius: '16px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '44px', marginBottom: '12px' }}>🔥</div>
              <div style={{ fontSize: '18px', fontWeight: '700', color: '#fff', marginBottom: '6px' }}>
                すごい！{streak}日連続達成中！
              </div>
              <div style={{ fontSize: '13px', color: '#d1d5db' }}>
                この調子で続けよう！
              </div>
            </div>
          )}

          <div style={{ marginTop: '32px' }}>
            <h3 style={{
              fontSize: '16px',
              fontWeight: '700',
              color: '#1f2937',
              marginBottom: '16px'
            }}>
              過去5日間のタスク
            </h3>
            
            {past5Days.length === 0 ? (
              <div style={{
                padding: '32px 20px',
                textAlign: 'center',
                background: '#f9fafb',
                borderRadius: '14px',
                color: '#9ca3af',
                fontSize: '14px',
                border: '1px solid #e5e7eb'
              }}>
                まだ履歴がありません
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {past5Days.map((day) => (
                  <div
                    key={day.date}
                    style={{
                      background: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '14px',
                      padding: '16px'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '12px'
                    }}>
                      <div>
                        <div style={{
                          fontSize: '15px',
                          fontWeight: '700',
                          color: '#1f2937'
                        }}>
                          {day.displayDate} ({day.dayOfWeek})
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: '#6b7280',
                          marginTop: '2px'
                        }}>
                          {day.stats.completed} / {day.stats.total} 完了 ({day.stats.percentage}%)
                        </div>
                      </div>
                      {day.stats.percentage >= 80 && (
                        <div style={{ fontSize: '24px' }}>🔥</div>
                      )}
                    </div>

                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px'
                    }}>
                      {day.tasks.slice(0, 3).map((task, taskIndex) => (
                        <div
                          key={taskIndex}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px',
                            background: '#f9fafb',
                            borderRadius: '8px'
                          }}
                        >
                          <div style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '5px',
                            background: task.completed ? '#1f2937' : '#e5e7eb',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            {task.completed && (
                              <Check color="#fff" size={12} strokeWidth={3} />
                            )}
                          </div>
                          <span style={{
                            fontSize: '13px',
                            color: task.completed ? '#9ca3af' : '#374151',
                            textDecoration: task.completed ? 'line-through' : 'none',
                            flex: 1,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}>
                            {task.text}
                          </span>
                        </div>
                      ))}
                      {day.tasks.length > 3 && (
                        <div style={{
                          fontSize: '11px',
                          color: '#9ca3af',
                          textAlign: 'center',
                          paddingTop: '4px'
                        }}>
                          他 {day.tasks.length - 3} 件
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tasks */}
      <div style={{
        padding: '12px 16px',
        maxWidth: '600px',
        margin: '0 auto'
      }}>
        {/* Add Task Area - Compact */}
        <div style={{
          background: '#fff',
          borderRadius: '12px',
          padding: '10px',
          marginBottom: '10px',
          border: '2px dashed #e5e7eb',
          cursor: 'pointer'
        }}
        onClick={(e) => {
          if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON') {
            e.currentTarget.querySelector('input').focus();
          }
        }}
        >
          <div style={{
            display: 'flex',
            gap: '8px',
            alignItems: 'center'
          }}>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && inputValue.trim() && addTask()}
              placeholder="タスクを追加..."
              style={{
                flex: 1,
                padding: '8px 12px',
                fontSize: '16px',
                border: 'none',
                borderRadius: '8px',
                outline: 'none',
                background: '#f9fafb'
              }}
            />
            {inputValue.trim() && (
              <button
                onClick={addTask}
                style={{
                  background: '#1f2937',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600',
                  whiteSpace: 'nowrap'
                }}
              >
                追加
              </button>
            )}
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            background: '#fff',
            borderRadius: '16px',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>📝</div>
            <p style={{
              fontSize: '14px',
              color: '#9ca3af',
              margin: 0
            }}>
              上のエリアをクリックしてタスクを追加
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filteredTasks.map((task) => {
              const progress = getProgress(task);
              const isExpanded = expandedTasks.has(task.id);
              const hasSubtasks = task.subtasks.length > 0;

              return (
                <div
                  key={task.id}
                  style={{
                    background: '#fff',
                    borderRadius: '12px',
                    padding: '12px',
                    border: task.completed ? '2px solid #1f2937' : '1px solid #e5e7eb'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    {/* Complete Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTask(task.id);
                      }}
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        border: 'none',
                        background: task.completed ? '#1f2937' : '#f3f4f6',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      {task.completed ? (
                        <CheckCircle2 color="#fff" size={22} strokeWidth={2.5} />
                      ) : (
                        <Circle color="#9ca3af" size={22} strokeWidth={2.5} />
                      )}
                    </button>

                    {/* Task Content */}
                    <div 
                      onClick={() => {
                        setAddingSubtaskTo(task.id);
                        setSubtaskInput('');
                        if (hasSubtasks && !isExpanded) {
                          toggleExpanded(task.id);
                        }
                      }}
                      style={{ 
                        flex: 1, 
                        minWidth: 0,
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{
                        fontSize: '14px',
                        color: task.completed ? '#9ca3af' : '#1f2937',
                        textDecoration: task.completed ? 'line-through' : 'none',
                        marginBottom: hasSubtasks ? '6px' : '0',
                        wordBreak: 'break-word',
                        fontWeight: task.completed ? '400' : '600'
                      }}>
                        {task.text}
                      </div>
                      
                      {hasSubtasks && (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '11px',
                          color: '#6b7280'
                        }}>
                          <div style={{
                            flex: 1,
                            height: '4px',
                            background: '#e5e7eb',
                            borderRadius: '2px',
                            overflow: 'hidden'
                          }}>
                            <div style={{
                              width: `${progress}%`,
                              height: '100%',
                              background: progress === 100 ? '#1f2937' : '#4b5563',
                              borderRadius: '2px',
                              transition: 'width 0.3s'
                            }} />
                          </div>
                          <span style={{ fontWeight: '600', minWidth: '40px', fontSize: '10px' }}>
                            {task.subtasks.filter(st => st.completed).length}/{task.subtasks.length}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Expand/Collapse Button */}
                    {hasSubtasks && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleExpanded(task.id);
                        }}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '8px',
                          border: '1px solid #e5e7eb',
                          background: '#f9fafb',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        {isExpanded ? (
                          <ChevronDown size={18} color="#1f2937" strokeWidth={2.5} />
                        ) : (
                          <ChevronRight size={18} color="#6b7280" strokeWidth={2.5} />
                        )}
                      </button>
                    )}

                    {/* Delete Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteTask(task.id);
                      }}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        border: '1px solid #e5e7eb',
                        background: '#fff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <Trash2 color="#dc2626" size={14} />
                    </button>
                  </div>

                  {/* Subtasks - Show when expanded */}
                  {isExpanded && hasSubtasks && (
                    <div style={{
                      marginTop: '10px',
                      paddingLeft: '12px',
                      borderLeft: '2px solid #e5e7eb'
                    }}>
                      {task.subtasks.map((subtask, idx) => (
                        <div
                          key={subtask.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px',
                            marginBottom: '6px',
                            background: '#f9fafb',
                            borderRadius: '8px',
                            border: '1px solid #f3f4f6',
                            animation: `slideIn 0.2s ease-out ${idx * 0.05}s both`
                          }}
                        >
                          <button
                            onClick={() => toggleTask(task.id, subtask.id)}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '6px',
                              border: 'none',
                              background: subtask.completed ? '#1f2937' : '#fff',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            {subtask.completed ? (
                              <Check color="#fff" size={16} strokeWidth={3} />
                            ) : (
                              <Circle color="#9ca3af" size={16} strokeWidth={2.5} />
                            )}
                          </button>

                          <span style={{
                            flex: 1,
                            fontSize: '13px',
                            color: subtask.completed ? '#9ca3af' : '#374151',
                            textDecoration: subtask.completed ? 'line-through' : 'none',
                            wordBreak: 'break-word',
                            fontWeight: subtask.completed ? '400' : '500'
                          }}>
                            {subtask.text}
                          </span>

                          <button
                            onClick={() => deleteTask(task.id, subtask.id)}
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '6px',
                              border: '1px solid #e5e7eb',
                              background: '#fff',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            <Trash2 color="#dc2626" size={12} />
                          </button>
                        </div>
                      ))}
                      
                      {/* Preview subtask */}
                      {addingSubtaskTo === task.id && subtaskInput.trim() && (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '8px',
                          marginBottom: '6px',
                          background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
                          borderRadius: '8px',
                          border: '2px solid #86efac',
                          animation: 'slideIn 0.2s ease-out'
                        }}>
                          <div style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '6px',
                            border: '2px dashed #22c55e',
                            background: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            <Circle color="#22c55e" size={16} strokeWidth={2.5} />
                          </div>

                          <span style={{
                            flex: 1,
                            fontSize: '13px',
                            color: '#166534',
                            wordBreak: 'break-word',
                            fontWeight: '500'
                          }}>
                            {subtaskInput}
                          </span>

                          <div style={{
                            fontSize: '10px',
                            color: '#16a34a',
                            fontWeight: '600',
                            padding: '3px 6px',
                            background: '#fff',
                            borderRadius: '4px'
                          }}>
                            Enter
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Subtask Input */}
                  {addingSubtaskTo === task.id && (
                    <div style={{
                      marginTop: '10px',
                      paddingLeft: hasSubtasks ? '12px' : '0'
                    }}>
                      <div style={{
                        display: 'flex',
                        gap: '6px',
                        padding: '10px',
                        background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
                        borderRadius: '10px',
                        border: '2px dashed #1f2937'
                      }}>
                        <Plus size={18} color="#1f2937" style={{ flexShrink: 0, marginTop: '1px' }} />
                        <input
                          type="text"
                          value={subtaskInput}
                          onChange={(e) => setSubtaskInput(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter' && subtaskInput.trim()) {
                              addSubtask(task.id);
                              if (!isExpanded) {
                                toggleExpanded(task.id);
                              }
                            }
                          }}
                          placeholder="サブタスクを入力してEnter..."
                          autoFocus
                          style={{
                            flex: 1,
                            padding: '0',
                            fontSize: '16px',
                            border: 'none',
                            outline: 'none',
                            background: 'transparent',
                            fontWeight: '500'
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {stats.total > 0 && stats.completed === stats.total && (
          <div style={{
            marginTop: '20px',
            textAlign: 'center',
            padding: '32px 24px',
            background: '#1f2937',
            borderRadius: '20px'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎊</div>
            <p style={{
              fontSize: '18px',
              color: '#fff',
              margin: 0,
              fontWeight: '700'
            }}>
              今日のタスク完了！
            </p>
            <p style={{
              fontSize: '14px',
              color: '#d1d5db',
              margin: '6px 0 0 0'
            }}>
              カレンダーにマークがつきました！
            </p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
}