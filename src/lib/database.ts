import type { Task, List } from "@/types";

const DB_NAME = "TasksDB";
const DB_VERSION = 2;
const TASKS_STORE = "tasks";
const LISTS_STORE = "lists";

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
				store.createIndex("listId", "listId", { unique: false });
			}

			// Create lists object store
			if (!database.objectStoreNames.contains(LISTS_STORE)) {
				const listsStore = database.createObjectStore(LISTS_STORE, {
					keyPath: "id",
				});

				// Create indexes for efficient querying
				listsStore.createIndex("order", "order", { unique: false });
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

// List management functions
export const getAllLists = async (): Promise<List[]> => {
	const database = await initDB();

	return new Promise((resolve, reject) => {
		const transaction = database.transaction([LISTS_STORE], "readonly");
		const store = transaction.objectStore(LISTS_STORE);
		const request = store.getAll();

		request.onerror = () => reject(request.error);
		request.onsuccess = () => {
			const lists = request.result.sort(
				(a: List, b: List) => a.order - b.order,
			);
			resolve(lists);
		};
	});
};

export const addList = async (list: Omit<List, "id">): Promise<List> => {
	const database = await initDB();
	const newList: List = {
		...list,
		id: Date.now().toString(),
	};

	return new Promise((resolve, reject) => {
		const transaction = database.transaction([LISTS_STORE], "readwrite");
		const store = transaction.objectStore(LISTS_STORE);
		const request = store.add(newList);

		request.onerror = () => reject(request.error);
		request.onsuccess = () => resolve(newList);
	});
};

export const updateList = async (list: List): Promise<List> => {
	const database = await initDB();

	return new Promise((resolve, reject) => {
		const transaction = database.transaction([LISTS_STORE], "readwrite");
		const store = transaction.objectStore(LISTS_STORE);
		const request = store.put(list);

		request.onerror = () => reject(request.error);
		request.onsuccess = () => resolve(list);
	});
};

export const deleteList = async (id: string): Promise<void> => {
	const database = await initDB();

	return new Promise((resolve, reject) => {
		const transaction = database.transaction([LISTS_STORE], "readwrite");
		const store = transaction.objectStore(LISTS_STORE);
		const request = store.delete(id);

		request.onerror = () => reject(request.error);
		request.onsuccess = () => resolve();
	});
};

export const updateListsOrder = async (lists: List[]): Promise<void> => {
	const database = await initDB();

	return new Promise((resolve, reject) => {
		const transaction = database.transaction([LISTS_STORE], "readwrite");
		const store = transaction.objectStore(LISTS_STORE);

		let completed = 0;
		const total = lists.length;

		if (total === 0) {
			resolve();
			return;
		}

		lists.forEach((list) => {
			const request = store.put(list);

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

export const getTasksByListId = async (listId: string): Promise<Task[]> => {
	const database = await initDB();

	return new Promise((resolve, reject) => {
		const transaction = database.transaction([TASKS_STORE], "readonly");
		const store = transaction.objectStore(TASKS_STORE);
		const index = store.index("listId");
		const request = index.getAll(listId);

		request.onerror = () => reject(request.error);
		request.onsuccess = () => resolve(request.result);
	});
};

// Utility function to seed initial data if database is empty
export const seedInitialData = async (): Promise<void> => {
	const lists = await getAllLists();
	if (lists.length > 0) return;

	// Create initial lists
	const workList = await addList({
		name: "Work Projects",
		icon: "briefcase",
		color: "#3b82f6",
		order: 0,
	});

	const personalList = await addList({
		name: "Personal",
		icon: "user",
		color: "#10b981",
		order: 1,
	});

	const shoppingList = await addList({
		name: "Shopping",
		icon: "shopping-cart",
		color: "#f59e0b",
		order: 2,
	});

	// Create initial tasks
	const initialTasks: Omit<Task, "id">[] = [
		{
			title: "Design new landing page",
			description:
				"Create wireframes and mockups for the new product landing page",
			completed: false,
			listId: workList.id,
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
			listId: workList.id,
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
			listId: workList.id,
			assignee: {
				name: "Carol Davis",
				avatar:
					"https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face",
				initials: "CD",
			},
		},
		{
			title: "Buy groceries",
			description: "Milk, bread, eggs, and vegetables",
			completed: false,
			listId: shoppingList.id,
			assignee: {
				name: "Alice Johnson",
				avatar:
					"https://images.unsplash.com/photo-1494790108755-2616b612b786?w=32&h=32&fit=crop&crop=face",
				initials: "AJ",
			},
		},
		{
			title: "Plan weekend trip",
			description: "Research destinations and book accommodations",
			completed: false,
			listId: personalList.id,
			assignee: {
				name: "Bob Smith",
				initials: "BS",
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
	getAllLists,
	addList,
	updateList,
	deleteList,
	getTasksByListId,
	seedInitialData,
};

// Make debug utilities available on window in development
if (typeof window !== "undefined") {
	(window as any).debugDB = debugDB;
}
