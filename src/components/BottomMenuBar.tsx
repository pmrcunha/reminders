import { Plus, List } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BottomMenuBarProps {
	onAddList: () => void;
	onAddReminder: () => void;
}

export default function BottomMenuBar({
	onAddList,
	onAddReminder,
}: BottomMenuBarProps) {
	return (
		<div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 safe-area-pb">
			<div className="flex justify-center gap-4 max-w-md mx-auto">
				<Button
					onClick={onAddList}
					variant="outline"
					className="flex-1 flex items-center gap-2 h-12"
				>
					<List className="h-5 w-5" />
					Add List
				</Button>

				<Button
					onClick={onAddReminder}
					className="flex-1 flex items-center gap-2 h-12"
				>
					<Plus className="h-5 w-5" />
					Add Reminder
				</Button>
			</div>
		</div>
	);
}
