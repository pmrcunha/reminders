import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import TasksList, { type Task } from "@/components/TasksList";
import NewTask from "@/components/NewTask";

export const Route = createFileRoute("/")({
	component: App,
});

const mockTasks: Task[] = [
	{
		id: "1",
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
		id: "2",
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
		id: "3",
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

function App() {
	const [tasks, setTasks] = useState<Task[]>(mockTasks);

	const handleTaskToggle = (taskId: string) => {
		setTasks((prev) =>
			prev.map((task) =>
				task.id === taskId ? { ...task, completed: !task.completed } : task,
			),
		);
	};

	const handleTasksReorder = (newTasks: Task[]) => {
		setTasks(newTasks);
	};

	const handleAddTask = (newTask: Omit<Task, "id">) => {
		const task: Task = {
			...newTask,
			id: Date.now().toString(),
		};
		setTasks((prev) => [...prev, task]);
	};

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
