import { useState, useEffect } from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Task, List } from "@/types";

export interface TaskModalData {
	title?: string;
	description?: string;
	listId?: string;
	url?: string;
	assignee: {
		name: string;
		avatar?: string;
		initials: string;
	};
}

interface EditTaskModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSave: (data: TaskModalData) => void;
	onCreateTask?: (task: Omit<Task, "id">) => void;
	initialData?: TaskModalData;
	lists?: List[];
	mode?: "edit" | "create";
}

const mockAssignees = [
	{
		name: "Alice Johnson",
		avatar:
			"https://images.unsplash.com/photo-1494790108755-2616b612b786?w=32&h=32&fit=crop&crop=face",
		initials: "AJ",
	},
	{
		name: "Bob Smith",
		initials: "BS",
	},
	{
		name: "Carol Davis",
		avatar:
			"https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face",
		initials: "CD",
	},
	{
		name: "David Wilson",
		initials: "DW",
	},
];

export default function EditTaskModal({
	isOpen,
	onClose,
	onSave,
	onCreateTask,
	initialData,
	lists = [],
	mode = "edit",
}: EditTaskModalProps) {
	const [title, setTitle] = useState(initialData?.title || "");
	const [description, setDescription] = useState(
		initialData?.description || "",
	);
	const [url, setUrl] = useState(initialData?.url || "");
	const [selectedListId, setSelectedListId] = useState(
		initialData?.listId || lists[0]?.id || "",
	);
	const [selectedAssignee, setSelectedAssignee] = useState(
		initialData?.assignee || mockAssignees[0],
	);

	useEffect(() => {
		if (initialData) {
			setTitle(initialData.title || "");
			setDescription(initialData.description || "");
			setUrl(initialData.url || "");
			setSelectedListId(initialData.listId || lists[0]?.id || "");
			setSelectedAssignee(initialData.assignee || mockAssignees[0]);
		} else {
			setTitle("");
			setDescription("");
			setUrl("");
			setSelectedListId(lists[0]?.id || "");
			setSelectedAssignee(mockAssignees[0]);
		}
	}, [initialData, lists]);

	const handleSave = () => {
		if (mode === "create" && onCreateTask) {
			if (!title.trim() || !selectedListId) return;

			onCreateTask({
				title: title.trim(),
				description: description.trim(),
				completed: false,
				listId: selectedListId,
				url: url.trim() || undefined,
				assignee: selectedAssignee,
			});
		} else {
			onSave({
				title: title.trim(),
				description: description.trim(),
				listId: selectedListId,
				url: url.trim() || undefined,
				assignee: selectedAssignee,
			});
		}
		handleClose();
	};

	const handleClose = () => {
		onClose();
	};

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>
						{mode === "create" ? "New Reminder" : "Task Settings"}
					</DialogTitle>
				</DialogHeader>

				<div className="space-y-4">
					{/* Task Title */}
					<div>
						<label
							htmlFor="title"
							className="text-sm font-medium text-gray-700 block mb-2"
						>
							Title
						</label>
						<Input
							id="title"
							value={title}
							onChange={(e) => setTitle(e.target.value)}
							placeholder="Task title..."
							className="w-full"
						/>
					</div>

					{/* Task Description */}
					<div>
						<label
							htmlFor="description"
							className="text-sm font-medium text-gray-700 block mb-2"
						>
							Description (optional)
						</label>
						<Textarea
							id="description"
							value={description}
							onChange={(e) => setDescription(e.target.value)}
							placeholder="Task description..."
							className="w-full"
							rows={3}
						/>
					</div>

					{mode === "create" && (
						<>
							{/* List Selection */}
							<div>
								<label className="text-sm font-medium text-gray-700 block mb-2">
									List
								</label>
								<div className="grid grid-cols-1 gap-2">
									{lists.map((list) => (
										<button
											key={list.id}
											onClick={() => setSelectedListId(list.id)}
											className={cn(
												"flex items-center gap-3 p-3 rounded-lg border text-left hover:bg-gray-50 transition-colors",
												selectedListId === list.id
													? "border-blue-500 bg-blue-50"
													: "border-gray-200",
											)}
										>
											<div
												className="h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0"
												style={{ backgroundColor: list.color }}
											>
												<span className="text-white text-xs">•</span>
											</div>
											<span className="font-medium">{list.name}</span>
										</button>
									))}
								</div>
							</div>
						</>
					)}

					{/* URL Field */}
					<div>
						<label
							htmlFor="url"
							className="text-sm font-medium text-gray-700 block mb-2"
						>
							URL (optional)
						</label>
						<Input
							id="url"
							value={url}
							onChange={(e) => setUrl(e.target.value)}
							placeholder="https://example.com"
							className="w-full"
						/>
						{url && (
							<div className="mt-2">
								<Badge variant="secondary">{url}</Badge>
							</div>
						)}
					</div>

					<div>
						<label className="text-sm font-medium text-gray-700 block mb-2">
							Assignee
						</label>
						<div className="grid grid-cols-2 gap-2">
							{mockAssignees.map((assignee) => (
								<button
									key={assignee.name}
									onClick={() => setSelectedAssignee(assignee)}
									className={`flex items-center gap-2 p-2 rounded-lg border hover:bg-gray-50 transition-colors ${
										selectedAssignee.name === assignee.name
											? "border-blue-500 bg-blue-50"
											: "border-gray-200"
									}`}
								>
									<Avatar className="h-6 w-6">
										<AvatarImage src={assignee.avatar} alt={assignee.name} />
										<AvatarFallback className="text-xs">
											{assignee.initials}
										</AvatarFallback>
									</Avatar>
									<span className="text-sm truncate">{assignee.name}</span>
								</button>
							))}
						</div>
					</div>
				</div>

				<DialogFooter>
					<Button variant="outline" onClick={handleClose}>
						Cancel
					</Button>
					<Button
						onClick={handleSave}
						disabled={mode === "create" && (!title.trim() || !selectedListId)}
					>
						{mode === "create" ? "Create Reminder" : "Save"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
