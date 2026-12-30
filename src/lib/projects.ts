import type { ImageMetadata } from 'astro';

export interface ProjectData {
	title: string;
	summary: string;
	stack: string[];
	links: { label: string; url: string }[];
}

export interface Project {
	slug: string;
	es: ProjectData;
	en: ProjectData;
	images: ImageMetadata[];
}

/** Projects shown on the site, in order. Each one is a folder in src/project-descriptions. */
const visibleProjects = [
	'Lazuli',
	'SAIF',
	'Tecpoint',
	'LasTejas',
	'GZ Connect',
	'Spiritual Journey',
];

const descriptions = import.meta.glob<string>('../project-descriptions/*/*.md', {
	query: '?raw',
	import: 'default',
	eager: true,
});

const allImages = import.meta.glob<ImageMetadata>('../assets/*/*.{png,jpg,jpeg,webp}', {
	import: 'default',
	eager: true,
});

/** Parses the descripcion.md format: title, summary, "## Stack" and "## Links". */
function parseProjectData(content: string): ProjectData {
	const lines = content.split('\n');
	const stackIndex = lines.findIndex(l => l.includes('## Stack'));
	const linksIndex = lines.findIndex(l => l.includes('## Links'));

	// Entries without a URL ("Privado") are not links, so they are left out.
	const links = (linksIndex === -1 ? [] : lines.slice(linksIndex + 1)).flatMap(l => {
		const match = l.match(/\[(.*)\]\((.*)\)/);
		return match ? [{ label: match[1], url: match[2] }] : [];
	});

	return {
		title: lines[0].replace(/# /g, '').trim(),
		summary: lines[1].trim(),
		stack: stackIndex === -1 ? [] : lines[stackIndex + 1].split(',').map(s => s.trim()),
		links,
	};
}

export const projects: Project[] = visibleProjects.map(slug => ({
	slug,
	es: parseProjectData(descriptions[`../project-descriptions/${slug}/descripcion.md`]),
	en: parseProjectData(descriptions[`../project-descriptions/${slug}/descripcion.en.md`]),
	images: Object.keys(allImages)
		.filter(path => path.startsWith(`../assets/${slug}/`))
		.sort()
		.map(path => allImages[path]),
}));
