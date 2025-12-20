import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  if (typeof date === "string") {
    return date;
  }
  return date.toISOString().split("T")[0];
}

export function getCurrentDate() {
  return new Date().toISOString().split("T")[0];
}
