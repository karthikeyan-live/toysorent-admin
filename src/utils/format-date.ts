/**
 * Formats a Date object as a string in the format "DD MMM YYYY".
 * @param date - A Date object to format
 * @returns A string in the format "DD MMM YYYY" (e.g., "15 Nov 2024"), or "Invalid date" if the date is invalid
 */
export function formatDate(date: Date): string {
  if (!(date instanceof Date) || isNaN(date.getTime())) {
    return "Invalid date"
  }

  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ]

  const day = String(date.getDate()).padStart(2, "0")
  const month = months[date.getMonth()]
  const year = date.getFullYear()

  return `${day} ${month} ${year}`
}
