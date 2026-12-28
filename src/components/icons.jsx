// Familia única de iconos: trazo 1.5, terminaciones redondas, retícula 24px.
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
const Svg = ({ size = 18, children, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>{children}</svg>
)

export const BagIcon = (p) => <Svg size={20} {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></Svg>
export const CloseIcon = (p) => <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>
export const ArrowLeft = (p) => <Svg size={16} {...p}><path d="M15 5l-7 7 7 7" /></Svg>
export const ArrowRight = (p) => <Svg size={16} {...p}><path d="M9 5l7 7-7 7" /></Svg>
export const ArrowUpRight = (p) => <Svg size={16} {...p}><path d="M7 17 17 7M8 7h9v9" /></Svg>
export const CubeIcon = (p) => <Svg size={16} {...p}><path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" /><path d="M4 7.5 12 12l8-4.5M12 12v9" /></Svg>
export const GridIcon = (p) => <Svg size={16} {...p}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></Svg>
export const PlayIcon = (p) => <Svg size={16} {...p}><path d="M8 5.5v13l10.5-6.5L8 5.5Z" /></Svg>
export const PauseIcon = (p) => <Svg size={16} {...p}><path d="M9 6v12M15 6v12" /></Svg>
export const ProjectIcon = (p) => <Svg size={16} {...p}><circle cx="6" cy="12" r="2.2" /><path d="M10 10.5 20 6v12l-10-4.5" /></Svg>
export const PlusIcon = (p) => <Svg size={14} {...p}><path d="M12 5v14M5 12h14" /></Svg>
export const MinusIcon = (p) => <Svg size={14} {...p}><path d="M5 12h14" /></Svg>
export const TrashIcon = (p) => <Svg size={15} {...p}><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" /></Svg>
export const InstagramIcon = (p) => <Svg {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" /></Svg>
export const MailIcon = (p) => <Svg {...p}><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="m4.5 7 7.5 6 7.5-6" /></Svg>
// Marca registrada: se mantiene sólida por legibilidad
export const WhatsAppIcon = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" {...p}><path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5.1 5.2-1.4A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3a8.2 8.2 0 1 1 7 3.9Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
)
