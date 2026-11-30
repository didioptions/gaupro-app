import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Normalizes South African phone numbers to international format (+27)
 * Handles formats: 082..., 2782..., +2782...
 */
export function normalizePhoneNumber(phone: string): string {
  if (!phone) return "";
  
  // Remove all non-numeric characters except maybe a leading plus
  let cleaned = phone.replace(/[^\d+]/g, "");
  
  // If it starts with 0, replace with +27
  if (cleaned.startsWith("0")) {
    return "+27" + cleaned.substring(1);
  }
  
  // If it starts with 27 (no plus), add plus
  if (cleaned.startsWith("27") && !cleaned.startsWith("+")) {
    return "+" + cleaned;
  }
  
  // If it's already +27, return as is
  if (cleaned.startsWith("+27")) {
    return cleaned;
  }

  // Fallback for other formats
  return cleaned.startsWith("+") ? cleaned : "+" + cleaned;
}
