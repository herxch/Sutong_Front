import styles from "./Brand.module.css";
import { NavLink } from "react-router-dom";

// Without a `url` the tile is a plain logo, not a link.
const Brand = ({ name, description, logo, url, id }) => {
  const content = (
    <>
      <img
        src={logo}
        alt={`${name} logo`}
        className={styles.logo}
        loading="lazy"
        decoding="async"
      />
      <p className={styles.description}>{description}</p>
    </>
  );

  return (
    <div className={styles.brand}>
      <div className={styles.logoContainer}>
        {url ? (
          <NavLink to={`${url}#${id}`}>{content}</NavLink>
        ) : (
          <div className={styles.tile}>{content}</div>
        )}
      </div>
    </div>
  );
};

export default Brand;
