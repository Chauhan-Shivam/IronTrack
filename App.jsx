import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Trash2, 
  Dumbbell, 
  Calendar, 
  Play, 
  Square, 
  Save, 
  Clock, 
  CheckCircle, 
  RotateCcw, 
  List,
  Layers,
  ChevronRight,
  ChevronDown,
  X,
  Pause,
  StopCircle,
  MoreVertical,
  History,
  BarChart3,
  ArrowLeft,
  Pencil,
  Bike,
  CheckSquare
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  signInWithCustomToken,
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  addDoc,
  updateDoc,
  onSnapshot, 
  query 
} from 'firebase/firestore';

// --- Firebase Initialization ---
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

// --- Helper Functions ---

const formatDuration = (seconds) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m ${secs}s`;
};

const formatDate = (isoString) => {
  if (!isoString) return '';
  return new Date(isoString).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

// --- Helper Components ---

const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false, icon: Icon, size = 'md' }) => {
  const baseStyle = "flex items-center justify-center rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base"
  };

  const variants = {
    primary: "bg-orange-600 hover:bg-orange-700 text-white shadow-lg shadow-orange-900/20",
    secondary: "bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700",
    danger: "bg-red-900/20 hover:bg-red-900/40 text-red-400 border border-red-900/50",
    ghost: "hover:bg-zinc-800 text-zinc-400 hover:text-white",
    success: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-900/20",
    outline: "border border-zinc-700 text-zinc-300 hover:border-zinc-500"
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {Icon && <Icon size={size === 'sm' ? 14 : 18} className="mr-2" />}
      {children}
    </button>
  );
};

const Input = ({ label, value, onChange, type = "text", placeholder, className = "" }) => (
  <div className={`flex flex-col ${className}`}>
    {label && <label className="text-xs text-zinc-400 mb-1 uppercase tracking-wider font-semibold">{label}</label>}
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors w-full"
    />
  </div>
);

const Card = ({ children, className = "", title, action }) => (
  <div className={`bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden ${className}`}>
    {(title || action) && (
      <div className="px-4 py-3 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/80">
        {title && <h3 className="font-semibold text-zinc-100">{title}</h3>}
        {action}
      </div>
    )}
    <div className="p-4">{children}</div>
  </div>
);

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, type = 'danger' }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl max-w-md w-full overflow-hidden transform transition-all scale-100">
        <div className="p-6">
          <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
          <p className="text-zinc-400 leading-relaxed">{message}</p>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 bg-zinc-950/50 border-t border-zinc-800">
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant={type} onClick={onConfirm}>Confirm</Button>
        </div>
      </div>
    </div>
  );
};

// --- Global Timer Component ---
const SessionTimer = ({ isRunning, setIsRunning, elapsedTime, setElapsedTime }) => {
  useEffect(() => {
    let interval = null;
    if (isRunning) {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning, setElapsedTime]);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center bg-zinc-950 border-b border-zinc-800 py-4 sticky top-0 z-40 shadow-xl">
      <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Session Duration</div>
      <div className="font-mono text-4xl font-bold text-orange-500 mb-3 tabular-nums tracking-tight">
        {formatTime(elapsedTime)}
      </div>
      <div className="flex gap-3">
        {isRunning ? (
          <Button onClick={() => setIsRunning(false)} variant="secondary" icon={Pause} size="sm">
            Pause
          </Button>
        ) : (
          <Button onClick={() => setIsRunning(true)} variant="success" icon={Play} size="sm">
            Resume
          </Button>
        )}
      </div>
    </div>
  );
};

// --- Circuit Round Card Component ---
const CircuitRoundCard = ({ items, roundNumber, circuitName, logs, onUpdateLogs }) => {
  // Check if round is fully complete based on logs
  const isRoundComplete = items.every(item => {
    const sets = logs[item.uniqueId];
    return sets && sets[item.setIndex] && sets[item.setIndex].completed;
  });

  // Initialize Logs for all items in this round if missing
  useEffect(() => {
    items.forEach(item => {
      if (!logs[item.uniqueId]) {
        const isCardio = item.exercise.type === 'cardio';
        const targetSets = isCardio ? 1 : (parseInt(item.exercise.defaultSets) || 3);
        const defaultLog = isCardio 
          ? { time: item.exercise.defaultTime || '15', speed: item.exercise.defaultSpeed || '0', completed: false }
          : { weight: item.exercise.defaultWeight, reps: item.exercise.defaultReps, completed: false };
        
        onUpdateLogs(item.uniqueId, Array(targetSets).fill().map(() => ({ ...defaultLog })));
      }
    });
  }, []);

  const handleBatchComplete = () => {
    const newState = !isRoundComplete;
    items.forEach(item => {
      const currentSets = logs[item.uniqueId];
      if (!currentSets) return;
      
      const newSets = [...currentSets];
      // Safety check for index
      if(newSets[item.setIndex]) {
        newSets[item.setIndex] = { ...newSets[item.setIndex], completed: newState };
        onUpdateLogs(item.uniqueId, newSets);
      }
    });
  };

  const handleUpdate = (item, field, value) => {
    const currentSets = logs[item.uniqueId];
    if (!currentSets) return;
    
    const newSets = [...currentSets];
    newSets[item.setIndex] = { ...newSets[item.setIndex], [field]: value };
    onUpdateLogs(item.uniqueId, newSets);
  };

  return (
    <div className={`mb-6 rounded-xl border ${isRoundComplete ? 'border-green-900/50 bg-green-900/5' : 'border-purple-900/30 bg-zinc-900'} overflow-hidden shadow-lg transition-all`}>
      {/* Header */}
      <div className={`px-4 py-3 flex justify-between items-center border-b ${isRoundComplete ? 'border-green-900/30 bg-green-900/20' : 'border-zinc-800 bg-purple-900/10'}`}>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-purple-400 tracking-wider">Circuit</span>
            <span className="text-zinc-400 text-xs">•</span>
            <span className="text-xs font-semibold text-zinc-300">{circuitName}</span>
          </div>
          <h3 className="text-lg font-bold text-white mt-0.5">Round {roundNumber}</h3>
        </div>
        
        <Button 
          onClick={handleBatchComplete} 
          variant={isRoundComplete ? "success" : "secondary"}
          size="sm"
          className="shadow-none"
        >
          {isRoundComplete ? (
            <span className="flex items-center gap-1"><CheckCircle size={16} /> Done</span>
          ) : (
            <span className="flex items-center gap-1"><Square size={16} /> Finish Round</span>
          )}
        </Button>
      </div>

      {/* Exercises List */}
      <div className="divide-y divide-zinc-800/50">
        {items.map((item, idx) => {
          const isCardio = item.exercise.type === 'cardio';
          const currentSet = logs[item.uniqueId] ? logs[item.uniqueId][item.setIndex] : {};
          
          return (
            <div key={idx} className={`p-4 flex flex-col gap-3 ${currentSet.completed ? 'opacity-50' : 'opacity-100'} transition-opacity`}>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500 font-mono text-sm w-6">{idx + 1}.</span>
                  <span className="font-medium text-zinc-200">{item.exercise.name}</span>
                  {isCardio && <Bike size={14} className="text-blue-400" />}
                </div>
                <div className="text-xs text-zinc-500">
                   {isCardio 
                     ? `Target: ${item.exercise.defaultTime}m`
                     : `Target: ${item.exercise.defaultWeight}kg`
                   }
                </div>
              </div>

              <div className="flex items-center gap-3 pl-8">
                <div className="flex-1">
                  <label className="text-[9px] uppercase text-zinc-500 font-bold mb-0.5 block">{isCardio ? 'Time' : 'Weight'}</label>
                  <input 
                    type="number" 
                    value={isCardio ? (currentSet.time || '') : (currentSet.weight || '')}
                    onChange={(e) => handleUpdate(item, isCardio ? 'time' : 'weight', e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1.5 text-center font-mono focus:border-purple-500 focus:outline-none text-sm text-white"
                    placeholder={isCardio ? item.exercise.defaultTime : item.exercise.defaultWeight}
                  />
                </div>
                <div className="flex-1">
                  <label className="text-[9px] uppercase text-zinc-500 font-bold mb-0.5 block">{isCardio ? 'Speed' : 'Reps'}</label>
                  <input 
                    type="number" 
                    value={isCardio ? (currentSet.speed || '') : (currentSet.reps || '')}
                    onChange={(e) => handleUpdate(item, isCardio ? 'speed' : 'reps', e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1.5 text-center font-mono focus:border-purple-500 focus:outline-none text-sm text-white"
                    placeholder={isCardio ? item.exercise.defaultSpeed : item.exercise.defaultReps}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- Active Session Exercise Card (Standard) ---
const ActiveExerciseCard = ({ item, logs, onUpdateLogs }) => {
  const isCardio = item.type === 'cardio';

  const initLogs = () => {
    if (logs[item.uniqueId]) return logs[item.uniqueId];
    
    const targetSets = isCardio ? 1 : (parseInt(item.defaultSets) || 3);
    const defaultLog = isCardio 
      ? { time: item.defaultTime || '15', speed: item.defaultSpeed || '0', completed: false }
      : { weight: item.defaultWeight, reps: item.defaultReps, completed: false };

    return Array(targetSets).fill().map(() => ({ ...defaultLog }));
  };

  const currentLogs = logs[item.uniqueId] || initLogs();

  useEffect(() => {
    if (!logs[item.uniqueId]) {
      onUpdateLogs(item.uniqueId, currentLogs);
    }
  }, []);

  const handleAddSet = () => {
    const lastSet = currentLogs[currentLogs.length - 1];
    let newSet;
    if (isCardio) {
      return; 
    } else {
      newSet = { 
        weight: lastSet ? lastSet.weight : item.defaultWeight, 
        reps: lastSet ? lastSet.reps : item.defaultReps, 
        completed: false 
      };
    }
    onUpdateLogs(item.uniqueId, [...currentLogs, newSet]);
  };

  const handleUpdateSet = (index, field, value) => {
    const newLogs = [...currentLogs];
    newLogs[index] = { ...newLogs[index], [field]: value };
    onUpdateLogs(item.uniqueId, newLogs);
  };

  const handleRemoveSet = (index) => {
    if (currentLogs.length <= 1) return;
    const newLogs = currentLogs.filter((_, i) => i !== index);
    onUpdateLogs(item.uniqueId, newLogs);
  };

  const toggleComplete = (index) => {
    const newLogs = [...currentLogs];
    newLogs[index] = { ...newLogs[index], completed: !newLogs[index].completed };
    onUpdateLogs(item.uniqueId, newLogs);
  };

  return (
    <div className={`bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-lg mb-4`}>
      <div className="p-4">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white">{item.name}</h3>
              {isCardio && <span className="text-[10px] bg-blue-900/30 text-blue-400 px-1.5 py-0.5 rounded border border-blue-900/50 uppercase tracking-wider">Cardio</span>}
            </div>
            <div className="text-xs text-zinc-500 mt-1">
              {isCardio 
                ? `Target: ${item.defaultTime} mins @ speed ${item.defaultSpeed}`
                : `Target: ${item.defaultSets || 3} sets × ${item.defaultReps} reps @ ${item.defaultWeight}kg`
              }
            </div>
          </div>
        </div>

        <div className="grid grid-cols-10 gap-2 mb-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-center px-1">
          <div className="col-span-1 text-left">{isCardio ? "" : "Set"}</div>
          <div className="col-span-3">{isCardio ? "Time (min)" : "kg"}</div>
          <div className="col-span-3">{isCardio ? "Speed" : "Reps"}</div>
          <div className="col-span-2">Done</div>
          <div className="col-span-1"></div>
        </div>

        <div className="space-y-2">
          {currentLogs.map((set, idx) => (
            <div key={idx} className={`grid grid-cols-10 gap-2 items-center p-2 rounded-lg transition-colors ${set.completed ? 'bg-green-900/10 border border-green-900/20' : 'bg-zinc-950 border border-zinc-800'}`}>
              <div className="col-span-1 text-zinc-400 font-mono pl-1">{isCardio ? "" : idx + 1}</div>
              <div className="col-span-3">
                <input 
                  type="number" 
                  value={isCardio ? set.time : set.weight}
                  onChange={(e) => handleUpdateSet(idx, isCardio ? 'time' : 'weight', e.target.value)}
                  className={`w-full bg-zinc-900 border border-zinc-700 rounded px-1 py-1 text-center font-mono focus:border-orange-500 focus:outline-none text-sm ${set.completed ? 'text-green-200' : 'text-white'}`}
                />
              </div>
              <div className="col-span-3">
                <input 
                  type="number" 
                  value={isCardio ? set.speed : set.reps}
                  onChange={(e) => handleUpdateSet(idx, isCardio ? 'speed' : 'reps', e.target.value)}
                  className={`w-full bg-zinc-900 border border-zinc-700 rounded px-1 py-1 text-center font-mono focus:border-orange-500 focus:outline-none text-sm ${set.completed ? 'text-green-200' : 'text-white'}`}
                />
              </div>
              <div className="col-span-2 flex justify-center">
                <button 
                  onClick={() => toggleComplete(idx)}
                  className={`p-1 rounded-full transition-all ${set.completed ? 'bg-green-500 text-zinc-900' : 'bg-zinc-800 text-zinc-600 hover:bg-zinc-700'}`}
                >
                  <CheckCircle size={20} />
                </button>
              </div>
              <div className="col-span-1 flex justify-center">
                {!isCardio && (
                  <button onClick={() => handleRemoveSet(idx)} className="text-zinc-600 hover:text-red-400">
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {!isCardio && (
          <div className="mt-3">
            <button 
              onClick={handleAddSet}
              className="flex items-center text-xs font-medium text-orange-500 hover:text-orange-400 transition-colors px-2 py-1 rounded hover:bg-orange-500/10"
            >
              <Plus size={14} className="mr-1" /> Add Set
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main Application Component ---

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('workout'); 
  
  // Data State
  const [exercises, setExercises] = useState([]);
  const [circuits, setCircuits] = useState([]);
  const [schedule, setSchedule] = useState({});
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active Session State
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [sessionLogs, setSessionLogs] = useState({}); 

  // Modal State
  const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'primary', onConfirm: null });

  // UI State
  const [exerciseType, setExerciseType] = useState('strength'); 
  const [newExercise, setNewExercise] = useState({ 
    name: '', 
    defaultSets: '3', 
    defaultReps: '10', 
    defaultWeight: '0',
    defaultTime: '15',
    defaultSpeed: '0'
  });
  const [editingExerciseId, setEditingExerciseId] = useState(null);
  
  const [newCircuit, setNewCircuit] = useState({ name: '', selectedExercises: [] });
  const [selectedDay, setSelectedDay] = useState(() => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[new Date().getDay()];
  });
  const [analyticsDay, setAnalyticsDay] = useState('Monday');

  // Authentication
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Auth error:", error);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // Data Fetching
  useEffect(() => {
    if (!user) return;

    const exercisesRef = collection(db, 'artifacts', appId, 'users', user.uid, 'exercises');
    const circuitsRef = collection(db, 'artifacts', appId, 'users', user.uid, 'circuits');
    const scheduleRef = collection(db, 'artifacts', appId, 'users', user.uid, 'schedule');
    const historyRef = collection(db, 'artifacts', appId, 'users', user.uid, 'history');

    const unsubExercises = onSnapshot(exercisesRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setExercises(data.sort((a, b) => a.name.localeCompare(b.name)));
    }, (error) => console.error("Exercises fetch error:", error));

    const unsubCircuits = onSnapshot(circuitsRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCircuits(data);
    }, (error) => console.error("Circuits fetch error:", error));

    const unsubSchedule = onSnapshot(scheduleRef, (snapshot) => {
      const data = {};
      snapshot.docs.forEach(doc => {
        data[doc.id] = doc.data().items || [];
      });
      setSchedule(data);
    }, (error) => console.error("Schedule fetch error:", error));

    const unsubHistory = onSnapshot(historyRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      data.sort((a, b) => new Date(b.date) - new Date(a.date));
      setHistory(data);
      setLoading(false);
    }, (error) => console.error("History fetch error:", error));

    return () => {
      unsubExercises();
      unsubCircuits();
      unsubSchedule();
      unsubHistory();
    };
  }, [user]);

  // --- Modal Helpers ---
  const closeModal = () => setModal({ ...modal, isOpen: false });
  const openConfirmModal = (title, message, onConfirm, type = 'danger') => {
    setModal({ isOpen: true, title, message, onConfirm, type });
  };

  // --- Flatten Workout Items (Interleaving Circuits) ---
  const getWorkoutItems = (day) => {
    const items = schedule[day] || [];
    return items.flatMap(item => {
      // 1. Standard Individual Exercises
      if (item.type === 'exercise') {
        const ex = exercises.find(e => e.id === item.id);
        return ex ? [{ ...ex, source: 'individual', uniqueId: item.uniqueId }] : [];
      } 
      // 2. Circuits (Interleaved Sets)
      else {
        const circ = circuits.find(c => c.id === item.id);
        if (!circ) return [];
        
        const circExercises = circ.exercises.map(exId => exercises.find(e => e.id === exId)).filter(Boolean);
        if (circExercises.length === 0) return [];

        let maxRounds = 0;
        circExercises.forEach(ex => {
           const sets = ex.type === 'cardio' ? 1 : (parseInt(ex.defaultSets) || 3);
           if (sets > maxRounds) maxRounds = sets;
        });

        const interleavedItems = [];
        for (let r = 0; r < maxRounds; r++) {
          circExercises.forEach(ex => {
            const exSets = ex.type === 'cardio' ? 1 : (parseInt(ex.defaultSets) || 3);
            if (r < exSets) {
              interleavedItems.push({
                isCircuitNode: true,
                uniqueId: item.uniqueId + ex.id, 
                exercise: ex,
                setIndex: r,
                circuitName: circ.name,
                roundNumber: r + 1,
                totalRounds: maxRounds,
                // Add a key to group by
                circuitGroupId: `${item.uniqueId}-round-${r+1}`
              });
            }
          });
        }
        return interleavedItems;
      }
    });
  };

  // --- Handlers ---

  const handleSaveExercise = async () => {
    if (!newExercise.name.trim() || !user) return;
    
    try {
      const isStrength = exerciseType === 'strength';
      const exerciseData = {
        name: newExercise.name,
        type: exerciseType,
        defaultSets: isStrength ? (newExercise.defaultSets || '3') : '1', 
        ...(isStrength ? {
          defaultReps: newExercise.defaultReps,
          defaultWeight: newExercise.defaultWeight,
        } : {
          defaultTime: newExercise.defaultTime,
          defaultSpeed: newExercise.defaultSpeed,
        }),
      };

      if (editingExerciseId) {
        const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'exercises', editingExerciseId);
        await updateDoc(docRef, exerciseData);
        setEditingExerciseId(null);
      } else {
        const docRef = doc(collection(db, 'artifacts', appId, 'users', user.uid, 'exercises'));
        await setDoc(docRef, { ...exerciseData, createdAt: Date.now() });
      }
      setNewExercise({ name: '', defaultSets: '3', defaultReps: '10', defaultWeight: '0', defaultTime: '15', defaultSpeed: '0' });
      setExerciseType('strength');
    } catch (e) {
      console.error("Error saving exercise:", e);
    }
  };

  const handleEditExercise = (ex) => {
    setExerciseType(ex.type || 'strength');
    setNewExercise({
      name: ex.name,
      defaultSets: ex.defaultSets || '3',
      defaultReps: ex.defaultReps || '10',
      defaultWeight: ex.defaultWeight || '0',
      defaultTime: ex.defaultTime || '15',
      defaultSpeed: ex.defaultSpeed || '0'
    });
    setEditingExerciseId(ex.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setNewExercise({ name: '', defaultSets: '3', defaultReps: '10', defaultWeight: '0', defaultTime: '15', defaultSpeed: '0' });
    setExerciseType('strength');
    setEditingExerciseId(null);
  };

  const handleDeleteExercise = (e, id) => {
    e.stopPropagation();
    openConfirmModal(
      "Delete Exercise?",
      "This cannot be undone.",
      async () => {
        if (!user) return;
        try {
          await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'exercises', id));
          if (editingExerciseId === id) handleCancelEdit();
          closeModal();
        } catch (err) { console.error(err); }
      }
    );
  };

  const handleAddCircuit = async () => {
    if (!newCircuit.name.trim() || newCircuit.selectedExercises.length === 0 || !user) return;
    try {
      const docRef = doc(collection(db, 'artifacts', appId, 'users', user.uid, 'circuits'));
      await setDoc(docRef, {
        name: newCircuit.name,
        exercises: newCircuit.selectedExercises,
        createdAt: Date.now()
      });
      setNewCircuit({ name: '', selectedExercises: [] });
    } catch (e) { console.error(e); }
  };

  const handleDeleteCircuit = (id) => {
    openConfirmModal(
      "Delete Circuit?",
      "Permanent delete.",
      async () => {
        if (!user) return;
        await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'circuits', id));
        closeModal();
      }
    );
  };

  const toggleExerciseInCircuit = (exerciseId) => {
    setNewCircuit(prev => {
      const exists = prev.selectedExercises.includes(exerciseId);
      if (exists) {
        return { ...prev, selectedExercises: prev.selectedExercises.filter(id => id !== exerciseId) };
      } else {
        return { ...prev, selectedExercises: [...prev.selectedExercises, exerciseId] };
      }
    });
  };

  const handleAddToSchedule = async (day, itemType, itemId) => {
    if (!user) return;
    const currentItems = schedule[day] || [];
    const newItem = { type: itemType, id: itemId, uniqueId: crypto.randomUUID() };
    await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'schedule', day), { items: [...currentItems, newItem] });
  };

  const handleRemoveFromSchedule = async (day, uniqueId) => {
    if (!user) return;
    const currentItems = schedule[day] || [];
    await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'schedule', day), { items: currentItems.filter(item => item.uniqueId !== uniqueId) });
  };

  const startSession = () => {
    setSessionActive(true);
    setTimerRunning(true);
    setSessionTime(0);
    setSessionLogs({});
  };

  const updateSessionLogs = (uniqueId, newSets) => {
    setSessionLogs(prev => ({ ...prev, [uniqueId]: newSets }));
  };

  const confirmFinishSession = () => {
    setTimerRunning(false);
    openConfirmModal(
      "Finish & Save Workout?",
      "Great job!",
      async () => {
        if (!user) return;
        try {
          const currentItems = getWorkoutItems(selectedDay);
          const uniqueExercises = new Set();
          const richLogs = [];

          currentItems.forEach(item => {
             const key = item.uniqueId;
             if (uniqueExercises.has(key)) return;
             
             if (sessionLogs[key]) {
                richLogs.push({
                  exerciseName: item.isCircuitNode ? item.exercise.name : item.name,
                  type: (item.isCircuitNode ? item.exercise.type : item.type) || 'strength',
                  sets: sessionLogs[key].filter(s => s.completed || s.weight > 0 || s.time > 0)
                });
                uniqueExercises.add(key);
             }
          });

          const historyRef = collection(db, 'artifacts', appId, 'users', user.uid, 'history');
          await addDoc(historyRef, {
            date: new Date().toISOString(),
            day: selectedDay,
            durationSeconds: sessionTime,
            detailedLogs: richLogs
          });
          
          setSessionActive(false);
          setSessionTime(0);
          setSessionLogs({});
          setActiveTab('workout');
          closeModal();
        } catch (e) { console.error(e); setTimerRunning(true); closeModal(); }
      },
      'success'
    );
  };
  
  useEffect(() => {
    if (!sessionActive || !timerRunning) return;
    const currentItems = getWorkoutItems(selectedDay);
    if (currentItems.length === 0) return;

    const logKeys = currentItems.map(item => item.uniqueId);
    
    const allItemsLogged = logKeys.every(key => sessionLogs[key]);
    if (!allItemsLogged) return; 

    const allSetsCompleted = Object.values(sessionLogs).every(sets => sets.every(set => set.completed));

    if (allSetsCompleted) {
      setTimerRunning(false);
      confirmFinishSession(); 
    }
  }, [sessionLogs, sessionActive, timerRunning]); 

  // --- Views ---

  const renderExercisesView = () => (
    <div className="space-y-6">
      <Card title={editingExerciseId ? "Edit Exercise" : "Create New Exercise"}>
        <div className="mb-4 bg-zinc-950 p-1 rounded-lg inline-flex">
          <button onClick={() => setExerciseType('strength')} className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${exerciseType === 'strength' ? 'bg-orange-600 text-white' : 'text-zinc-400 hover:text-white'}`}>
            <Dumbbell size={16} /> Strength
          </button>
          <button onClick={() => setExerciseType('cardio')} className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${exerciseType === 'cardio' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white'}`}>
            <Bike size={16} /> Cardio
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="md:col-span-1">
            <Input label="Exercise Name" placeholder="e.g. Bench Press" value={newExercise.name} onChange={v => setNewExercise({...newExercise, name: v})} />
          </div>
          {exerciseType === 'strength' && (
            <Input label="Default Sets" type="number" value={newExercise.defaultSets} onChange={v => setNewExercise({...newExercise, defaultSets: v})} />
          )}
          {exerciseType === 'strength' ? (
            <>
              <Input label="Default Reps" type="number" value={newExercise.defaultReps} onChange={v => setNewExercise({...newExercise, defaultReps: v})} />
              <Input label="Default Weight (kg)" type="number" value={newExercise.defaultWeight} onChange={v => setNewExercise({...newExercise, defaultWeight: v})} />
            </>
          ) : (
             <>
              <Input label="Default Time (min)" type="number" value={newExercise.defaultTime} onChange={v => setNewExercise({...newExercise, defaultTime: v})} />
              <Input label="Default Speed" type="number" value={newExercise.defaultSpeed} onChange={v => setNewExercise({...newExercise, defaultSpeed: v})} />
            </>
          )}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          {editingExerciseId && <Button onClick={handleCancelEdit} variant="secondary">Cancel</Button>}
          <Button onClick={handleSaveExercise} icon={editingExerciseId ? Save : Plus} variant={editingExerciseId ? "success" : "primary"}>
            {editingExerciseId ? "Update Exercise" : "Add Exercise"}
          </Button>
        </div>
      </Card>

      <div className="grid gap-3">
        {exercises.length === 0 ? (
          <div className="text-center py-10 text-zinc-500">No exercises created yet.</div>
        ) : (
          exercises.map(ex => {
            const isCardio = ex.type === 'cardio';
            return (
            <div key={ex.id} className={`flex items-center justify-between p-4 bg-zinc-900 border ${editingExerciseId === ex.id ? 'border-orange-500 bg-orange-900/10' : 'border-zinc-800'} rounded-lg hover:border-zinc-700 transition-colors`}>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className={`font-semibold ${editingExerciseId === ex.id ? 'text-orange-400' : 'text-zinc-100'}`}>{ex.name}</h4>
                  {isCardio && <Bike size={14} className="text-blue-400" />}
                </div>
                <div className="text-sm text-zinc-500 flex gap-4 mt-1">
                  {isCardio ? (
                    <><span>{ex.defaultTime || 15} min</span><span>Speed: {ex.defaultSpeed || 0}</span></>
                  ) : (
                    <><span>{ex.defaultSets || 3} Sets</span><span>{ex.defaultReps} Reps</span><span>{ex.defaultWeight} kg</span></>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" className="hover:text-orange-400 text-zinc-500" onClick={() => handleEditExercise(ex)}><Pencil size={18} /></Button>
                <Button variant="ghost" onClick={(e) => handleDeleteExercise(e, ex.id)}><Trash2 size={18} className="text-zinc-500 hover:text-red-400" /></Button>
              </div>
            </div>
            );
          })
        )}
      </div>
    </div>
  );

  const renderCircuitsView = () => (
    <div className="space-y-6">
      <Card title="Build a Circuit">
        <div className="mb-4">
          <Input label="Circuit Name" placeholder="e.g. Full Body Blaster" value={newCircuit.name} onChange={v => setNewCircuit({...newCircuit, name: v})} />
        </div>
        <div className="mb-4">
          <label className="text-xs text-zinc-400 uppercase tracking-wider font-semibold mb-2 block">Select Exercises</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-60 overflow-y-auto p-2 bg-zinc-950 rounded-lg border border-zinc-800">
            {exercises.map(ex => (
              <button key={ex.id} onClick={() => toggleExerciseInCircuit(ex.id)} className={`p-3 rounded-md text-left text-sm transition-colors border ${newCircuit.selectedExercises.includes(ex.id) ? 'bg-orange-900/20 border-orange-500/50 text-orange-200' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800'}`}>
                <div className="flex justify-between items-center">
                  <span>{ex.name}</span>
                  {newCircuit.selectedExercises.includes(ex.id) && <CheckCircle size={14} />}
                </div>
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-between items-center text-sm text-zinc-500">
          <span>{newCircuit.selectedExercises.length} exercises selected</span>
          <Button onClick={handleAddCircuit} icon={Layers}>Save Circuit</Button>
        </div>
      </Card>
      <div className="grid gap-4">
        {circuits.map(circuit => (
          <Card key={circuit.id} className="relative group">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-lg text-white">{circuit.name}</h3>
              <button onClick={() => handleDeleteCircuit(circuit.id)} className="text-zinc-600 hover:text-red-400 transition-colors"><Trash2 size={18} /></button>
            </div>
            <div className="space-y-1">
              {circuit.exercises.map((exId, idx) => {
                const ex = exercises.find(e => e.id === exId);
                return ex ? <div key={idx} className="flex items-center text-zinc-400 text-sm"><div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-xs mr-3 text-zinc-500">{idx + 1}</div>{ex.name}</div> : null;
              })}
            </div>
          </Card>
        ))}
        {circuits.length === 0 && <div className="text-center py-8 text-zinc-500">No circuits created yet.</div>}
      </div>
    </div>
  );

  const renderScheduleView = () => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return (
      <div className="space-y-8">
        <div className="flex overflow-x-auto pb-4 gap-2 md:hidden">
          {days.map(day => (
            <button key={day} onClick={() => setSelectedDay(day)} className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${selectedDay === day ? 'bg-orange-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
              {day}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
          {days.map(day => {
            const isSelected = selectedDay === day;
            const items = schedule[day] || [];
            return (
              <div key={day} className={`flex flex-col h-full ${!isSelected ? 'hidden lg:flex' : ''}`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`font-bold text-xl ${isSelected ? 'text-orange-500' : 'text-zinc-400'}`}>{day}</h3>
                  <span className="text-xs font-mono text-zinc-600">{items.length} items</span>
                </div>
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl flex-1 flex flex-col min-h-[300px]">
                  <div className="p-2 space-y-2 flex-1">
                    {items.map(item => {
                      const details = item.type === 'exercise' ? exercises.find(e => e.id === item.id) : circuits.find(c => c.id === item.id);
                      if (!details) return null;
                      return (
                        <div key={item.uniqueId} className="group flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800/50 rounded-lg hover:border-zinc-700">
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div className={`p-1.5 rounded-md ${item.type === 'circuit' ? 'bg-purple-900/20 text-purple-400' : 'bg-blue-900/20 text-blue-400'}`}>
                              {item.type === 'circuit' ? <Layers size={14} /> : <Dumbbell size={14} />}
                            </div>
                            <span className="text-sm truncate text-zinc-300">{details.name}</span>
                          </div>
                          <button onClick={() => handleRemoveFromSchedule(day, item.uniqueId)} className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 text-zinc-600 transition-all"><X size={14} /></button>
                        </div>
                      );
                    })}
                  </div>
                  <div className="p-3 border-t border-zinc-800 bg-zinc-900/80">
                    <div className="relative group">
                      <button className="w-full py-2 flex items-center justify-center text-sm font-medium text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"><Plus size={16} className="mr-2" /> Add Item</button>
                      <div className="absolute bottom-full left-0 w-full mb-2 bg-zinc-900 border border-zinc-700 rounded-xl shadow-xl overflow-hidden hidden group-hover:block z-20 max-h-64 overflow-y-auto">
                        <div className="p-2">
                          <div className="text-xs font-semibold text-zinc-500 uppercase px-2 py-1">Circuits</div>
                          {circuits.map(c => <button key={c.id} onClick={() => handleAddToSchedule(day, 'circuit', c.id)} className="w-full text-left px-3 py-2 text-sm hover:bg-zinc-800 text-zinc-300 rounded-lg truncate">{c.name}</button>)}
                          <div className="my-1 border-t border-zinc-800"></div>
                          <div className="text-xs font-semibold text-zinc-500 uppercase px-2 py-1">Exercises</div>
                          {exercises.map(e => <button key={e.id} onClick={() => handleAddToSchedule(day, 'exercise', e.id)} className="w-full text-left px-3 py-2 text-sm hover:bg-zinc-800 text-zinc-300 rounded-lg truncate">{e.name}</button>)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderHistoryView = () => {
    const tenDaysAgo = new Date();
    tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);
    const relevantHistory = history.filter(h => new Date(h.date) >= tenDaysAgo);

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold text-white mb-6">Workout History (Last 10 Days)</h2>
        {relevantHistory.length === 0 ? (
           <div className="text-center py-12 text-zinc-500 bg-zinc-900/30 rounded-xl border border-zinc-800 border-dashed">No workout history in the last 10 days.</div>
        ) : (
          <div className="space-y-6">
            {relevantHistory.map(session => {
              return (
                <Card key={session.id} className="relative overflow-hidden">
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-zinc-800 pb-4 mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        {session.day} Session
                        <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded font-normal">{formatDuration(session.durationSeconds)}</span>
                      </h3>
                      <div className="text-zinc-500 text-sm mt-1">{formatDate(session.date)}</div>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    {session.detailedLogs && session.detailedLogs.length > 0 ? (
                       <table className="w-full text-sm text-left">
                         <tbody className="divide-y divide-zinc-800">
                           {session.detailedLogs.map((log, logIdx) => (
                             <React.Fragment key={logIdx}>
                               <tr className="bg-zinc-950/80">
                                  <td colSpan={4} className="px-4 py-2 font-semibold text-zinc-300 border-l-4 border-orange-600">
                                    <div className="flex items-center gap-2">
                                      {log.exerciseName}
                                      {log.type === 'cardio' && <span className="text-[10px] bg-blue-900/30 text-blue-400 px-1 py-0.5 rounded">Cardio</span>}
                                    </div>
                                  </td>
                               </tr>
                               <tr className="text-xs text-zinc-500 uppercase bg-zinc-900/20">
                                  <th className="px-4 py-1 text-center font-normal">{log.type === 'cardio' ? '' : 'Set'}</th>
                                  <th className="px-4 py-1 text-center font-normal">{log.type === 'cardio' ? 'Time (min)' : 'Weight (kg)'}</th>
                                  <th className="px-4 py-1 text-center font-normal">{log.type === 'cardio' ? 'Speed' : 'Reps'}</th>
                                  <th></th>
                               </tr>
                               {log.sets.map((set, setIdx) => (
                                 <tr key={`${logIdx}-${setIdx}`} className="bg-zinc-900/30 hover:bg-zinc-900/60">
                                   <td className="px-4 py-2 text-center text-zinc-500 font-mono text-xs">{log.type === 'cardio' ? '' : setIdx + 1}</td>
                                   <td className="px-4 py-2 text-center text-orange-400 font-mono">{log.type === 'cardio' ? set.time : set.weight}</td>
                                   <td className="px-4 py-2 text-center text-zinc-300 font-mono">{log.type === 'cardio' ? set.speed : set.reps}</td>
                                   <td></td>
                                 </tr>
                               ))}
                             </React.Fragment>
                           ))}
                         </tbody>
                       </table>
                    ) : <div className="text-zinc-500 text-sm italic p-4 text-center">Detailed logs not available.</div>}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderAnalyticsView = () => {
    const twoMonthsAgo = new Date();
    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
    const dayData = history.filter(h => h.day === analyticsDay && new Date(h.date) >= twoMonthsAgo).sort((a, b) => new Date(a.date) - new Date(b.date));
    const maxDuration = Math.max(...dayData.map(d => d.durationSeconds), 60);

    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Progression Analytics</h2>
          <select value={analyticsDay} onChange={(e) => setAnalyticsDay(e.target.value)} className="bg-zinc-900 border border-zinc-700 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 p-2.5">
             {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => <option key={day} value={day}>{day}</option>)}
          </select>
        </div>
        <Card title={`Time Duration: ${analyticsDay}s (Last 2 Months)`}>
          {dayData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-zinc-500">No data for {analyticsDay}s in the last 2 months.</div>
          ) : (
            <div className="mt-4">
              <div className="flex items-end justify-between gap-2 h-[200px] w-full pb-6 px-2 border-b border-zinc-700">
                {dayData.map((d, i) => {
                  const height = (d.durationSeconds / maxDuration) * 100;
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2 group relative">
                      <div style={{ height: `${height}%` }} className="w-full max-w-[40px] bg-orange-600/80 hover:bg-orange-500 rounded-t-md transition-all min-h-[4px] relative">
                         <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-10 pointer-events-none">{formatDuration(d.durationSeconds)}</div>
                      </div>
                      <div className="text-[10px] text-zinc-500 absolute -bottom-6 whitespace-nowrap transform -rotate-45 origin-top-left md:rotate-0 md:origin-center">{new Date(d.date).getDate()}/{new Date(d.date).getMonth()+1}</div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-8 text-center text-xs text-zinc-500">Workout Dates</div>
            </div>
          )}
        </Card>
      </div>
    );
  };

  const renderWorkoutView = () => {
    const today = selectedDay;
    const workoutItems = getWorkoutItems(today);

    // Grouping logic for Active Session view only
    const groupedItems = [];
    if (sessionActive) {
      let currentRound = null;
      workoutItems.forEach(item => {
        if (item.isCircuitNode) {
          const groupId = item.circuitGroupId; // Use group id created in getWorkoutItems
          
          if (currentRound && currentRound.groupId === groupId) {
            currentRound.items.push(item);
          } else {
            if (currentRound) groupedItems.push(currentRound);
            currentRound = {
              type: 'circuit_round',
              groupId: groupId,
              circuitName: item.circuitName,
              roundNumber: item.roundNumber,
              items: [item]
            };
          }
        } else {
          if (currentRound) {
            groupedItems.push(currentRound);
            currentRound = null;
          }
          groupedItems.push(item);
        }
      });
      if (currentRound) groupedItems.push(currentRound);
    }

    if (sessionActive) {
      return (
        <div className="max-w-2xl mx-auto pb-20">
          <SessionTimer isRunning={timerRunning} setIsRunning={setTimerRunning} elapsedTime={sessionTime} setElapsedTime={setSessionTime} />
          <div className="mt-8 space-y-6">
             {groupedItems.map((groupOrItem, idx) => (
                groupOrItem.type === 'circuit_round' ? (
                  <CircuitRoundCard
                    key={groupOrItem.groupId}
                    items={groupOrItem.items}
                    roundNumber={groupOrItem.roundNumber}
                    circuitName={groupOrItem.circuitName}
                    logs={sessionLogs}
                    onUpdateLogs={updateSessionLogs}
                  />
                ) : (
                  <ActiveExerciseCard 
                    key={groupOrItem.uniqueId || idx} 
                    item={groupOrItem} 
                    logs={sessionLogs}
                    onUpdateLogs={updateSessionLogs}
                  />
                )
             ))}
          </div>
          <div className="fixed bottom-0 left-0 w-full p-4 bg-zinc-950/90 border-t border-zinc-800 backdrop-blur-md flex justify-center z-50">
            <Button onClick={confirmFinishSession} variant="primary" className="w-full max-w-md shadow-orange-500/20" size="lg" icon={StopCircle}>Finish Workout & Save</Button>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-orange-900/20 to-zinc-900 p-6 rounded-2xl border border-orange-900/30">
          <div>
            <h2 className="text-3xl font-bold text-white mb-1">{today}'s Session</h2>
            <p className="text-orange-400 font-medium">{workoutItems.length} Exercises Scheduled</p>
          </div>
          <select value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)} className="bg-zinc-900 border border-zinc-700 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block p-2.5">
             {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => <option key={day} value={day}>{day}</option>)}
          </select>
        </div>
        {workoutItems.length === 0 ? (
          <div className="text-center py-20 bg-zinc-900/30 rounded-2xl border border-zinc-800 border-dashed">
            <Dumbbell size={48} className="mx-auto text-zinc-700 mb-4" />
            <p className="text-zinc-500 text-lg">No workout planned for {today}.</p>
            <button onClick={() => setActiveTab('schedule')} className="mt-4 text-orange-500 hover:text-orange-400 font-medium hover:underline">Go to Schedule</button>
          </div>
        ) : (
          <div className="space-y-4">
            {workoutItems.map((item, idx) => {
              const isCardio = item.type === 'cardio';
              if (item.isCircuitNode) {
                 return (
                   <div key={idx} className="flex items-center justify-between p-3 bg-zinc-900/50 border border-purple-900/30 rounded-lg border-l-4 border-l-purple-500 ml-4">
                      <div className="flex items-center gap-3">
                         <div className="text-xs font-bold text-purple-400 uppercase w-16">Round {item.roundNumber}</div>
                         <div className="font-semibold text-zinc-200">{item.exercise.name}</div>
                      </div>
                      <div className="text-xs font-mono text-zinc-500">{isCardio ? `${item.exercise.defaultTime}m` : `${item.exercise.defaultWeight}kg`}</div>
                   </div>
                 );
              }
              return (
              <div key={idx} className="flex items-center justify-between p-4 bg-zinc-900/50 border border-zinc-800 rounded-lg">
                 <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${item.source === 'circuit' ? 'bg-purple-900/20 text-purple-400' : 'bg-blue-900/20 text-blue-400'}`}>
                       {item.source === 'circuit' ? <Layers size={18} /> : (isCardio ? <Bike size={18} /> : <Dumbbell size={18} />)}
                    </div>
                    <div>
                        <div className="font-semibold text-zinc-200">{item.name}</div>
                        <div className="text-xs text-zinc-500">{item.source === 'circuit' ? `Circuit: ${item.circuitName}` : 'Individual Exercise'}</div>
                    </div>
                 </div>
                 <div className="text-sm font-mono text-zinc-400">
                    {isCardio ? `${item.defaultTime}m @ ${item.defaultSpeed}` : `${item.defaultSets || 3}x ${item.defaultReps}x ${item.defaultWeight}kg`}
                 </div>
              </div>
            )})}
            <div className="flex justify-center pt-8">
                <Button className="w-full md:w-auto text-lg py-4 px-12" icon={Play} variant="primary" onClick={startSession}>Start Session</Button>
            </div>
          </div>
        )}
      </div>
    );
  };

  if (loading) return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-orange-500">
      <div className="animate-spin mr-3" style={{ animationDirection: 'reverse' }}><RotateCcw size={24} /></div>
      <span className="font-mono text-lg">Loading IronTrack...</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-orange-500/30">
      <ConfirmModal isOpen={modal.isOpen} title={modal.title} message={modal.message} onConfirm={modal.onConfirm} onCancel={closeModal} type={modal.type} />
      <header className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-orange-500 to-red-600 p-2 rounded-lg"><Dumbbell className="text-white" size={24} /></div>
            <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-orange-100">IronTrack</span>
          </div>
          {!sessionActive && (
            <nav className="hidden md:flex items-center gap-1 bg-zinc-900/50 p-1 rounded-lg border border-zinc-800">
              {[{ id: 'workout', label: 'Workout', icon: Play }, { id: 'schedule', label: 'Schedule', icon: Calendar }, { id: 'exercises', label: 'Exercises', icon: Dumbbell }, { id: 'circuits', label: 'Circuits', icon: Layers }, { id: 'history', label: 'History', icon: History }, { id: 'analytics', label: 'Analytics', icon: BarChart3 }].map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === tab.id ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'}`}>
                  <tab.icon size={16} />{tab.label}
                </button>
              ))}
            </nav>
          )}
          {!sessionActive && (
            <div className="md:hidden">
              <select value={activeTab} onChange={(e) => setActiveTab(e.target.value)} className="bg-zinc-900 border border-zinc-800 text-white text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block w-full p-2.5">
                <option value="workout">Workout</option><option value="schedule">Schedule</option><option value="exercises">Exercises</option><option value="circuits">Circuits</option><option value="history">History</option><option value="analytics">Analytics</option>
              </select>
            </div>
          )}
          {sessionActive && (
             <div className="flex items-center gap-2 px-3 py-1 bg-red-900/20 border border-red-900/50 rounded-full text-red-400 text-xs font-bold uppercase tracking-wider animate-pulse"><div className="w-2 h-2 rounded-full bg-red-500"></div>Live Session</div>
          )}
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {!sessionActive && activeTab === 'exercises' && renderExercisesView()}
          {!sessionActive && activeTab === 'circuits' && renderCircuitsView()}
          {!sessionActive && activeTab === 'schedule' && renderScheduleView()}
          {!sessionActive && activeTab === 'history' && renderHistoryView()}
          {!sessionActive && activeTab === 'analytics' && renderAnalyticsView()}
          {(sessionActive || activeTab === 'workout') && renderWorkoutView()}
        </div>
      </main>
    </div>
  );
}
