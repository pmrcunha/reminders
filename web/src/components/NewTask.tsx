import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { GripVertical, Settings } from "lucide-react";
import EditTaskModal, { type TaskModalData } from "./EditTaskModal";
import type { Task } from "@/types";

interface NewTaskProps {
	listId: string;
	onAddTask: (task: Omit<Task, "id">) => void;
}

export default function NewTask({ listId, onAddTask }: NewTaskProps) {
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [taskData, setTaskData] = useState<TaskModalData>({
		assignee: {
			name: "Alice Johnson",
			avatar:
				"https://images.unsplash.com/photo-1494790108755-2616b612b786?w=32&h=32&fit=crop&crop=face",
			initials: "AJ",
		},
	});

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Enter" && !e.shiftKey && title.trim()) {
			e.preventDefault();
			handleAddTask();
		}
	};

	const handleAddTask = () => {
		if (!title.trim()) return;

		const newTask: Omit<Task, "id"> = {
			title: title.trim(),
			description: description.trim(),
			completed: false,
			listId,
			url: taskData.url,
			assignee: taskData.assignee,
		};

		onAddTask(newTask);

		// Reset form
		setTitle("");
		setDescription("");
	};

	const handleModalSave = (data: TaskModalData) => {
		setTaskData(data);
	};

	return (
		<>
			<div className="flex items-center gap-3 p-4 bg-white border border-dashed border-gray-300 rounded-lg hover:border-gray-400 transition-colors">
				<GripVertical className="h-4 w-4 text-gray-300" />

				<Checkbox disabled className="flex-shrink-0 opacity-50" />

				<div className="flex-1 min-w-0 space-y-2">
					<Input
						value={title}
						onChange={(e) => setTitle(e.target.value)}
						onKeyDown={handleKeyDown}
						placeholder="Task title..."
						className="border-0 p-0 h-auto font-medium text-gray-900 placeholder:text-gray-400 focus-visible:ring-0 shadow-none"
					/>

					<Textarea
						value={description}
						onChange={(e) => setDescription(e.target.value)}
						onKeyDown={handleKeyDown}
						placeholder="Task description..."
						className="border-0 p-0 h-auto text-sm text-gray-600 placeholder:text-gray-400 focus-visible:ring-0 shadow-none resize-none"
						rows={1}
					/>

					{taskData.url && <Badge variant="secondary">{taskData.url}</Badge>}
				</div>

				<button
					onClick={() => setIsModalOpen(true)}
					className="h-8 w-8 flex-shrink-0 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
				>
					<Settings className="h-4 w-4 text-gray-600" />
				</button>
			</div>

			<EditTaskModal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				onSave={handleModalSave}
				initialData={taskData}
			/>
		</>
	);
}
