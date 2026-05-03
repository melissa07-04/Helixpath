/// <reference types="vite/client" />

// Allow importing CSS files
declare module '*.css' {
  const content: string;
  export default content;
}

// Optional: Also allow other common assets
declare module '*.scss' { const content: string; export default content; }
declare module '*.sass' { const content: string; export default content; }
declare module '*.png' { const content: string; export default content; }
declare module '*.jpg' { const content: string; export default content; }
declare module '*.svg' { const content: React.FC<React.SVGProps<SVGSVGElement>>; export default content; }