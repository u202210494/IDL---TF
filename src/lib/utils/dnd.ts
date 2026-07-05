import type { Action } from 'svelte/action';

export const draggable: Action<HTMLElement, string> = (node, data) => {
	node.draggable = true;
	node.style.cursor = 'grab';

	function handleDragStart(e: DragEvent) {
		if (!e.dataTransfer) return;
		e.dataTransfer.setData('application/json', data);
		e.dataTransfer.effectAllowed = 'move';
	}

	node.addEventListener('dragstart', handleDragStart);

	return {
		update(newData) {
			data = newData;
		},
		destroy() {
			node.removeEventListener('dragstart', handleDragStart);
		}
	};
};

interface DropzoneOptions {
	onDrop: (data: string, e: DragEvent) => void;
}

export const dropzone: Action<HTMLElement, DropzoneOptions> = (node, options) => {
	function handleDragOver(e: DragEvent) {
		e.preventDefault();
		if (!e.dataTransfer) return;
		e.dataTransfer.dropEffect = 'move';
	}

	function handleDragEnter(e: DragEvent) {
		e.preventDefault();
		node.classList.add('droppable');
	}

	function handleDragLeave(e: DragEvent) {
		if (e.relatedTarget instanceof HTMLElement && node.contains(e.relatedTarget)) return;
		node.classList.remove('droppable');
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		node.classList.remove('droppable');
		if (!e.dataTransfer) return;
		const data = e.dataTransfer.getData('application/json');
		options.onDrop(data, e);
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
