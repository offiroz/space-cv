export const STORAGE_KEY = "spacecv_base_resume";

export function saveResume(text: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, text);
}

export function loadResume(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(STORAGE_KEY) ?? "";
}

export function clearResume(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
