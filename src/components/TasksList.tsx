import { useState } from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { GripVertical } from "lucide-react";

export interface Task {
	id: string;
	title: string;
	description: string;
	completed: boolean;
	url?: string;
	assignee: {
		name: string;
		avatar?: string;
		initials: string;
	};
}

interface TasksListProps {
	tasks: Task[];
	onTaskToggle?: (taskId: string) => void;
	onTasksReorder?: (tasks: Task[]) => void;
}

export default function TasksList({
	tasks,
	onTaskToggle,
	onTasksReorder,
}: TasksListProps) {
	const [draggedTask, setDraggedTask] = useState<Task | null>(null);
	const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

	const handleDragStart = (e: React.DragEvent<HTMLDivElement>, task: Task) => {
		setDraggedTask(task);
		e.dataTransfer.effectAllowed = "move";
	};

	const handleDragOver = (
		e: React.DragEvent<HTMLDivElement>,
		index: number,
	) => {
		e.preventDefault();
		e.dataTransfer.dropEffect = "move";
		setDragOverIndex(index);
	};

	const handleDragLeave = () => {
		setDragOverIndex(null);
	};

	const handleDrop = (
		e: React.DragEvent<HTMLDivElement>,
		dropIndex: number,
	) => {
		e.preventDefault();

		if (!draggedTask) return;

		const draggedIndex = tasks.findIndex((task) => task.id === draggedTask.id);
		if (draggedIndex === dropIndex) return;

		const newTasks = [...tasks];
		const [removed] = newTasks.splice(draggedIndex, 1);
		newTasks.splice(dropIndex, 0, removed);

		onTasksReorder?.(newTasks);
		setDraggedTask(null);
		setDragOverIndex(null);
	};

	const handleDragEnd = () => {
		setDraggedTask(null);
		setDragOverIndex(null);
	};

	return (
		<div className="space-y-2">
			{tasks.map((task, index) => (
				<div
					key={task.id}
					draggable
					onDragStart={(e) => handleDragStart(e, task)}
					onDragOver={(e) => handleDragOver(e, index)}
					onDragLeave={handleDragLeave}
					onDrop={(e) => handleDrop(e, index)}
					onDragEnd={handleDragEnd}
					className={cn(
						"flex items-center gap-3 p-4 bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-move",
						dragOverIndex === index && "border-blue-500 bg-blue-50",
						task.completed && "opacity-60",
					)}
				>
					<GripVertical className="h-4 w-4 text-gray-400" />

					<Checkbox
						checked={task.completed}
						onCheckedChange={() => onTaskToggle?.(task.id)}
						className="flex-shrink-0"
					/>

					<div className="flex-1 min-w-0">
						<h3
							className={cn(
								"font-medium text-gray-900 truncate",
								task.completed && "line-through text-gray-500",
							)}
						>
							{task.title}
						</h3>
						<p
							className={cn(
								"text-sm text-gray-600 mt-1",
								task.completed && "line-through text-gray-400",
							)}
						>
							{task.description}
						</p>
						{task.url && (
							<Badge variant="secondary" className="mt-2">
								{task.url}
							</Badge>
						)}
					</div>

					<Avatar className="h-8 w-8 flex-shrink-0">
						<AvatarImage src={task.assignee.avatar} alt={task.assignee.name} />
						<AvatarFallback className="text-xs">
							{task.assignee.initials}
						</AvatarFallback>
					</Avatar>
				</div>
			))}
		</div>
	);
}
