import type { Action } from 'svelte/action';
import { writable } from 'svelte/store';

export const dragSourceGroupId = writable<string | null>(null);

export function clearDragSourceGroupId() {
	dragSourceGroupId.set(null);
}

export const draggable: Action<HTMLElement, string> = (node, data) => {
	node.draggable = true;
	node.style.cursor = 'grab';

	function handleDragStart(e: DragEvent) {
		if (!e.dataTransfer) return;
		e.dataTransfer.setData('application/json', data);
		e.dataTransfer.effectAllowed = 'move';
		try {
			const parsed = JSON.parse(data);
			if (parsed.groupId) {
				dragSourceGroupId.set(parsed.groupId);
			}
		} catch {
			console.warn('Failed to parse drag data as JSON:', data);
		}
	}

	function handleDragEnd() {
		clearDragSourceGroupId();
	}

	node.addEventListener('dragstart', handleDragStart);
	node.addEventListener('dragend', handleDragEnd);

	return {
		update(newData) {
			data = newData;
		},
		destroy() {
			node.removeEventListener('dragstart', handleDragStart);
			node.removeEventListener('dragend', handleDragEnd);
		}
	};
};

interface DropzoneOptions {
	onDrop: (data: string, e: DragEvent) => void;
	onDragOver?: (e: DragEvent) => void;
	onDragLeave?: (e: DragEvent) => void;
}

export const dropzone: Action<HTMLElement, DropzoneOptions> = (node, options) => {
	function handleDragOver(e: DragEvent) {
		e.preventDefault();
		if (!e.dataTransfer) return;
		e.dataTransfer.dropEffect = 'move';
		options.onDragOver?.(e);
	}

	function handleDragEnter(e: DragEvent) {
		e.preventDefault();
		node.classList.add('droppable');
	}

	function handleDragLeave(e: DragEvent) {
		if (e.relatedTarget instanceof HTMLElement && node.contains(e.relatedTarget)) return;
		node.classList.remove('droppable');
		options.onDragLeave?.(e);
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		node.classList.remove('droppable');
		try {
			if (!e.dataTransfer) return;
			const data = e.dataTransfer.getData('application/json');
			options.onDrop(data, e);
		} finally {
			clearDragSourceGroupId();
		}
	}

	node.addEventListener('dragover', handleDragOver);
	node.addEventListener('dragenter', handleDragEnter);
	node.addEventListener('dragleave', handleDragLeave);
	node.addEventListener('drop', handleDrop);

	return {
		update(newOptions) {
			options = newOptions;
		},
		destroy() {
			node.removeEventListener('dragover', handleDragOver);
			node.removeEventListener('dragenter', handleDragEnter);
			node.removeEventListener('dragleave', handleDragLeave);
			node.removeEventListener('drop', handleDrop);
		}
	};
};
