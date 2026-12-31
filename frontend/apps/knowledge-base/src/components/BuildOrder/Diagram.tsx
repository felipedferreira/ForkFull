import type {ReactNode} from 'react';

import {Background, Controls, Handle, type NodeProps, Position, ReactFlow} from '@xyflow/react';

import {edges, type IssueNode, type LabelNode, nodes} from './plan';
import styles from './styles.module.css';

import '@xyflow/react/style.css';

const ISSUES_URL = 'https://github.com/felipedferreira/ForkFull/issues';

const TONE_TEXT = {done: undefined, active: undefined, next: 'Start here', planned: undefined};

function Issue({data}: NodeProps<IssueNode>): ReactNode {
  const note = TONE_TEXT[data.tone];
  return (
    // "nopan" lets the link be clicked instead of starting a drag.
    <div className={`${styles.issue} ${styles[data.tone]} nopan`}>
      <Handle type="target" id={Position.Left} position={Position.Left} />
      <span>
        <a href={`${ISSUES_URL}/${data.number}`}>#{data.number}</a>
        {note ? <b> · {note}</b> : null}
        {data.tone === 'done' ? (
          <b className={styles.badge}>
            <span aria-hidden="true">✓ </span>Done
          </b>
        ) : null}
        {data.tone === 'active' ? <b className={`${styles.badge} ${styles.activeBadge}`}>In progress</b> : null}
      </span>
      <strong>{data.title}</strong>
      <span>{data.summary}</span>
      <Handle type="source" id={Position.Right} position={Position.Right} />
    </div>
  );
}

function Label({data}: NodeProps<LabelNode>): ReactNode {
  return <div className={styles[data.kind]}>{data.text}</div>;
}

const nodeTypes = {issue: Issue, label: Label};

// Read-only: it can be panned and zoomed, but nothing can be moved or connected.
export default function Diagram(): ReactNode {
  return (
    <ReactFlow
      defaultNodes={nodes}
      defaultEdges={edges}
      nodeTypes={nodeTypes}
      fitView
      fitViewOptions={{padding: 0.02}}
      minZoom={0.2}
      nodesDraggable={false}
      nodesConnectable={false}
      nodesFocusable={false}
      edgesFocusable={false}
      elementsSelectable={false}
      // The mouse wheel scrolls the page; zoom with the buttons or a pinch.
      zoomOnScroll={false}
      preventScrolling={false}
    >
      <Background />
      <Controls position="bottom-center" showInteractive={false} />
    </ReactFlow>
  );
}
