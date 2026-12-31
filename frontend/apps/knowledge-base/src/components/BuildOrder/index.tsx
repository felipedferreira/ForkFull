import type {ReactNode} from 'react';

import BrowserOnly from '@docusaurus/BrowserOnly';

import styles from './styles.module.css';

// React Flow measures the page, so it is loaded in the browser only.
export default function BuildOrder(): ReactNode {
  return (
    <section className={styles.frame} aria-label="Account access build order diagram">
      <BrowserOnly fallback={<p>Loading the diagram…</p>}>
        {() => {
          const Diagram = require('./Diagram').default;
          return <Diagram />;
        }}
      </BrowserOnly>
    </section>
  );
}
