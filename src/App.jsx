import { useState, useEffect } from "react";
import { getAllTasks, createTask, deleteTask, updateTask, getAiSuggestions } from "./services/taskService"; 
import TaskItem from "./components/TaskItem";
import { suggestPriority } from "./util/smartLogic";
import './App.css'; // ✨ CSS එක Import කළා

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("LOW");
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [expandedTasks, setExpandedTasks] = useState({}); 

  useEffect(() => { loadTasks(); }, []);

  const loadTasks = async () => {
    try {
        const res = await getAllTasks();
        setTasks(res.data);
    } catch (err) { console.error("Error loading tasks", err); }
  };

  const handleUpdateTask = async (id, updatedTask) => {
    try { await updateTask(id, updatedTask); loadTasks(); } 
    catch (err) { console.error("Update error", err); }
  };

  const handleAddTask = async () => {
    if (!title) return alert("Please enter a task name!");
    const newTask = { title, priority, status: "PENDING", dueDate: new Date().toISOString().split("T")[0], parentId: null };
    await createTask(newTask);
    setTitle(""); setAiSuggestion(""); loadTasks();
  };

  const handleTitleChange = (e) => {
    const val = e.target.value;
    setTitle(val);
    setPriority(suggestedPriority(val));
  };
  
  const suggestedPriority = (val) => {
     if(val) return suggestPriority(val);
     return "LOW";
  }

  const handleAiSuggest = async () => {
    if(!title) return alert("Enter a task name first to get AI suggestions!");
    setAiSuggestion("AI is analyzing your task...");
    try {
        const res = await getAiSuggestions(title);
        setAiSuggestion(res.data); 
    } catch (err) { setAiSuggestion("AI suggestion failed. Check backend."); }
  };

  const handleAddSuggestionsAsTasks = async () => {
      try {
          const mainTaskObj = { title, priority, status: "PENDING", dueDate: new Date().toISOString().split("T")[0], parentId: null };
          const savedMainResponse = await createTask(mainTaskObj); 
          const mainTaskId = savedMainResponse.data.id; 

          const subTasks = aiSuggestion.split('\n')
              .map(line => line.replace(/^[*•\d.-]\s*/, "").trim()) 
              .filter(line => line.length > 0 && !line.toLowerCase().includes("ai plan"));

          for (const subTaskTitle of subTasks) {
              const newSubTask = { title: subTaskTitle, priority: "MEDIUM", status: "PENDING", dueDate: new Date().toISOString().split("T")[0], parentId: mainTaskId };
              await createTask(newSubTask);
          }

          setExpandedTasks(prev => ({ ...prev, [mainTaskId]: true }));
          setAiSuggestion(""); setTitle(""); loadTasks();
      } catch (err) { alert("Error saving tasks!"); }
  };

  const toggleExpand = (taskId) => {
      setExpandedTasks(prev => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  const sortedMainTasks = tasks
      .filter(task => !task.parentId)
      .sort((a, b) => {
          if (a.status === "COMPLETED" && b.status !== "COMPLETED") return 1;
          if (a.status !== "COMPLETED" && b.status === "COMPLETED") return -1;
          return 0;
      });

  return (
    <div className="app-container">
      <div className="app-header">
        <h2 className="app-title">Task Manager</h2>
        <div className="stats-bar">
          <span>Total: <b>{tasks.length}</b></span>
          <span>High Priority: <b style={{ color: '#ef4444' }}>{tasks.filter((t) => t.priority === "HIGH").length}</b></span>
        </div>
      </div>
      
      <div className="input-group">
        <input type="text" className="task-input" value={title} onChange={handleTitleChange} placeholder="What needs to be done?" />
        <select className="priority-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
        <button className="btn btn-add" onClick={handleAddTask}>Add</button>
      </div>
      
      <button className="btn btn-ai" onClick={handleAiSuggest}>
        ✨ AI Suggest Sub-tasks
      </button>

      {aiSuggestion && (
        <div className="ai-box">
            <strong>🤖 AI Action Plan:</strong>
            <pre>{aiSuggestion}</pre>
            <button className="btn btn-success" onClick={handleAddSuggestionsAsTasks}>
              Add to List
            </button>
        </div>
      )}

      <div className="task-list">
        {sortedMainTasks.map((mainTask) => {
            const subTasks = tasks.filter(t => t.parentId === mainTask.id);
            const isExpanded = expandedTasks[mainTask.id]; 
            const allSubTasksDone = subTasks.length > 0 && subTasks.every(st => st.status === "COMPLETED");
            const isMainTaskDisabled = (subTasks.length > 0 && !allSubTasksDone) || mainTask.status === "COMPLETED";

            return (
                <div key={mainTask.id} className={`main-task-card ${mainTask.status === 'COMPLETED' ? 'is-completed' : ''}`}>
                    <TaskItem 
                        task={mainTask} 
                        onDelete={async (id) => { await deleteTask(id); loadTasks(); }}
                        onUpdate={handleUpdateTask}
                        disabled={isMainTaskDisabled}
                    />

                    {subTasks.length > 0 && (
                        <div className="toggle-btn" onClick={() => toggleExpand(mainTask.id)}>
                            {isExpanded ? "▼ Hide Sub-tasks" : "▶ View Sub-tasks"} 
                            <span style={{ color: '#94a3b8', marginLeft: '5px' }}>
                              ({subTasks.filter(s => s.status === "COMPLETED").length}/{subTasks.length})
                            </span>
                        </div>
                    )}

                    {isExpanded && subTasks.length > 0 && (
                        <div className="sub-tasks-container">
                            {subTasks.map((subTask) => (
                                <TaskItem 
                                    key={subTask.id} 
                                    task={subTask} 
                                    onDelete={async (id) => { await deleteTask(id); loadTasks(); }}
                                    onUpdate={handleUpdateTask} 
                                    disabled={subTask.status === "COMPLETED" || mainTask.status === "COMPLETED"} 
                                />
                            ))}
                        </div>
                    )}
                </div>
            );
        })}
      </div>
    </div>
  );
}

export default App;