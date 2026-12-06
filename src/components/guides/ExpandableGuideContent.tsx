
"use client";

import { useState, type ReactNode } from "react";

import styles from "./ExpandableGuideContent.module.scss";

type ExpandableGuideContentProps = {
  preview: ReactNode;
  full: ReactNode;
  truncated: boolean;
};

export default function ExpandableGuideContent({
  preview,
  full,
  truncated,
}: ExpandableGuideContentProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={styles.wrapper}>
      <div>
        {expanded ? full : preview}
      </div>

      {truncated && (
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setExpanded((previous) => !previous)}
          aria-expanded={expanded}
        >
          {expanded ? "Read less ↑" : "Read more ↓"}
        </button>
      )}
    </div>
  );
}
