"use client";

import Cal from "@calcom/embed-react";
import { CAL_CONFIG, getCalConfig, useCalEmbed } from "./cal-config";

export default function Calendar() {
  useCalEmbed();

  return (
    <Cal
      namespace={CAL_CONFIG.username}
      calLink={CAL_CONFIG.username}
      style={{ width: "100%", height: "100%", overflow: "scroll" }}
      config={getCalConfig()}
    />
  );
}
