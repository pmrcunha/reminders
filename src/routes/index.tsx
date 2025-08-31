import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import TasksList from "@/components/TasksList";
import NewTask from "@/components/NewTask";
import ListsList from "@/components/ListsList";
import BottomMenuBar from "@/components/BottomMenuBar";
import EditTaskModal from "@/components/EditTaskModal";
import EditListModal from "@/components/EditListModal";
import type { Task, List } from "@/types";
import {
	getAllTasks,
	getAllLists,
	addTask,
	addList,
	updateTask,
	updateTaskOrder,
	updateListsOrder,
	seedInitialData,
} from "@/lib/database";

export const Route = createFileRoute("/")({
	component: App,
});

function App() {
	const [lists, setLists] = useState<List[]>([]);
	const [tasks, setTasks] = useState<Task[]>([]);
	const [selectedListId, setSelectedListId] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// Modal states
	const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
	const [isListModalOpen, setIsListModalOpen] = useState(false);
	const [isEditTaskModalOpen, setIsEditTaskModalOpen] = useState(false);
	const [selectedTaskForEdit, setSelectedTaskForEdit] = useState<Task | null>(
		null,
	);

	// Load data from database on component mount
	useEffect(() => {
		const loadData = async () => {
			try {
				setLoading(true);
				setError(null);

				// Seed initial data if needed
				await seedInitialData();

				// Load lists and tasks
				const [allLists, allTasks] = await Promise.all([
					getAllLists(),
					getAllTasks(),
				]);

				setLists(allLists);
				setTasks(allTasks);

				// Select first list by default
				if (allLists.length > 0 && !selectedListId) {
					setSelectedListId(allLists[0].id);
				}
			} catch (err) {
				setError(err instanceof Error ? err.message : "Failed to load data");
			} finally {
				setLoading(false);
			}
		};

		loadData();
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
			setTasks((prev) => {
				const otherTasks = prev.filter(
					(t) => !newTasks.find((nt) => nt.id === t.id),
				);
				return [...otherTasks, ...newTasks];
			});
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

	const handleListsReorder = async (newLists: List[]) => {
		try {
			await updateListsOrder(newLists);
			setLists(newLists);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to reorder lists");
		}
	};

	const handleAddList = async (listData: Omit<List, "id" | "order">) => {
		try {
			const newList = await addList({
				...listData,
				order: lists.length,
			});
			setLists((prev) => [...prev, newList]);

			// Select the new list if no list is selected
			if (!selectedListId) {
				setSelectedListId(newList.id);
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to add list");
		}
	};

	const handleCreateTask = async (taskData: Omit<Task, "id">) => {
		try {
			const task = await addTask(taskData);
			setTasks((prev) => [...prev, task]);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to create task");
		}
	};

	const handleTaskEdit = (task: Task) => {
		setSelectedTaskForEdit(task);
		setIsEditTaskModalOpen(true);
	};

	const handleUpdateTask = async (taskModalData: any) => {
		if (!selectedTaskForEdit) return;

		try {
			const updatedTask: Task = {
				...selectedTaskForEdit,
				title: taskModalData.title,
				description: taskModalData.description,
				url: taskModalData.url,
				assignee: taskModalData.assignee,
			};

			await updateTask(updatedTask);
			setTasks((prev) =>
				prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)),
			);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to update task");
		}
	};

	// Get tasks for selected list
	const selectedListTasks = selectedListId
		? tasks.filter((task) => task.listId === selectedListId)
		: [];

	// Calculate task counts per list
	const taskCounts = lists.reduce(
		(counts, list) => {
			counts[list.id] = tasks.filter((task) => task.listId === list.id).length;
			return counts;
		},
		{} as Record<string, number>,
	);

	const selectedList = lists.find((list) => list.id === selectedListId);

	if (loading) {
		return (
			<div className="min-h-screen bg-gray-50 p-4">
				<div className="flex items-center justify-center h-64">
					<div className="text-gray-500">Loading...</div>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="min-h-screen bg-gray-50 p-4">
				<div className="flex items-center justify-center h-64">
					<div className="text-red-500">Error: {error}</div>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gray-50 pb-20">
			<div className="flex min-h-screen pb-20">
				{/* Sidebar - Hidden on mobile */}
				<div className="hidden md:block w-80 bg-white border-r border-gray-200 p-6 min-h-screen pb-20">
					<h1 className="text-xl font-bold text-gray-900 mb-6">Lists</h1>
					<ListsList
						lists={lists}
						selectedListId={selectedListId || undefined}
						taskCounts={taskCounts}
						onListSelect={setSelectedListId}
						onListsReorder={handleListsReorder}
						showCarets={false}
					/>
				</div>

				{/* Main content */}
				<div className="flex-1 p-6 min-h-screen pb-20">
					{selectedList ? (
						<>
							<div className="flex items-center gap-4 mb-6">
								{/* Mobile lists button */}
								<button
									type="button"
									className="md:hidden p-2 rounded-lg bg-white border border-gray-200"
								>
									Lists
								</button>
								<h1 className="text-2xl font-bold text-gray-900">
									{selectedList.name}
								</h1>
							</div>
							<div className="space-y-4 max-w-2xl">
								<NewTask listId={selectedListId!} onAddTask={handleAddTask} />
								<TasksList
									tasks={selectedListTasks}
									onTaskToggle={handleTaskToggle}
									onTasksReorder={handleTasksReorder}
									onTaskEdit={handleTaskEdit}
								/>
							</div>
						</>
					) : (
						<div className="flex items-center justify-center h-64">
							<div className="text-gray-500">Select a list to view tasks</div>
						</div>
					)}
				</div>
			</div>

			{/* Bottom Menu Bar */}
			<BottomMenuBar
				onAddList={() => setIsListModalOpen(true)}
				onAddReminder={() => setIsTaskModalOpen(true)}
			/>

			{/* Modals */}
			<EditListModal
				isOpen={isListModalOpen}
				onClose={() => setIsListModalOpen(false)}
				onSave={handleAddList}
			/>

			<EditTaskModal
				isOpen={isTaskModalOpen}
				onClose={() => setIsTaskModalOpen(false)}
				onSave={() => {}} // Not used in create mode
				onCreateTask={handleCreateTask}
				lists={lists}
				mode="create"
			/>

			<EditTaskModal
				isOpen={isEditTaskModalOpen}
				onClose={() => {
					setIsEditTaskModalOpen(false);
					setSelectedTaskForEdit(null);
				}}
				onSave={handleUpdateTask}
				initialData={
					selectedTaskForEdit
						? {
								title: selectedTaskForEdit.title,
								description: selectedTaskForEdit.description,
								url: selectedTaskForEdit.url,
								listId: selectedTaskForEdit.listId,
								assignee: selectedTaskForEdit.assignee,
							}
						: undefined
				}
				lists={lists}
				mode="edit"
			/>
		</div>
	);
}
