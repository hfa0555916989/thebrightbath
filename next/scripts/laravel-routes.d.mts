export const ADMIN_PLACEHOLDER: "{ADMIN_PATH}";

export interface ExtractedRoute {
  methods: string[];
  uri: string;
  name: string | null;
  middleware: string[];
}

export function extractRoutes(files: { path: string; src: string }[], entry?: string): ExtractedRoute[];
