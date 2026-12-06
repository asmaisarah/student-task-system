const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const {
    getFirestore,
    FieldValue
} = require("firebase-admin/firestore");

initializeApp();

const db = getFirestore();

const REGION = "asia-southeast1";

// Create a new task
exports.createTask = onCall(
    { region: REGION },
    async (request) => {
        if (!request.auth) {
            throw new HttpsError(
                "unauthenticated",
                "You must be logged in to create a task."
            );
        }

        const title =
            typeof request.data.title === "string"
                ? request.data.title.trim()
                : "";

        const priority = request.data.priority || "Medium";
        const dueDate = request.data.dueDate || null;

        if (!title) {
            throw new HttpsError(
                "invalid-argument",
                "Task title is required."
            );
        }

        if (title.length > 120) {
            throw new HttpsError(
                "invalid-argument",
                "Task title must be 120 characters or fewer."
            );
        }

        if (!["High", "Medium", "Low"].includes(priority)) {
            throw new HttpsError(
                "invalid-argument",
                "Invalid task priority."
            );
        }

        if (
            dueDate !== null &&
            (
                typeof dueDate !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)
            )
        ) {
            throw new HttpsError(
                "invalid-argument",
                "Please provide a valid due date."
            );
        }

        const taskRef = await db.collection("tasks").add({
            title,
            uid: request.auth.uid,
            completed: false,
            priority,
            dueDate,
            createdAt: FieldValue.serverTimestamp()
        });

        return {
            success: true,
            taskId: taskRef.id
        };
    }
);

// Toggle task completion
exports.toggleTask = onCall(
    { region: REGION },
    async (request) => {
        if (!request.auth) {
            throw new HttpsError(
                "unauthenticated",
                "You must be logged in."
            );
        }

        const taskId = request.data.taskId;

        if (!taskId || typeof taskId !== "string") {
            throw new HttpsError(
                "invalid-argument",
                "A valid task ID is required."
            );
        }

        const taskRef = db.collection("tasks").doc(taskId);
        const taskDoc = await taskRef.get();

        if (
            !taskDoc.exists ||
            taskDoc.data().uid !== request.auth.uid
        ) {
            throw new HttpsError(
                "not-found",
                "Task not found."
            );
        }

        await taskRef.update({
            completed: !taskDoc.data().completed
        });

        return { success: true };
    }
);

// Delete a task
exports.deleteTask = onCall(
    { region: REGION },
    async (request) => {
        if (!request.auth) {
            throw new HttpsError(
                "unauthenticated",
                "You must be logged in."
            );
        }

        const taskId = request.data.taskId;

        if (!taskId || typeof taskId !== "string") {
            throw new HttpsError(
                "invalid-argument",
                "A valid task ID is required."
            );
        }

        const taskRef = db.collection("tasks").doc(taskId);
        const taskDoc = await taskRef.get();

        if (
            !taskDoc.exists ||
            taskDoc.data().uid !== request.auth.uid
        ) {
            throw new HttpsError(
                "not-found",
                "Task not found."
            );
        }

        await taskRef.delete();

        return { success: true };
    }
);