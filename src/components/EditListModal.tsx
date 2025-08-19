import { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
	Briefcase,
	User,
	ShoppingCart,
	List,
	Home,
	Star,
	Heart,
	Calendar,
	Target,
	Coffee,
	BookOpen,
	Camera,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { List as ListType } from "@/types";

interface EditListModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSave: (data: Omit<ListType, "id" | "order">) => void;
	initialData?: ListType;
}

const availableIcons = [
	{ name: "briefcase", icon: Briefcase, label: "Work" },
	{ name: "user", icon: User, label: "Personal" },
	{ name: "shopping-cart", icon: ShoppingCart, label: "Shopping" },
	{ name: "list", icon: List, label: "Tasks" },
	{ name: "home", icon: Home, label: "Home" },
	{ name: "star", icon: Star, label: "Important" },
	{ name: "heart", icon: Heart, label: "Health" },
	{ name: "calendar", icon: Calendar, label: "Events" },
	{ name: "target", icon: Target, label: "Goals" },
	{ name: "coffee", icon: Coffee, label: "Leisure" },
	{ name: "book-open", icon: BookOpen, label: "Learning" },
	{ name: "camera", icon: Camera, label: "Creative" },
];

const availableColors = [
	"#3b82f6", // blue
	"#10b981", // emerald
	"#f59e0b", // amber
	"#ef4444", // red
	"#8b5cf6", // violet
	"#06b6d4", // cyan
	"#84cc16", // lime
	"#f97316", // orange
	"#ec4899", // pink
	"#6b7280", // gray
	"#14b8a6", // teal
	"#a855f7", // purple
];

export default function EditListModal({
	isOpen,
	onClose,
	onSave,
	initialData,
}: EditListModalProps) {
	const [name, setName] = useState(initialData?.name || "");
	const [selectedIcon, setSelectedIcon] = useState(initialData?.icon || "list");
	const [selectedColor, setSelectedColor] = useState(
		initialData?.color || "#3b82f6",
	);

	const handleSave = () => {
		if (!name.trim()) return;

		onSave({
			name: name.trim(),
			icon: selectedIcon,
			color: selectedColor,
		});

		handleClose();
	};

	const handleClose = () => {
		setName(initialData?.name || "");
		setSelectedIcon(initialData?.icon || "list");
		setSelectedColor(initialData?.color || "#3b82f6");
		onClose();
	};

	const selectedIconData = availableIcons.find(
		(icon) => icon.name === selectedIcon,
	);
	const SelectedIconComponent = selectedIconData?.icon || List;

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>
						{initialData ? "Edit List" : "Create New List"}
					</DialogTitle>
				</DialogHeader>

				<div className="space-y-6">
					{/* List Name */}
					<div>
						<label
							htmlFor="listName"
							className="text-sm font-medium text-gray-700 block mb-2"
						>
							List Name
						</label>
						<Input
							id="listName"
							value={name}
							onChange={(e) => setName(e.target.value)}
							placeholder="Enter list name..."
							className="w-full"
						/>
					</div>

					{/* Icon Selection */}
					<div>
						<label className="text-sm font-medium text-gray-700 block mb-3">
							Icon
						</label>
						<div className="grid grid-cols-4 gap-2">
							{availableIcons.map((iconData) => {
								const IconComponent = iconData.icon;
								const isSelected = selectedIcon === iconData.name;

								return (
									<button
										key={iconData.name}
										onClick={() => setSelectedIcon(iconData.name)}
										className={cn(
											"flex flex-col items-center gap-1 p-3 rounded-lg border transition-colors",
											isSelected
												? "border-blue-500 bg-blue-50"
												: "border-gray-200 hover:border-gray-300 hover:bg-gray-50",
										)}
									>
										<IconComponent className="h-5 w-5" />
										<span className="text-xs text-gray-600">
											{iconData.label}
										</span>
									</button>
								);
							})}
						</div>
					</div>

					{/* Color Selection */}
					<div>
						<label className="text-sm font-medium text-gray-700 block mb-3">
							Color
						</label>
						<div className="grid grid-cols-6 gap-2">
							{availableColors.map((color) => (
								<button
									key={color}
									onClick={() => setSelectedColor(color)}
									className={cn(
										"w-10 h-10 rounded-full border-2 transition-all",
										selectedColor === color
											? "border-gray-400 scale-110"
											: "border-gray-200 hover:border-gray-300",
									)}
									style={{ backgroundColor: color }}
								/>
							))}
						</div>
					</div>

					{/* Preview */}
					<div>
						<label className="text-sm font-medium text-gray-700 block mb-2">
							Preview
						</label>
						<div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
							<div
								className="h-10 w-10 rounded-full flex items-center justify-center"
								style={{ backgroundColor: selectedColor }}
							>
								<SelectedIconComponent className="h-5 w-5 text-white" />
							</div>
							<span className="font-medium text-gray-900">
								{name || "List Name"}
							</span>
						</div>
					</div>
				</div>

				<DialogFooter>
					<Button variant="outline" onClick={handleClose}>
						Cancel
					</Button>
					<Button onClick={handleSave} disabled={!name.trim()}>
						{initialData ? "Save Changes" : "Create List"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
