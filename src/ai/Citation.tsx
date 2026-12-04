import type { HTMLAttributes, MouseEvent } from "react";
import { cx } from "../internal/cx";

export interface Source {
  readonly id: string;
  /** What the source is, e.g. "Quote from Supplier A". */
  readonly title: string;
  /** Where in the source, e.g. "page 2, line 14". */
  readonly location?: string;
  /** The exact passage the claim rests on. */
  readonly excerpt?: string;
}

export interface CitationLabels {
  /** Builds the accessible name, e.g. "Source 1: Quote from Supplier A, page 2". */
  readonly name: (index: number, source: Source) => string;
}

export const defaultCitationLabels: CitationLabels = {
  name: (index, source) =>
    `Source ${index}: ${source.title}${source.location ? `, ${source.location}` : ""}`,
};

export const sourceAnchorId = (id: string) => `ss-source-${id}`;

export interface CitationProps extends Omit<HTMLAttributes<HTMLAnchorElement>, "children"> {
  readonly index: number;
  readonly source: Source;
  readonly labels?: Partial<CitationLabels>;
}

/**
 * An inline reference from a claim to the passage it came from. It is a real
 * link to the source's anchor, so it works without JavaScript, opens in a new
 * tab and shows up in a screen reader's links list. On activation it also
 * moves focus to the source, because following a same-page link does not
 * move focus in every browser.
 */
export function Citation({ index, source, labels, className, onClick, ...rest }: CitationProps) {
  const name = { ...defaultCitationLabels, ...labels }.name(index, source);
  const target = sourceAnchorId(source.id);
  return (
    <a
      {...rest}
      href={`#${target}`}
      className={cx("ss-citation", className)}
      aria-label={name}
      title={name}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // Let the browser handle "open in new tab" and friends.
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const element = document.getElementById(target);
        if (!element) return;
        event.preventDefault();
        element.focus();
        element.scrollIntoView?.({ block: "nearest" });
      }}
    >
      {index}
    </a>
  );
}

export interface SourceListProps extends Omit<HTMLAttributes<HTMLOListElement>, "children"> {
  readonly sources: readonly Source[];
}

/** The numbered sources a response cites, in citation order. */
export function SourceList({ sources, className, ...rest }: SourceListProps) {
  return (
    <ol {...rest} className={cx("ss-sources", className)}>
      {sources.map((source) => (
        <li key={source.id} id={sourceAnchorId(source.id)} tabIndex={-1} className="ss-sources__item">
          <span className="ss-sources__title">{source.title}</span>
          {source.location ? <span className="ss-sources__location">{source.location}</span> : null}
          {source.excerpt ? (
            <blockquote className="ss-sources__excerpt">
              <p>{source.excerpt}</p>
            </blockquote>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
