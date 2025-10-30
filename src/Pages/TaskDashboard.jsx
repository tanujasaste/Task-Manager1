// src/Pages/TaskDashboard.jsx
import React, { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
  deleteDoc
} from "firebase/firestore";
import { auth, db } from "../services/firebase";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { deleteUser } from "firebase/auth";
import "./Dashboard.css";

const TaskDashboard = () => {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (auth.currentUser) {
      fetchTasks();
    }
  }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!task.trim()) return;

    setLoading(true);
    try {
      await addDoc(collection(db, "tasks"), {
        task,
        completed: false,
        createdAt: new Date(),
        userEmail: auth.currentUser.email
      });
      setTask("");
      fetchTasks();
    } catch (error) {
      console.error("Error adding task:", error);
      alert("Failed to add task. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    const user = auth.currentUser;

    if (window.confirm("⚠️ Are you absolutely sure you want to delete your account permanently? This will remove all your tasks and cannot be undone.")) {
      try {
        // Delete all tasks associated with user
        const q = query(collection(db, "tasks"), where("userEmail", "==", user.email));
        const snapshot = await getDocs(q);
        const batch = [];

        snapshot.forEach((docSnap) => {
          batch.push(deleteDoc(doc(db, "tasks", docSnap.id)));
        });

        await Promise.all(batch);

        // Delete the user account
        await deleteUser(user);

        alert("Your account and data have been deleted.");
        navigate("/signup");

      } catch (error) {
        console.error("Error deleting account:", error);
        alert("Failed to delete account. Please re-authenticate and try again.");
      }
    }
  };

  const fetchTasks = async () => {
    try {
      const q = query(
        collection(db, "tasks"),
        where("userEmail", "==", auth.currentUser.email)
      );
      const querySnapshot = await getDocs(q);
      const userTasks = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      // Sort tasks: incomplete first, then by creation date
      userTasks.sort((a, b) => {
        if (a.completed !== b.completed) {
          return a.completed - b.completed;
        }
        return new Date(b.createdAt?.seconds * 1000) - new Date(a.createdAt?.seconds * 1000);
      });
      setTasks(userTasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      try {
        await deleteDoc(doc(db, "tasks", id));
        fetchTasks();
      } catch (error) {
        console.error("Error deleting task:", error);
        alert("Failed to delete task. Please try again.");
      }
    }
  };

  const handleEditSave = async (id) => {
    if (!editText.trim()) return;
    
    try {
      await updateDoc(doc(db, "tasks", id), {
        task: editText.trim()
      });
      setEditingId(null);
      setEditText("");
      fetchTasks();
    } catch (error) {
      console.error("Error editing task:", error);
      alert("Failed to update task. Please try again.");
    }
  };

  const toggleCompletion = async (id, currentStatus) => {
    try {
      await updateDoc(doc(db, "tasks", id), {
        completed: !currentStatus
      });
      fetchTasks();
    } catch (error) {
      console.error("Error toggling completion:", error);
      alert("Failed to update task status. Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <h2 className="welcome-message">
              Welcome back, {auth.currentUser?.email?.split('@')[0]}! 👋
            </h2>
            <p style={{ margin: '0.5rem 0 0 0', color: '#666' }}>
              {totalCount > 0 && `${completedCount}/${totalCount} tasks completed`}
            </p>
          </div>
          <div className="header-actions">
            <button onClick={handleLogout} className="logout-btn">
              Sign Out
            </button>
            <button onClick={handleDeleteAccount} className="delete-account-btn">
              Delete Account
            </button>
          </div>
        </header>

        <div className="task-form-container">
          <form onSubmit={handleAddTask} className="task-form">
            <input
              type="text"
              value={task}
              placeholder="What needs to be done?"
              onChange={(e) => setTask(e.target.value)}
              className="task-input"
              disabled={loading}
            />
            <button 
              type="submit" 
              className={`add-task-btn ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add Task'}
            </button>
          </form>
        </div>

        <div className="tasks-section">
          <h3 className="tasks-title">Your Tasks</h3>
          {tasks.length === 0 ? (
            <div className="no-tasks">
              <p>🎯 No tasks yet! Add your first task above to get started.</p>
            </div>
          ) : (
            tasks.map((t) => (
              <div
                key={t.id}
                className={`task-item ${t.completed ? 'completed' : ''}`}
              >
                {editingId === t.id ? (
                  <div>
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="edit-input"
                      autoFocus
                    />
                    <div className="task-actions">
                      <button 
                        onClick={() => handleEditSave(t.id)}
                        className="task-btn save-btn"
                      >
                        Save
                      </button>
                      <button 
                        onClick={() => {
                          setEditingId(null);
                          setEditText("");
                        }}
                        className="task-btn cancel-btn"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="task-content">
                      <div className="task-text">
                        <h4 className="task-title">{t.task}</h4>
                        <div className="task-meta">
                          <span className="task-date">
                            📅 {t.createdAt?.seconds
                              ? new Date(t.createdAt.seconds * 1000).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })
                              : "Just now"}
                          </span>
                          <span className={`task-status ${t.completed ? 'completed' : 'pending'}`}>
                            {t.completed ? "✅ Completed" : "⏳ Pending"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="task-actions">
                      <button 
                        onClick={() => toggleCompletion(t.id, t.completed)}
                        className="task-btn toggle-btn"
                      >
                        {t.completed ? "Mark Incomplete" : "Mark Complete"}
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(t.id);
                          setEditText(t.task);
                        }}
                        className="task-btn edit-btn"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(t.id)}
                        className="task-btn delete-btn"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskDashboard;