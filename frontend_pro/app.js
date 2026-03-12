// -------------------------
// CONFIG
// -------------------------
const API = "http://127.0.0.1:8000/api/tasks/";

// -------------------------
// LOGIN
// -------------------------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        try {
            const response = await fetch("http://127.0.0.1:8000/api/token/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();
            console.log("Login response:", data);

            if (data.access) {
                localStorage.setItem("token", data.access);
                window.location.href = "dashboard.html";
            } else {
                alert("Invalid username or password");
            }
        } catch (err) {
            console.error("Login error:", err);
            alert("Server error during login");
        }
    });
}

// -------------------------
// LOGOUT
// -------------------------
function logout() {
    localStorage.removeItem("token");
    window.location.href = "login.html";
}

// -------------------------
// LOAD TASKS
// -------------------------
async function loadTasks() {
    const token = localStorage.getItem("token");
    if (!token) {
        alert("You are not logged in");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(API, {
            headers: { "Authorization": "Bearer " + token }
        });

        if (!response.ok) {
            console.error("Load tasks error:", response.status);
            if (response.status === 401) {
                alert("Session expired. Please login again.");
                logout();
            }
            return;
        }

        const tasks = await response.json();
        const list = document.getElementById("taskList");
        list.innerHTML = "";

        tasks.forEach(task => {
            list.innerHTML += `
                <li>
                    ${task.title} 
                    <button onclick="deleteTask(${task.id})">Delete</button>
                    <button onclick="updateTaskPrompt(${task.id}, '${task.title}')">Edit</button>
                </li>
            `;
        });

    } catch (err) {
        console.error("Fetch error:", err);
    }
}

// -------------------------
// ADD TASK
// -------------------------
async function addTask() {
    const token = localStorage.getItem("token");
    const title = document.getElementById("taskTitle").value.trim();
    if (!title) return alert("Task title cannot be empty");

    try {
        const response = await fetch(API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({ title })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            console.error("Add task error:", response.status, errorData);
            if (response.status === 401) logout();
            return;
        }

        document.getElementById("taskTitle").value = "";
        loadTasks();

    } catch (err) {
        console.error("Add task fetch error:", err);
    }
}

// -------------------------
// DELETE TASK
// -------------------------
async function deleteTask(id) {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(API + id + "/", {
            method: "DELETE",
            headers: { "Authorization": "Bearer " + token }
        });

        if (!response.ok) {
            console.error("Delete task error:", response.status);
            if (response.status === 401) logout();
            return;
        }

        loadTasks();
    } catch (err) {
        console.error("Delete task fetch error:", err);
    }
}

// -------------------------
// UPDATE TASK (prompt version)
// -------------------------
async function updateTaskPrompt(id, oldTitle) {
    const newTitle = prompt("Update task title:", oldTitle);
    if (!newTitle || newTitle === oldTitle) return;

    const token = localStorage.getItem("token");

    try {
        const response = await fetch(API + id + "/", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({ title: newTitle })
        });

        if (!response.ok) {
            console.error("Update task error:", response.status);
            if (response.status === 401) logout();
            return;
        }

        loadTasks();
    } catch (err) {
        console.error("Update task fetch error:", err);
    }
}

// -------------------------
// LOAD TASKS ON DASHBOARD
// -------------------------
if (document.getElementById("taskList")) {
    loadTasks();
}