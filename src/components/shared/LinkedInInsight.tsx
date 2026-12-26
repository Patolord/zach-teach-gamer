"use client";

import Script from "next/script";
import { useState } from "react";
import { usePathname } from "@/i18n/navigation";

/**
 * The order page's address opens the buyer's downloads, so LinkedIn must not
 * see it. The choice is made once per page load: the script keeps running
 * across in-app navigation, including Back to the order page.
 */
export default function LinkedInInsight() {
  const pathname = usePathname();
  const [isAllowed] = useState(() => pathname !== "/shop/success");

  if (!isAllowed) return null;

  return (
    <>
      <Script id="linkedin-insight-tag" strategy="lazyOnload">
        {`
          _linkedin_partner_id = "9671124";
          window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
          window._linkedin_data_partner_ids.push(_linkedin_partner_id);
          (function(l) {
            if (!l) {
              window.lintrk = function(a, b) {
                window.lintrk.q.push([a, b]);
              };
              window.lintrk.q = [];
            }
            var s = document.getElementsByTagName("script")[0];
            var b = document.createElement("script");
            b.type = "text/javascript";
            b.async = true;
            b.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
            s.parentNode.insertBefore(b, s);
          })(window.lintrk);
        `}
      </Script>
      <noscript>
        {/* biome-ignore lint/performance/noImgElement: tracking pixel inside <noscript>; next/image cannot be used here */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          alt=""
          src="https://px.ads.linkedin.com/collect/?pid=9671124&fmt=gif"
        />
      </noscript>
    </>
  );
}
