import './TaskItem.css'; // ✨ CSS එක Import කළා

function TaskItem({ task, onDelete, onUpdate, disabled }) {
  const isMainTask = !task.parentId;

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case "HIGH": return { bg: "#fef2f2", color: "#ef4444", border: "#fecaca" };
      case "MEDIUM": return { bg: "#fff7ed", color: "#f97316", border: "#fed7aa" };
      case "LOW": return { bg: "#f0fdf4", color: "#22c55e", border: "#bbf7d0" };
      default: return { bg: "#f8fafc", color: "#64748b", border: "#e2e8f0" };
    }
  };

  const pStyle = getPriorityStyle(task.priority);

  return (
    <div className="task-item" style={{ 
      opacity: task.status === "COMPLETED" ? 0.6 : 1,
      filter: task.status === "COMPLETED" ? "grayscale(80%)" : "none",
    }}>
      
      <div className="task-left">
        <input 
          type="checkbox" 
          className="custom-checkbox"
          checked={task.status === "COMPLETED"} 
          disabled={disabled || task.status === "COMPLETED"} 
          onChange={() => {
            if (task.status !== "COMPLETED") {
                onUpdate(task.id, { ...task, status: "COMPLETED" });
            }
          }}
        />
        
        <div className="task-content">
            <span className={`task-title ${task.status === "COMPLETED" ? 'completed' : ''}`} 
                  style={{ fontWeight: isMainTask ? "600" : "400", fontSize: isMainTask ? "14px" : "13px" }}>
              {task.title}
            </span>
            
            {disabled && isMainTask && task.status !== "COMPLETED" && (
                <span className="task-warning">
                   Complete sub-tasks first!
                </span>
            )}
        </div>
      </div>

      <div className="task-right">
        <span className="priority-badge" style={{ 
            backgroundColor: pStyle.bg, 
            color: pStyle.color, 
            border: `1px solid ${pStyle.border}`
        }}>
          {task.priority}
        </span>
        
        <button 
          className="delete-btn"
          onClick={() => onDelete(task.id)} 
          title="Delete Task"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

export default TaskItem;