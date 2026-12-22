import { useEffect } from 'react';

const SITE = 'Thimira Pathum';

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    if (title) document.title = title === SITE ? `${SITE} | AI/ML & Software Engineering` : `${title} | ${SITE}`;
  }, [title]);
}
