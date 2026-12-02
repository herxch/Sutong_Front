import { useEffect } from "react";

/**
 * A path of ours that now lives on another site (config/redirects.json).
 *
 * The forward has to happen here, in the app. Amplify's rewrite rule answers
 * every extension-less path outside /brochures/ and /warranty/ with
 * index.html before any file of that name is looked at, so a static page
 * written for the path would never be served.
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
