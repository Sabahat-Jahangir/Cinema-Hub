import { site } from "../config/site";

// Show times are always displayed in Pakistan time, e.g. "Tue, 6 Oct 2026, 6:00 pm"
export const dateFormat = (date) => {
  return new Date(date).toLocaleString(site.locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: site.timeZone,
  });
};
