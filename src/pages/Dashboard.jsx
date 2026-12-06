import { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabaseClient";

const today = new Date().toLocaleDateString("en-CA");
const priorityOrder = { High: 0, Medium: 1, Low: 2 };

function TrashIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
        </svg>
    );
}

function TaskForm({
    title,
    setTitle,
    priority,
    setPriority,
    dueDate,
    setDueDate,
    saving,
    handleAddTask
}) {
    return (
        <section className="planner-add-section">
            <div className="section-heading">
                <h2>Add a new task <span>✧</span></h2>
            </div>

            <form className="planner-add-form" onSubmit={handleAddTask}>
                <div className="planner-field task-title-field">
                    <label htmlFor="task-title">Task name</label>
                    <input
                        id="task-title"
                        type="text"
                        placeholder="e.g. Complete assignment..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength={120}
                        required
                    />
                </div>

                <div className="planner-field">
                    <label htmlFor="task-priority">Priority</label>
                    <select
                        id="task-priority"
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                    >
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                </div>

                <div className="planner-field">
                    <label htmlFor="task-date">Due date</label>
                    <input
                        id="task-date"
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                    />
                </div>

                <button
                    className="planner-add-button"
                    type="submit"
                    disabled={saving}
                >
                    {saving ? "Adding..." : "+ Add task"}
                </button>
            </form>
        </section>
    );
}

