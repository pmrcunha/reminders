import { useState } from "react";
import { cn } from "@/lib/utils";
import {
	GripVertical,
	ChevronRight,
	Briefcase,
	User,
	ShoppingCart,
	List,
	Home,
	Star,
} from "lucide-react";
import type { List as ListType } from "@/types";

interface ListsListProps {
	lists: ListType[];
	selectedListId?: string;
	taskCounts: Record<string, number>;
	onListSelect: (listId: string) => void;
	onListsReorder?: (lists: ListType[]) => void;
	showCarets?: boolean;
}

const iconMap = {
	briefcase: Briefcase,
	user: User,
	"shopping-cart": ShoppingCart,
	list: List,
	home: Home,
	star: Star,
};

export default function ListsList({
	lists,
	selectedListId,
	taskCounts,
	onListSelect,
	onListsReorder,
	showCarets = true,
}: ListsListProps) {
	const [draggedList, setDraggedList] = useState<ListType | null>(null);
	const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

	const handleDragStart = (
		e: React.DragEvent<HTMLDivElement>,
		list: ListType,
	) => {
		setDraggedList(list);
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

		if (!draggedList || !onListsReorder) return;

		const draggedIndex = lists.findIndex((list) => list.id === draggedList.id);
		if (draggedIndex === dropIndex) return;

		const newLists = [...lists];
		const [removed] = newLists.splice(draggedIndex, 1);
		newLists.splice(dropIndex, 0, removed);

		// Update order property
		const reorderedLists = newLists.map((list, index) => ({
			...list,
			order: index,
		}));

		onListsReorder(reorderedLists);
		setDraggedList(null);
		setDragOverIndex(null);
	};

	const handleDragEnd = () => {
		setDraggedList(null);
		setDragOverIndex(null);
	};

	const getIcon = (iconName: string) => {
		const IconComponent = iconMap[iconName as keyof typeof iconMap] || List;
		return IconComponent;
	};

	return (
		<ul className="space-y-1">
			{lists.map((list, index) => {
				const IconComponent = getIcon(list.icon);
				const taskCount = taskCounts[list.id] || 0;
				const isSelected = selectedListId === list.id;

				return (
					<li
						key={list.id}
						draggable={!!onListsReorder}
						onDragStart={(e) => handleDragStart(e, list)}
						onDragOver={(e) => handleDragOver(e, index)}
						onDragLeave={handleDragLeave}
						onDrop={(e) => handleDrop(e, index)}
						onDragEnd={handleDragEnd}
						onClick={() => onListSelect(list.id)}
						onKeyUp={(e) => {
							if (e.key === "Enter") {
								onListSelect(list.id);
							}
						}}
						className={cn(
							"flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all",
							"hover:bg-gray-100 group",
							dragOverIndex === index && "border-2 border-blue-500 bg-blue-50",
							isSelected && "bg-blue-50 border border-blue-200",
							onListsReorder && "cursor-move",
						)}
					>
						{onListsReorder && (
							<GripVertical className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
						)}

						<div
							className="h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0"
							style={{ backgroundColor: list.color }}
						>
							<IconComponent className="h-4 w-4 text-white" />
						</div>

						<div className="flex-1 min-w-0">
							<h3 className="font-medium text-gray-900 truncate">
								{list.name}
							</h3>
						</div>

						<div className="flex items-center gap-2 flex-shrink-0">
							{taskCount > 0 && (
								<span className="text-sm text-gray-500 font-medium">
									{taskCount}
								</span>
							)}
							{showCarets && <ChevronRight className="h-4 w-4 text-gray-400" />}
						</div>
					</li>
				);
			})}
		</ul>
	);
}
