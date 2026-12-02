import { useEffect } from "react";

/**
 * A path of ours that now lives on another site (config/redirects.json).
 * Normally the static page prerender writes for it answers first and the app
 * never loads; this covers anything that reaches the app anyway.
 */
const ExternalRedirect = ({ to, title }) => {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);
  return (
    <p style={{ padding: "4rem", textAlign: "center" }}>
      Taking you to <a href={to}>{title.toLowerCase()}</a>…
    </p>
  );
};

export default ExternalRedirect;
