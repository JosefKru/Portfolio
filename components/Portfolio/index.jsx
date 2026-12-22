import cl from "classnames";
import Link from "next/link";

import SkeletonImage from "../SkeletonImage";
import Title from "../Title";
import styles from "./index.module.scss";

const Portfolio = ({
  className,
  title,
  coverUrl,
  description,
  slug,
  isEnglish,
  onOpen,
  stack,
}) => {

  const href = `/project/${encodeURIComponent(slug.current)}`;
  function open(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    onOpen(event);
  }
  return (
    <Link
      href={href}
      className={cl(className, styles.project)}
    >
      <a className={styles.projectLink} onClick={open}>
        <div className={styles.projectImage}>
          {coverUrl && <SkeletonImage src={coverUrl} layout="fill" objectFit="contain"
            alt={isEnglish ? title.en : title.ru} />}
        </div>
        <Title type="small" className={styles.projectTitle}>
          {isEnglish ? title.en : title.ru}
        </Title>
        <div className={styles.projectContent}>
          <p className={styles.projectDescription}>
            {isEnglish ? description.en : description.ru}
          </p>
          {stack && <strong>{stack}</strong>}
        </div>
      </a>
    </Link>
  );
};

export default Portfolio;
