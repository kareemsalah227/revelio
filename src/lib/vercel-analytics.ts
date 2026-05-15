import type { BeforeSendEvent } from "@vercel/analytics/react";

const ANALYTICS_DISABLE_KEY = "va-disable";

export const analyticsOptOutKey = ANALYTICS_DISABLE_KEY;

export const beforeSendAnalytics = (event: BeforeSendEvent) => {
  if (typeof window !== "undefined" && localStorage.getItem(ANALYTICS_DISABLE_KEY)) {
    return null;
  }

  try {
    const url = new URL(event.url);
    url.search = "";

    return {
      ...event,
      url: url.toString(),
    };
  } catch {
    return event;
  }
};
