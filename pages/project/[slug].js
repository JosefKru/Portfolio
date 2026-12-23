import { format } from "date-fns";
import { enUS, ru } from "date-fns/locale";
import Head from "next/head";
import Link from "next/link";
import { useContext, useEffect, useRef, useState } from "react";
import {
  FiArrowLeft,
  FiChevronLeft,
  FiChevronRight,
  FiMaximize,
  FiMinimize,
  FiPause,
  FiPlay,
} from "react-icons/fi";
import { Content } from "../../components";
import LanguageSwitcher from "../../components/LanguageSwitcher/LanguageSwitcher";
import { LanguageContext } from "../../contexts/LanguageContext";
import { client, urlFor } from "../../lib/client";
import styles from "./styles.module.scss";

function Photo({ index, items, title, onReady }) {
  const [background, setBackground] = useState(null);
  const [loaded, setLoaded] = useState(null);

  useEffect(() => {
    if (loaded !== index) return;
    const timer = setTimeout(() => setBackground(index), 600);
    return () => clearTimeout(timer);
  }, [loaded, index]);

  return (
    <>
      {background !== null && background !== index && (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={background} src={items[background].asset.url} alt="" />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={index}
        className={background !== null && background !== index ? styles.incoming : undefined}
        data-loaded={loaded === index}
        src={items[index].asset.url}
        alt={title + " · " + (index + 1)}
        onLoad={() => {
          setLoaded(index);
          onReady(index);
        }}
        onError={() => onReady(index)}
      />
    </>
  );
}

function Viewer({ items, title, english }) {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [playing, setPlaying] = useState(items.length > 1);
  const [visible, setVisible] = useState(null);
  const thumb = useRef(null);
  const touch = useRef(null);
  const current = items[index];
  const video = current._type === "file";
  const count = items.length;
  const label = (en, ru) => (english ? en : ru);

  function select(next) {
    setPlaying(false);
    setIndex((next + count) % count);
  }

  useEffect(() => {
    thumb.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [index, expanded]);

  useEffect(() => {
    if (!playing || video || visible !== index) return;
    const next = items[(index + 1) % count];
    if (next._type !== "file") {
      const preload = new Image();
      preload.src = next.asset.url;
    }
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearTimeout(timer);
  }, [playing, video, index, count, visible, items]);

  function handleKey(event) {
    if (event.key === "Escape") setExpanded(false);
    if (event.target.tagName === "VIDEO") return;
    if (event.key === "ArrowLeft") select(index - 1);
    if (event.key === "ArrowRight") select(index + 1);
  }

  return (
    <section
      className={expanded ? styles.expanded : styles.viewer}
      aria-label={label("Gallery", "Галерея")}
      onKeyDown={handleKey}
      tabIndex={0}
    >
      <div
        className={styles.stage}
        onTouchStart={(e) => {
          touch.current = e.touches.length === 1 ? e.touches[0] : null;
        }}
        onTouchMove={(e) => {
          if (e.touches.length > 1) touch.current = null;
        }}
        onTouchEnd={(e) => {
          if (!touch.current || video) return;
          const dx = e.changedTouches[0].clientX - touch.current.clientX;
          const dy = e.changedTouches[0].clientY - touch.current.clientY;
          if (Math.abs(dx) > Math.max(45, Math.abs(dy)))
            select(index + (dx < 0 ? 1 : -1));
        }}
      >
        {video ? (
          <video
            key={index}
            controls
            muted
            autoPlay
            playsInline
            src={current.asset.url}
            onEnded={() => playing && setIndex((index + 1) % count)}
          />
        ) : (
          <Photo key="photos" index={index} items={items} title={title} onReady={setVisible} />
        )}
      </div>
      <div className={styles.tools}>
        {count > 1 && (
          <>
            <button
              aria-label={label("Previous", "Назад")}
              onClick={() => select(index - 1)}
            >
              <FiChevronLeft />
            </button>
            <span aria-live={playing ? "off" : "polite"}>
              {index + 1} / {count}
            </span>
            <button
              aria-label={label("Next", "Вперёд")}
              onClick={() => select(index + 1)}
            >
              <FiChevronRight />
            </button>
            <button
              aria-label={label("Slideshow", "Слайд-шоу")}
              aria-pressed={playing}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <FiPause /> : <FiPlay />}
            </button>
          </>
        )}
        <button
          aria-label={
            expanded
              ? label("Collapse", "Свернуть")
              : label("Expand", "Развернуть")
          }
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <FiMinimize /> : <FiMaximize />}
        </button>
      </div>
      {count > 1 && (
        <div className={styles.strip}>
          {items.map((item, i) => (
            <button
              key={i}
              ref={i === index ? thumb : null}
              aria-current={i === index}
                aria-label={(item._type === "file" ? label("Video ", "Видео ") : label("Slide ", "Слайд ")) + (i + 1)}
              onClick={() => select(i)}
            >
              {item._type === "file" ? (
                  <span className={styles.videoThumb} aria-hidden="true">
                    <video
                      src={item.asset.url + "#t=0.5"}
                      muted
                      playsInline
                      preload="metadata"
                      tabIndex={-1}
                    />
                    <FiPlay fill="currentColor" />
                  </span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={urlFor(item.asset.url)
                    .width(180)
                    .height(110)
                    .fit("crop")
                    .url()}
                  alt=""
                />
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export default function Project({ project, gallery }) {
  const { language, isEnglish, changeLanguage, isInitialized } =
    useContext(LanguageContext);
  if (!isInitialized) return null;
  const title = project.title[language];
  const items =
    gallery
      .find((item) => item._id === project._id)
      ?.imagesGallery?.filter((item) => item.asset?.url) || [];

  return (
    <main className={styles.project}>
      <Head>
        <title>{project.metaTitle || title}</title>
        <base target="_blank" />
      </Head>
      <header className={styles.bar}>
        <Link href="/">
          <a target="_self" aria-label={isEnglish ? "Portfolio" : "Портфолио"}>
            <FiArrowLeft />
          </a>
        </Link>
        <h1>{title}</h1>
        <LanguageSwitcher isEnglish={isEnglish} changeLanguage={changeLanguage} />
      </header>
      <div className={items.length ? styles.workspace : styles.reader}>
        {items.length > 0 && (
          <Viewer
            key={project._id}
            items={items}
            title={title}
            english={isEnglish}
          />
        )}
        <article className={styles.details} tabIndex={0}>
          {project.date && (
            <time dateTime={project.date}>
              {format(new Date(project.date), "dd MMM yyyy", {
                locale: isEnglish ? enUS : ru,
              })}
            </time>
          )}
          <Content className={styles.copy} body={project.body?.[language] || []} />
        </article>
      </div>
    </main>
  );
}

export async function getStaticPaths() {
  const query = `*[_type == "post"] {
        slug {
            current
        }
    }`;

  const projects = await client.fetch(query);

  const paths = projects.map((project) => ({
    params: {
      slug: project.slug.current,
    },
  }));

  return {
    paths,
    fallback: "blocking",
  };
}

export async function getStaticProps({ params: { slug } }) {
  const query_project = `*[_type == "toys" && slug.current == '${slug}'][0]`;
  const query_gallery = `*[_type == "toys"] {
    _id,
    imagesGallery[] {
      _type,
      asset->{url}
    }
  }`;

  const project = await client.fetch(query_project);
  const gallery = await client.fetch(query_gallery);

  if (!project) {
    return {
      notFound: true,
    };
  }

  return {
    props: {
      project,
      gallery,
    },
  };
}
