import type { Task } from "@/components/TasksList";

const DB_NAME = "TasksDB";
const DB_VERSION = 1;
const TASKS_STORE = "tasks";

let db: IDBDatabase | null = null;

export const initDB = (): Promise<IDBDatabase> => {
	return new Promise((resolve, reject) => {
		if (db) {
			resolve(db);
			return;
		}

		const request = indexedDB.open(DB_NAME, DB_VERSION);

		request.onerror = () => reject(request.error);
		request.onsuccess = () => {
			db = request.result;
			resolve(db);
		};

		request.onupgradeneeded = (event) => {
			const database = (event.target as IDBOpenDBRequest).result;

			// Create tasks object store
			if (!database.objectStoreNames.contains(TASKS_STORE)) {
				const store = database.createObjectStore(TASKS_STORE, {
					keyPath: "id",
				});

				// Create indexes for efficient querying
				store.createIndex("completed", "completed", { unique: false });
				store.createIndex("title", "title", { unique: false });
			}
		};
	});
};

export const getAllTasks = async (): Promise<Task[]> => {
	const database = await initDB();

	return new Promise((resolve, reject) => {
		const transaction = database.transaction([TASKS_STORE], "readonly");
		const store = transaction.objectStore(TASKS_STORE);
		const request = store.getAll();

		request.onerror = () => reject(request.error);
		request.onsuccess = () => resolve(request.result);
	});
};

export const addTask = async (task: Omit<Task, "id">): Promise<Task> => {
	const database = await initDB();
	const newTask: Task = {
		...task,
		id: Date.now().toString(),
	};

	return new Promise((resolve, reject) => {
		const transaction = database.transaction([TASKS_STORE], "readwrite");
		const store = transaction.objectStore(TASKS_STORE);
		const request = store.add(newTask);

		request.onerror = () => reject(request.error);
		request.onsuccess = () => resolve(newTask);
	});
};

export const updateTask = async (task: Task): Promise<Task> => {
	const database = await initDB();

	return new Promise((resolve, reject) => {
		const transaction = database.transaction([TASKS_STORE], "readwrite");
		const store = transaction.objectStore(TASKS_STORE);
		const request = store.put(task);

		request.onerror = () => reject(request.error);
		request.onsuccess = () => resolve(task);
	});
};

export const deleteTask = async (id: string): Promise<void> => {
	const database = await initDB();

	return new Promise((resolve, reject) => {
		const transaction = database.transaction([TASKS_STORE], "readwrite");
		const store = transaction.objectStore(TASKS_STORE);
		const request = store.delete(id);

		request.onerror = () => reject(request.error);
		request.onsuccess = () => resolve();
	});
};

export const updateTaskOrder = async (tasks: Task[]): Promise<void> => {
	const database = await initDB();

	return new Promise((resolve, reject) => {
		const transaction = database.transaction([TASKS_STORE], "readwrite");
		const store = transaction.objectStore(TASKS_STORE);

		let completed = 0;
		const total = tasks.length;

		if (total === 0) {
			resolve();
			return;
		}

		tasks.forEach((task) => {
			const request = store.put(task);

			request.onerror = () => reject(request.error);
			request.onsuccess = () => {
				completed++;
				if (completed === total) {
					resolve();
				}
			};
		});
	});
};

export const clearAllTasks = async (): Promise<void> => {
	const database = await initDB();

	return new Promise((resolve, reject) => {
		const transaction = database.transaction([TASKS_STORE], "readwrite");
		const store = transaction.objectStore(TASKS_STORE);
		const request = store.clear();

		request.onerror = () => reject(request.error);
		request.onsuccess = () => resolve();
	});
};

// Utility function to seed initial data if database is empty
export const seedInitialTasks = async (): Promise<void> => {
	const tasks = await getAllTasks();
	if (tasks.length > 0) return;

	const initialTasks: Omit<Task, "id">[] = [
		{
			title: "Design new landing page",
			description:
				"Create wireframes and mockups for the new product landing page",
			completed: false,
			url: "https://figma.com/design-123",
			assignee: {
				name: "Alice Johnson",
				avatar:
					"https://images.unsplash.com/photo-1494790108755-2616b612b786?w=32&h=32&fit=crop&crop=face",
				initials: "AJ",
			},
		},
		{
			title: "Implement user authentication",
			description: "Add login and registration functionality with JWT tokens",
			completed: true,
			url: "https://github.com/project/auth",
			assignee: {
				name: "Bob Smith",
				initials: "BS",
			},
		},
		{
			title: "Write API documentation",
			description:
				"Document all REST endpoints with examples and response schemas",
			completed: false,
			assignee: {
				name: "Carol Davis",
				avatar:
					"https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face",
				initials: "CD",
			},
		},
	];

	for (const task of initialTasks) {
		await addTask(task);
	}
};

// Debug utility - can be called from browser console
export const debugDB = {
	getAllTasks,
	clearAllTasks,
	addTask,
	updateTask,
	deleteTask,
	seedInitialTasks,
};

// Make debug utilities available on window in development
if (typeof window !== "undefined") {
	(window as any).debugDB = debugDB;
}
