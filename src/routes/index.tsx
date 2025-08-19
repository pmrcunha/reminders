import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import TasksList, { type Task } from "@/components/TasksList";
import NewTask from "@/components/NewTask";
import {
	getAllTasks,
	addTask,
	updateTask,
	updateTaskOrder,
	seedInitialTasks,
} from "@/lib/database";

export const Route = createFileRoute("/")({
	component: App,
});

function App() {
	const [tasks, setTasks] = useState<Task[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// Load tasks from database on component mount
	useEffect(() => {
		const loadTasks = async () => {
			try {
				setLoading(true);
				setError(null);

				// Seed initial data if needed
				await seedInitialTasks();

				// Load all tasks
				const allTasks = await getAllTasks();
				setTasks(allTasks);
			} catch (err) {
				setError(err instanceof Error ? err.message : "Failed to load tasks");
			} finally {
				setLoading(false);
			}
		};

		loadTasks();
	}, []);

	const handleTaskToggle = async (taskId: string) => {
		try {
			const task = tasks.find((t) => t.id === taskId);
			if (!task) return;

			const updatedTask = { ...task, completed: !task.completed };
			await updateTask(updatedTask);

			setTasks((prev) => prev.map((t) => (t.id === taskId ? updatedTask : t)));
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to update task");
		}
	};

	const handleTasksReorder = async (newTasks: Task[]) => {
		try {
			await updateTaskOrder(newTasks);
			setTasks(newTasks);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to reorder tasks");
		}
	};

	const handleAddTask = async (newTask: Omit<Task, "id">) => {
		try {
			const task = await addTask(newTask);
			setTasks((prev) => [...prev, task]);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to add task");
		}
	};

	if (loading) {
		return (
			<div className="min-h-screen bg-gray-50 p-8">
				<div className="max-w-2xl mx-auto">
					<h1 className="text-2xl font-bold text-gray-900 mb-6">Tasks</h1>
					<div className="flex items-center justify-center py-8">
						<div className="text-gray-500">Loading tasks...</div>
					</div>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="min-h-screen bg-gray-50 p-8">
				<div className="max-w-2xl mx-auto">
					<h1 className="text-2xl font-bold text-gray-900 mb-6">Tasks</h1>
					<div className="flex items-center justify-center py-8">
						<div className="text-red-500">Error: {error}</div>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gray-50 p-8">
			<div className="max-w-2xl mx-auto">
				<h1 className="text-2xl font-bold text-gray-900 mb-6">Tasks</h1>
				<div className="space-y-4">
					<NewTask onAddTask={handleAddTask} />
					<TasksList
						tasks={tasks}
						onTaskToggle={handleTaskToggle}
						onTasksReorder={handleTasksReorder}
					/>
				</div>
			</div>
		</div>
	);
}
