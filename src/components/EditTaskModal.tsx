import { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface TaskModalData {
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
	initialData?: TaskModalData;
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
	initialData,
}: EditTaskModalProps) {
	const [url, setUrl] = useState(initialData?.url || "");
	const [selectedAssignee, setSelectedAssignee] = useState(
		initialData?.assignee || mockAssignees[0],
	);

	const handleSave = () => {
		onSave({
			url: url.trim() || undefined,
			assignee: selectedAssignee,
		});
		onClose();
	};

	const handleClose = () => {
		setUrl(initialData?.url || "");
		setSelectedAssignee(initialData?.assignee || mockAssignees[0]);
		onClose();
	};

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Task Settings</DialogTitle>
				</DialogHeader>

				<div className="space-y-4">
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
					<Button onClick={handleSave}>Save</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