function getPageFromHash() {
    const page = window.location.hash.replace(/^#\/?/, "");
    return ["dashboard", "tasks", "profile"].includes(page)
        ? page
        : "dashboard";
}

function Dashboard() {
    const [tasks, setTasks] = useState([]);

    const [title, setTitle] = useState("");
    const [priority, setPriority] = useState("Medium");
    const [dueDate, setDueDate] = useState("");

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [busyTask, setBusyTask] = useState(null);
    const [error, setError] = useState("");

    const [editingTask, setEditingTask] = useState(null);
    const [editTitle, setEditTitle] = useState("");
    const [editPriority, setEditPriority] = useState("Medium");
    const [editDueDate, setEditDueDate] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);

    const [loggingOut, setLoggingOut] = useState(false);

    const [user, setUser] = useState(null);

    const [profile, setProfile] = useState({
        username: "",
        full_name: "",
        avatar_url: ""
    });

    const [profileLoading, setProfileLoading] = useState(true);
    const [profileSaving, setProfileSaving] = useState(false);
    const [avatarUploading, setAvatarUploading] = useState(false);
    const [profileMessage, setProfileMessage] = useState("");
    const [profileError, setProfileError] = useState("");

    const [currentPage, setCurrentPage] = useState(() => getPageFromHash());

    // Fetch tasks from Supabase
    const fetchTasks = async () => {
        const { data, error } = await supabase
            .from("tasks")
            .select("*");

        if (error) {
            console.error("Fetch tasks error:", error);
            setError("Unable to load your tasks. Please refresh and try again.");
            return;
        }

        setTasks(data || []);
    };

    // Fetch user profile
    const fetchProfile = async () => {
        setProfileLoading(true);

        const { data: userData, error: userError } =
            await supabase.auth.getUser();

        if (userError || !userData?.user) {
            setProfileError(
                "Unable to retrieve your account details. Please log in again."
            );
            setProfileLoading(false);
            return;
        }

        setUser(userData.user);

        const { data, error } = await supabase
            .from("profiles")
            .select("username, full_name, avatar_url")
            .eq("id", userData.user.id)
            .maybeSingle();

        if (error) {
            console.error("Fetch profile error:", error);
            setProfileError("Unable to load your profile.");
        } else if (data) {
            setProfile({
                username: data.username || "",
                full_name: data.full_name || "",
                avatar_url: data.avatar_url || ""
            });
        }

        setProfileLoading(false);
    };

    // Load data when dashboard opens
    useEffect(() => {
        const load = async () => {
            setLoading(true);

            await Promise.all([
                fetchTasks(),
                fetchProfile()
            ]);

            setLoading(false);
        };

        load();
    }, []);

    // Navigation and URL synchronisation
    useEffect(() => {
        const syncPageFromUrl = () => {
            setCurrentPage(getPageFromHash());
        };

        window.addEventListener("hashchange", syncPageFromUrl);

        if (!window.location.hash) {
            window.location.hash = "#/dashboard";
        }

        return () => {
            window.removeEventListener("hashchange", syncPageFromUrl);
        };
    }, []);

    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }, [currentPage]);

    // Add task to Supabase
    const handleAddTask = async (e) => {
        e.preventDefault();

        const cleanTitle = title.trim();

        if (!cleanTitle) {
            setError("Please enter a task title.");
            return;
        }

        setSaving(true);
        setError("");

        try {
            const { data: userData, error: userError } =
                await supabase.auth.getUser();

            if (userError) throw userError;
            if (!userData.user) {
                throw new Error("Please log in again.");
            }

            const { data, error } = await supabase
                .from("tasks")
                .insert({
                    user_id: userData.user.id,
                    title: cleanTitle,
                    priority,
                    due_date: dueDate || null,
                    completed: false
                })
                .select()
                .single();

            if (error) throw error;

            setTasks((current) => [...current, data]);

            setTitle("");
            setPriority("Medium");
            setDueDate("");
        } catch (err) {
            console.error("Add task error:", err);
            setError(err.message || "Unable to add task.");
        } finally {
            setSaving(false);
        }
    };

    // Complete or uncomplete task
    const handleToggleTask = async (task) => {
        setBusyTask(task.id);
        setError("");

        const { data, error } = await supabase
            .from("tasks")
            .update({
                completed: !task.completed
            })
            .eq("id", task.id)
            .select()
            .single();

        if (error) {
            console.error("Toggle task error:", error);
            setError("Unable to update task status.");
        } else {
            setTasks((current) =>
                current.map((item) =>
                    item.id === task.id ? data : item
                )
            );
        }

        setBusyTask(null);
    };

    // Open edit form
    const openEditForm = (task) => {
        setEditingTask(task);
        setEditTitle(task.title);
        setEditPriority(task.priority);
        setEditDueDate(task.due_date || "");
        setError("");
    };

    // Close edit form
    const closeEditForm = () => {
        setEditingTask(null);
        setEditTitle("");
        setEditPriority("Medium");
        setEditDueDate("");
    };

    // Save edited task
    const handleSaveEdit = async (e) => {
        e.preventDefault();

        const cleanTitle = editTitle.trim();

        if (!cleanTitle) {
            setError("Task title cannot be empty.");
            return;
        }

        setSavingEdit(true);
        setError("");

        const { data, error } = await supabase
            .from("tasks")
            .update({
                title: cleanTitle,
                priority: editPriority,
                due_date: editDueDate || null
            })
            .eq("id", editingTask.id)
            .select()
            .single();

        if (error) {
            console.error("Edit task error:", error);
            setError(error.message || "Unable to save task changes.");
        } else {
            setTasks((current) =>
                current.map((task) =>
                    task.id === data.id ? data : task
                )
            );

            closeEditForm();
        }

        setSavingEdit(false);
    };

    // Delete task
    const handleDeleteTask = async (task) => {
        if (
            !window.confirm(
                `Are you sure you want to delete "${task.title}"?`
            )
        ) {
            return;
        }

        setBusyTask(task.id);
        setError("");

        const { error } = await supabase
            .from("tasks")
            .delete()
            .eq("id", task.id);

        if (error) {
            console.error("Delete task error:", error);
            setError("Unable to delete this task.");
        } else {
            setTasks((current) =>
                current.filter((item) => item.id !== task.id)
            );
        }

        setBusyTask(null);
    };

    // Save profile
    const handleSaveProfile = async (e) => {
        e.preventDefault();

        if (!user) return;

        const cleanUsername = profile.username.trim();
        const cleanFullName = profile.full_name.trim();

        if (!cleanUsername) {
            setProfileError("Please choose a username.");
            setProfileMessage("");
            return;
        }

        if (!/^[a-zA-Z0-9_.-]{3,24}$/.test(cleanUsername)) {
            setProfileError(
                "Username must be 3–24 characters and use only letters, numbers, dots, underscores or hyphens."
            );
            setProfileMessage("");
            return;
        }

        setProfileSaving(true);
        setProfileError("");
        setProfileMessage("");

        const { error } = await supabase
            .from("profiles")
            .update({
                username: cleanUsername,
                full_name: cleanFullName || null,
                avatar_url: profile.avatar_url || null
            })
            .eq("id", user.id);

        if (error) {
            console.error("Save profile error:", error);

            setProfileError(
                error.code === "23505"
                    ? "That username is already taken. Please choose another one."
                    : error.message || "Unable to save your profile."
            );
        } else {
            setProfileMessage(
                "Your profile has been updated successfully!"
            );
        }

        setProfileSaving(false);
    };

    // Upload profile picture
    const handleAvatarUpload = async (e) => {
        const file = e.target.files?.[0];

        if (!file || !user) return;

        setProfileError("");
        setProfileMessage("");

        if (!file.type.startsWith("image/")) {
            setProfileError("Please choose an image file.");
            e.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setProfileError("Please choose an image smaller than 2 MB.");
            e.target.value = "";
            return;
        }

        setAvatarUploading(true);

        const extension =
            file.name.split(".").pop()?.toLowerCase() || "jpg";

        const filePath = `${user.id}/${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
            .from("avatars")
            .upload(filePath, file, {
                upsert: true,
                contentType: file.type
            });

        if (uploadError) {
            console.error("Avatar upload error:", uploadError);

            setProfileError(
                uploadError.message.includes("Bucket not found")
                    ? 'The "avatars" storage bucket has not been created yet. Follow the setup instructions.'
                    : uploadError.message
            );
        } else {
            const { data } = supabase.storage
                .from("avatars")
                .getPublicUrl(filePath);

            setProfile((current) => ({
                ...current,
                avatar_url: data.publicUrl
            }));

            setProfileMessage(
                "Picture uploaded. Remember to save your profile."
            );
        }

        setAvatarUploading(false);
        e.target.value = "";
    };

    // Logout
    const handleLogout = async () => {
        setLoggingOut(true);

        const { error } = await supabase.auth.signOut();

        if (error) {
            alert(error.message);
            setLoggingOut(false);
        }
    };

    // Sort tasks by urgency.
    // 1. High priority + due today
    // 2. Other tasks due today
    // 3. Remaining High priority
    // 4. Medium priority
    // 5. Low priority
    // 6. Completed tasks
    const sortedTasks = useMemo(() => {
        const getTaskGroup = (task) => {
            if (task.completed) return 5;

            const dueToday = task.due_date === today;

            if (task.priority === "High" && dueToday) return 0;
            if (dueToday) return 1;
            if (task.priority === "High") return 2;
            if (task.priority === "Medium") return 3;

            return 4;
        };

        return [...tasks].sort((a, b) => {
            const groupDifference =
                getTaskGroup(a) - getTaskGroup(b);

            if (groupDifference !== 0) {
                return groupDifference;
            }

            if (a.due_date && b.due_date) {
                const dateDifference =
                    a.due_date.localeCompare(b.due_date);

                if (dateDifference !== 0) {
                    return dateDifference;
                }
            } else if (a.due_date && !b.due_date) {
                return -1;
            } else if (!a.due_date && b.due_date) {
                return 1;
            }

            const priorityDifference =
                (priorityOrder[a.priority] ?? 1) -
                (priorityOrder[b.priority] ?? 1);

            if (priorityDifference !== 0) {
                return priorityDifference;
            }

            return new Date(b.created_at || 0) -
                new Date(a.created_at || 0);
        });
    }, [tasks]);

    // Search and filter tasks
    const filteredTasks = useMemo(() => {
        return sortedTasks.filter((task) => {
            const matchesSearch = task.title
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesFilter =
                filter === "All" ||
                (filter === "Pending" && !task.completed) ||
                (filter === "Completed" && task.completed);

            return matchesSearch && matchesFilter;
        });
    }, [sortedTasks, search, filter]);

    // Dashboard statistics
    const completedCount =
        tasks.filter((task) => task.completed).length;

    const pendingCount = tasks.length - completedCount;

    const overdueCount = tasks.filter(
        (task) =>
            !task.completed &&
            task.due_date &&
            task.due_date < today
    ).length;

    const progress = tasks.length
        ? Math.round((completedCount / tasks.length) * 100)
        : 0;

    const formatDate = (date) =>
        date
            ? new Date(`${date}T00:00:00`).toLocaleDateString(
                "en-MY",
                {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                }
            )
            : "";

    const getDueLabel = (task) => {
        if (!task.due_date) return null;
        if (task.completed) return formatDate(task.due_date);
        if (task.due_date < today) return "Overdue";
        if (task.due_date === today) return "Due today";

        return formatDate(task.due_date);
    };

    // Navigate between pages
    const goTo = (page) => {
        const nextHash = `#/${page}`;

        if (window.location.hash === nextHash) {
            setCurrentPage(page);
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        } else {
            window.location.hash = nextHash;
        }
    };

    const displayName =
        profile.username || user?.email?.split("@")[0] || "there";

    const initials = (
        profile.full_name ||
        profile.username ||
        user?.email ||
        "U"
    )
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    // Reusable task form props
    const taskFormProps = {
        title,
        setTitle,
        priority,
        setPriority,
        dueDate,
        setDueDate,
        saving,
        handleAddTask
    };

    return (
        <div className="planner-dashboard-page">

            {/* NAVIGATION BAR */}
            <nav className="planner-navbar">
                <a
                    className="planner-brand"
                    href="#/dashboard"
                    onClick={(e) => {
                        e.preventDefault();
                        goTo("dashboard");
                    }}
                >
                    <span className="brand-flower">✿</span>
                    <span>little study space</span>
                </a>

                <div
                    className="planner-nav-links"
                    aria-label="Main navigation"
                >
                    <button
                        className={currentPage === "dashboard" ? "active" : ""}
                        onClick={() => goTo("dashboard")}
                    >
                        Dashboard
                    </button>

                    <button
                        className={currentPage === "tasks" ? "active" : ""}
                        onClick={() => goTo("tasks")}
                    >
                        Tasks
                    </button>

                    <button
                        className={currentPage === "profile" ? "active" : ""}
                        onClick={() => goTo("profile")}
                    >
                        Profile
                    </button>
                </div>

                <div className="planner-nav-account">
                    {profile.avatar_url ? (
                        <img
                            className="nav-avatar"
                            src={profile.avatar_url}
                            alt="Profile"
                        />
                    ) : (
                        <span className="nav-avatar nav-avatar-placeholder">
                            {initials}
                        </span>
                    )}

                    <button
                        className="planner-logout"
                        onClick={handleLogout}
                        disabled={loggingOut}
                    >
                        {loggingOut ? "Logging out..." : "Log out"}
                    </button>
                </div>
            </nav>

            <main className="planner-main">

                {/* DASHBOARD PAGE */}
                {currentPage === "dashboard" && (
                    <>
                        <section className="planner-welcome" id="dashboard">
                            <div>
                                <p className="planner-eyebrow">
                                    YOUR PERSONAL STUDY PLANNER
                                </p>

                                <h1>
                                    Hello, <span>{displayName}!</span> ♡
                                </h1>

                                <p className="planner-welcome-text">
                                    A little progress every day adds up.
                                    <br />
                                    Let's make today a productive one!
                                </p>
                            </div>

                            <div
                                className="welcome-decoration"
                                aria-hidden="true"
                            >
                                <span>✧</span>
                                <span>♡</span>
                                <span>✦</span>
                                <div>✿</div>
                            </div>
                        </section>

                        {/* PROGRESS OVERVIEW */}
                        <section className="planner-overview">
                            <div className="overview-heading">
                                <h2>Your progress</h2>
                                <span className="progress-percentage">
                                    {progress}%
                                </span>
                            </div>

                            <div className="progress-track">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>

                            <div className="progress-caption">
                                <span>
                                    {completedCount} of {tasks.length} tasks completed
                                </span>
                                <span>Keep going! ♡</span>
                            </div>

                            <div className="planner-stats">
                                <div className="stat-card stat-total">
                                    <span className="stat-icon">📚</span>
                                    <div>
                                        <p>Total tasks</p>
                                        <h3>{tasks.length}</h3>
                                    </div>
                                </div>

                                <div className="stat-card stat-pending">
                                    <span className="stat-icon">📝</span>
                                    <div>
                                        <p>Pending</p>
                                        <h3>{pendingCount}</h3>
                                    </div>
                                </div>

                                <div className="stat-card stat-completed">
                                    <span className="stat-icon">🌷</span>
                                    <div>
                                        <p>Completed</p>
                                        <h3>{completedCount}</h3>
                                    </div>
                                </div>

                                <div className="stat-card stat-overdue">
                                    <span className="stat-icon">⏰</span>
                                    <div>
                                        <p>Overdue</p>
                                        <h3>{overdueCount}</h3>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* ADD TASK FORM - DASHBOARD */}
                        <TaskForm {...taskFormProps} />

                        {/* DASHBOARD TASK PREVIEW */}
                        <section
                            className="planner-task-section dashboard-task-section"
                            id="dashboard-tasks"
                        >
                            <div className="section-heading task-list-heading">
                                <h2>Your tasks <span>✧</span></h2>

                                <button
                                    type="button"
                                    className="dashboard-view-all"
                                    onClick={() => goTo("tasks")}
                                >
                                    View all tasks →
                                </button>
                            </div>

                            <p className="task-sort-hint">
                                Your most urgent tasks appear first
                            </p>

                            {loading ? (
                                <div className="planner-empty">
                                    <div>🌷</div>
                                    <h3>Loading your tasks...</h3>
                                    <p>Just a little moment!</p>
                                </div>
                            ) : sortedTasks.filter(
                                (task) => !task.completed
                            ).length === 0 ? (
                                <div className="planner-empty">
                                    <div>🧸</div>
                                    <h3>You're all caught up!</h3>
                                    <p>
                                        Add a task above whenever you have something to work on.
                                    </p>
                                </div>
                            ) : (
                                <div className="planner-task-list">
                                    {sortedTasks
                                        .filter((task) => !task.completed)
                                        .slice(0, 5)
                                        .map((task) => {
                                            const dueLabel = getDueLabel(task);

                                            return (
                                                <article
                                                    className="planner-task-card"
                                                    key={task.id}
                                                >
                                                    <button
                                                        className="task-check"
                                                        onClick={() => handleToggleTask(task)}
                                                        disabled={busyTask === task.id}
                                                        aria-label="Mark as completed"
                                                    >
                                                        {busyTask === task.id ? "…" : ""}
                                                    </button>

                                                    <div className="task-card-content">
                                                        <h3>{task.title}</h3>

                                                        <div className="task-meta">
                                                            <span className={`priority-tag priority-${task.priority.toLowerCase()}`}>
                                                                {task.priority} priority
                                                            </span>

                                                            {dueLabel && (
                                                                <span className={
                                                                    !task.completed && task.due_date < today
                                                                        ? "overdue-label"
                                                                        : !task.completed && task.due_date === today
                                                                            ? "today-label"
                                                                            : "due-tag"
                                                                }>
                                                                    {dueLabel}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="task-card-actions">
                                                        <span className="task-status">
                                                            In progress
                                                        </span>

                                                        <button
                                                            className="task-edit"
                                                            onClick={() => openEditForm(task)}
                                                            disabled={busyTask === task.id}
                                                            aria-label="Edit task"
                                                            title="Edit task"
                                                        >
                                                            ✎
                                                        </button>

                                                        <button
                                                            className="task-delete"
                                                            onClick={() => handleDeleteTask(task)}
                                                            disabled={busyTask === task.id}
                                                            aria-label="Delete task"
                                                            title="Delete task"
                                                        >
                                                            <TrashIcon />
                                                        </button>
                                                    </div>
                                                </article>
                                            );
                                        })}
                                </div>
                            )}

                            {sortedTasks.filter(
                                (task) => !task.completed
                            ).length > 5 && (
                                <button
                                    type="button"
                                    className="dashboard-view-all dashboard-view-all-bottom"
                                    onClick={() => goTo("tasks")}
                                >
                                    See all {sortedTasks.filter(
                                        (task) => !task.completed
                                    ).length} pending tasks →
                                </button>
                            )}
                        </section>
                    </>
                )}

                {/* SHOW ERROR MESSAGE */}
                {error && (
                    <div className="planner-error">
                        <span>!</span>
                        {error}
                    </div>
                )}

                {/* TASKS PAGE */}
                {currentPage === "tasks" && (
                    <>
                        {/* ADD TASK FORM - TASKS PAGE */}
                        <TaskForm {...taskFormProps} />

                        {/* FULL TASK LIST */}
                        <section className="planner-task-section" id="tasks">
                            <div className="section-heading task-list-heading">
                                <h2>Tasks <span>✧</span></h2>
                                <span className="task-count">
                                    {filteredTasks.length} tasks
                                </span>
                            </div>

                            <p className="task-sort-hint">
                                Sorted by priority, then nearest due date
                            </p>

                            <div className="planner-task-tools">
                                <div className="planner-search">
                                    <span>⌕</span>
                                    <input
                                        type="text"
                                        placeholder="Search your tasks..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                </div>

                                <div className="planner-filters">
                                    {["All", "Pending", "Completed"].map((item) => (
                                        <button
                                            key={item}
                                            className={`filter-button ${filter === item ? "active" : ""}`}
                                            onClick={() => setFilter(item)}
                                        >
                                            {item}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {loading ? (
                                <div className="planner-empty">
                                    <div>🌷</div>
                                    <h3>Loading your tasks...</h3>
                                    <p>Just a little moment!</p>
                                </div>
                            ) : filteredTasks.length === 0 ? (
                                <div className="planner-empty">
                                    <div>🧸</div>
                                    <h3>
                                        {search || filter !== "All"
                                            ? "No matching tasks"
                                            : "Your planner is waiting!"}
                                    </h3>
                                    <p>
                                        {search || filter !== "All"
                                            ? "Try changing your search or filter."
                                            : "Add your first task and start making progress."}
                                    </p>
                                </div>
                            ) : (
                                <div className="planner-task-list">
                                    {filteredTasks.map((task) => {
                                        const dueLabel = getDueLabel(task);

                                        return (
                                            <article
                                                className={`planner-task-card ${task.completed ? "is-completed" : ""}`}
                                                key={task.id}
                                            >
                                                <button
                                                    className={`task-check ${task.completed ? "checked" : ""}`}
                                                    onClick={() => handleToggleTask(task)}
                                                    disabled={busyTask === task.id}
                                                    aria-label={
                                                        task.completed
                                                            ? "Mark as pending"
                                                            : "Mark as completed"
                                                    }
                                                >
                                                    {task.completed ? "✓" : ""}
                                                </button>

                                                <div className="task-card-content">
                                                    <h3>{task.title}</h3>

                                                    <div className="task-meta">
                                                        <span className={`priority-tag priority-${task.priority.toLowerCase()}`}>
                                                            {task.priority} priority
                                                        </span>

                                                        {dueLabel && (
                                                            <span className={
                                                                !task.completed && task.due_date < today
                                                                    ? "overdue-label"
                                                                    : !task.completed && task.due_date === today
                                                                        ? "today-label"
                                                                        : "due-tag"
                                                            }>
                                                                {dueLabel}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="task-card-actions">
                                                    <span className="task-status">
                                                        {task.completed
                                                            ? "Completed"
                                                            : "In progress"}
                                                    </span>

                                                    <button
                                                        className="task-edit"
                                                        onClick={() => openEditForm(task)}
                                                        disabled={busyTask === task.id}
                                                        aria-label="Edit task"
                                                        title="Edit task"
                                                    >
                                                        ✎
                                                    </button>

                                                    <button
                                                        className="task-delete"
                                                        onClick={() => handleDeleteTask(task)}
                                                        disabled={busyTask === task.id}
                                                        aria-label="Delete task"
                                                        title="Delete task"
                                                    >
                                                        <TrashIcon />
                                                    </button>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}
                        </section>
                    </>
                )}

                {/* PROFILE PAGE */}
                {currentPage === "profile" && (
                    <section className="profile-section" id="profile">
                        <div className="section-heading">
                            <h2>My profile <span>✧</span></h2>
                        </div>

                        <p className="profile-intro">
                            Manage your personal details and profile picture.
                        </p>

                        {profileLoading ? (
                            <p className="profile-muted">
                                Loading your profile...
                            </p>
                        ) : (
                            <form
                                className="profile-form"
                                onSubmit={handleSaveProfile}
                            >
                                <div className="profile-avatar-area">
                                    {profile.avatar_url ? (
                                        <img
                                            className="profile-avatar-preview"
                                            src={profile.avatar_url}
                                            alt="Your profile"
                                        />
                                    ) : (
                                        <div className="profile-avatar-preview profile-avatar-fallback">
                                            {initials}
                                        </div>
                                    )}

                                    <div className="profile-upload-control">
                                        <label htmlFor="profile-avatar">
                                            Profile picture
                                        </label>

                                        <input
                                            id="profile-avatar"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleAvatarUpload}
                                            disabled={avatarUploading}
                                        />

                                        <small>
                                            JPG, PNG or GIF. Maximum 2 MB.
                                        </small>

                                        {avatarUploading && (
                                            <small>Uploading picture...</small>
                                        )}
                                    </div>
                                </div>

                                <div className="profile-fields-grid">
                                    <div className="planner-field">
                                        <label htmlFor="profile-username">
                                            Username
                                        </label>

                                        <input
                                            id="profile-username"
                                            type="text"
                                            value={profile.username}
                                            onChange={(e) =>
                                                setProfile((current) => ({
                                                    ...current,
                                                    username: e.target.value
                                                }))
                                            }
                                            placeholder="e.g. asma_studies"
                                            maxLength={24}
                                            required
                                        />
                                    </div>

                                    <div className="planner-field">
                                        <label htmlFor="profile-fullname">
                                            Full name
                                        </label>

                                        <input
                                            id="profile-fullname"
                                            type="text"
                                            value={profile.full_name}
                                            onChange={(e) =>
                                                setProfile((current) => ({
                                                    ...current,
                                                    full_name: e.target.value
                                                }))
                                            }
                                            placeholder="Your name"
                                            maxLength={80}
                                        />
                                    </div>

                                    <div className="planner-field profile-email-field">
                                        <label htmlFor="profile-email">
                                            Email address
                                        </label>

                                        <input
                                            id="profile-email"
                                            type="email"
                                            value={user?.email || ""}
                                            readOnly
                                        />

                                        <small>
                                            Email is managed through your login account.
                                        </small>
                                    </div>
                                </div>

                                {profileError && (
                                    <p className="profile-error">
                                        {profileError}
                                    </p>
                                )}

                                {profileMessage && (
                                    <p className="profile-success">
                                        {profileMessage}
                                    </p>
                                )}

                                <button
                                    className="planner-add-button profile-save-button"
                                    type="submit"
                                    disabled={profileSaving || avatarUploading}
                                >
                                    {profileSaving ? "Saving..." : "Save profile"}
                                </button>
                            </form>
                        )}
                    </section>
                )}

                <footer className="planner-footer">
                    Made with love for your little achievements <span>♡</span>
                </footer>
            </main>

            {/* EDIT TASK MODAL */}
            {editingTask && (
                <div
                    className="task-modal-overlay"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) {
                            closeEditForm();
                        }
                    }}
                >
                    <section
                        className="task-edit-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-task-heading"
                    >
                        <div className="task-modal-heading">
                            <div>
                                <p className="planner-eyebrow">MAKE AN UPDATE</p>
                                <h2 id="edit-task-heading">Edit your task</h2>
                            </div>

                            <button
                                type="button"
                                className="task-modal-close"
                                onClick={closeEditForm}
                                aria-label="Close edit form"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSaveEdit}>
                            <div className="planner-field">
                                <label htmlFor="edit-task-title">Task name</label>
                                <input
                                    id="edit-task-title"
                                    type="text"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    maxLength={120}
                                    required
                                />
                            </div>

                            <div className="planner-field">
                                <label htmlFor="edit-task-priority">Priority</label>
                                <select
                                    id="edit-task-priority"
                                    value={editPriority}
                                    onChange={(e) => setEditPriority(e.target.value)}
                                >
                                    <option value="High">High</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Low">Low</option>
                                </select>
                            </div>

                            <div className="planner-field">
                                <label htmlFor="edit-task-date">Due date</label>
                                <input
                                    id="edit-task-date"
                                    type="date"
                                    value={editDueDate}
                                    onChange={(e) => setEditDueDate(e.target.value)}
                                />
                            </div>

                            <div className="task-modal-actions">
                                <button
                                    type="button"
                                    className="task-cancel-button"
                                    onClick={closeEditForm}
                                    disabled={savingEdit}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="planner-add-button"
                                    disabled={savingEdit}
                                >
                                    {savingEdit ? "Saving..." : "Save changes"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </div>
    );
}

export default Dashboard;