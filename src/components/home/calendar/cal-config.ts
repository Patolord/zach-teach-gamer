import { getCalApi } from "@calcom/embed-react";
import { useEffect } from "react";

const layout = "month_view" as const;

export const CAL_CONFIG = {
  // Embeds the profile page, where visitors choose an event
  username: "teachergamer",
} as const;

export const getCalConfig = () => ({ layout });

export const getCalUIConfig = () => ({ hideEventTypeDetails: false, layout });

/** Spread on a <button> to open the booking popup. Pair with `useCalEmbed`. */
export const calProps = {
  "data-cal-namespace": CAL_CONFIG.username,
  "data-cal-link": CAL_CONFIG.username,
  "data-cal-config": JSON.stringify(getCalConfig()),
};

/** Loads the Cal.com embed and applies the shared UI settings. */
export function useCalEmbed() {
  useEffect(() => {
    getCalApi({ namespace: CAL_CONFIG.username }).then((cal) =>
      cal("ui", getCalUIConfig()),
    );
  }, []);
}
