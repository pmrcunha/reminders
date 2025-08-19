export interface Task {
	id: string;
	title: string;
	description: string;
	completed: boolean;
	listId: string;
	url?: string;
	assignee: {
		name: string;
		avatar?: string;
		initials: string;
	};
}

export interface List {
	id: string;
	name: string;
	icon: string;
	color: string;
	order: number;
}
