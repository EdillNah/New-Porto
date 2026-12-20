import heroBatikBaseSrc from "../assets/images/hero-batik-base.webp";
import heroBatikHoverSrc from "../assets/images/hero-batik-hover.webp";

export interface NavItem {
	readonly id: string;
	readonly label: string;
	readonly href: string;
}

export interface ContactLink {
	readonly id: "email" | "github" | "linkedin";
	readonly label: string;
	readonly value: string;
	readonly href: string;
	readonly isPlaceholder: boolean;
}

export interface SocialLink {
	readonly id: "instagram" | "github" | "linkedin";
	readonly label: string;
	readonly value: string;
	readonly href: string;
	readonly isPlaceholder: boolean;
}

export interface HeroVisual {
	readonly src: string;
	readonly silhouetteSrc: string;
	readonly alt: string;
	readonly silhouetteAlt: string;
	readonly width: number;
	readonly height: number;
}

export interface SiteConfig {
	readonly owner: {
		readonly name: string;
		readonly heroFirstName: string;
		readonly heroLastName: string;
		readonly role: string;
		readonly tagline: string;
		readonly bio: string;
		readonly bioSecondary: string;
		readonly quote: {
			readonly text: string;
			readonly author: string;
		};
		readonly location: string;
		readonly availability: string;
	};
	readonly heroVisual: HeroVisual;
	readonly seo: {
		readonly title: string;
		readonly description: string;
	};
	readonly navigation: readonly NavItem[];
	readonly capabilities: readonly {
		readonly id: string;
		readonly title: string;
		readonly description: string;
	}[];
	readonly socials: readonly SocialLink[];
	readonly contacts: readonly ContactLink[];
	readonly deploymentTarget: string;
}

export const SITE_CONFIG: SiteConfig = {
	owner: {
		name: "Aidil Az",
		heroFirstName: "Aidil",
		heroLastName: "Al Qadri Az",
		role: "Computer Engineering Student, Designer, Web Development",
		tagline:
			"Computer Engineering student crafting editorial web interfaces, interactive visuals, and practical full-stack software.",
		bio: "Hello! I'm Muh. Aidil Al Qadri Az, a 19-year-old student passionate about web development and technology.",
		bioSecondary:
			"Despite my young age, I stay committed to learning and sharpening my skills in JavaScript and beyond. I believe it is never too early to start building in the digital world. Every day is a chance to learn something new.",
		quote: {
			text: "Youth is not a barrier. Every line of code I write is a step toward the future I envision.",
			author: "Developer Notto",
		},
		location: "South Sulawesi, Indonesia",
		availability:
			"Open for internships, collaborations, and selected web projects",
	},
	heroVisual: {
		src: heroBatikBaseSrc,
		silhouetteSrc: heroBatikHoverSrc,
		alt: "Portrait of Aidil Az wearing a dark batik shirt holding a blue striped ribbon",
		silhouetteAlt:
			"Illustrated editorial portrait of Aidil Az wearing batik with luminous blue rim light",
		width: 900,
		height: 1200,
	},
	seo: {
		title: "Aidil Az: Computer Engineering, Designer & Web Development",
		description:
			"Personal portfolio of Aidil Az, Computer Engineering Student, Designer, and Web Developer.",
	},
  
	navigation: [
		{ id: "about", label: "About", href: "#about" },
		{ id: "works", label: "Selected Works", href: "#works" },
		{ id: "stack", label: "Stack & Workflow", href: "#stack" },
		{ id: "experience", label: "Experience", href: "#experience" },
		{ id: "contact", label: "Contact", href: "#contact" },
	],
	capabilities: [
		{
			id: "web-development",
			title: "Web Development",
			description:
				"Building structured frontend interfaces and server-side web applications using React, TypeScript, Flask, Laravel, and MySQL.",
		},
		{
			id: "design-uiux",
			title: "Design & Interactive Visuals",
			description:
				"Shaping dark editorial layouts, crisp typography systems, and motion choreography using Tailwind CSS and GSAP.",
		},
		{
			id: "computer-engineering",
			title: "Computer Engineering",
			description:
				"Applying algorithmic thinking, procedural math, and machine learning pipelines across Python, NumPy, and scikit-learn.",
		},
	],
	socials: [
		{
			id: "instagram",
			label: "Instagram",
			value: "aidildn_",
			href: "https://www.instagram.com/aidildn_/",
			isPlaceholder: false,
		},
		{
			id: "github",
			label: "GitHub",
			value: "EdillNah",
			href: "https://github.com/EdillNah",
			isPlaceholder: false,
		},
		{
			id: "linkedin",
			label: "LinkedIn",
			value: "Muh Aidil Al Qadri Az",
			href: "https://www.linkedin.com/in/muh-aidil-al-qadri-az-5648bb412/",
			isPlaceholder: false,
		},
	],
	contacts: [
		{
			id: "email",
			label: "Email",
			value: "aidilazis25@gmail.com",
			href: "mailto:aidilazis25@gmail.com",
			isPlaceholder: false,
		},
		{
			id: "github",
			label: "GitHub",
			value: "EdillNah",
			href: "https://github.com/EdillNah",
			isPlaceholder: false,
		},
		{
			id: "linkedin",
			label: "LinkedIn",
			value: "Muh Aidil Al Qadri Az",
			href: "https://www.linkedin.com/in/muh-aidil-al-qadri-az-5648bb412/",
			isPlaceholder: false,
		},
	],
	deploymentTarget: "Cloudflare Pages",
};
