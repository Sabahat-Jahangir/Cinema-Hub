import { site } from "../config/site";

// "2026-10-06T13:00:00.000Z" -> "6:00 pm" (Pakistan time)
const isoTimeFormat = (dateTime) => {
  return new Date(dateTime).toLocaleTimeString(site.locale, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: site.timeZone,
  });
};

export default isoTimeFormat;
