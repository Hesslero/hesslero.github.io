export interface ProjectData {
	title: string;
	summary: string;
	stack: string[];
	links: { label: string; url: string | null }[];
}

/** Parses the descripcion.md format used in src/project-descriptions. */
export function parseProjectData(content: string): ProjectData {
	const lines = content.split('\n');
	const title = lines[0].replace(/# /g, '').trim();
	const summary = lines[1].trim();

	const stackIndex = lines.findIndex(l => l.includes('## Stack'));
	const linksIndex = lines.findIndex(l => l.includes('## Links'));

	const stack = stackIndex !== -1 ? lines[stackIndex + 1].split(',').map(s => s.trim()) : [];
	const linksRaw = linksIndex !== -1 ? lines.slice(linksIndex + 1).filter(l => l.trim()) : [];

	const links = linksRaw.map(l => {
		const match = l.match(/\[(.*)\]\((.*)\)/);
		if (match) return { label: match[1], url: match[2] };
		return { label: l.trim(), url: null };
	});

	return { title, summary, stack, links };
}
