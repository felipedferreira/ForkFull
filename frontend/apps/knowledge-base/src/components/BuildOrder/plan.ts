// The account access build order. Positions are in diagram pixels.
// Keep it in step with docs/planning/account-access.mdx.

import {type Edge, MarkerType, type Node, Position} from '@xyflow/react';

export type IssueData = {
  number: number;
  title: string;
  summary: string;
  tone: 'done' | 'next' | 'planned';
};

export type LabelData = {text: string; kind: 'phase' | 'wave'};

export type IssueNode = Node<IssueData, 'issue'>;
export type LabelNode = Node<LabelData, 'label'>;

const issue = (id: number, x: number, y: number, title: string, summary: string, rest: Partial<IssueNode> = {}, tone: IssueData['tone'] = 'planned'): IssueNode => ({
  id: String(id),
  type: 'issue',
  position: {x, y},
  width: 224,
  height: 168,
  data: {number: id, title, summary, tone},
  ...rest,
});

const label = (id: string, x: number, y: number, width: number, height: number, text: string, kind: LabelData['kind']): LabelNode => ({
  id,
  type: 'label',
  position: {x, y},
  width,
  height,
  // Behind the issues and the arrows.
  zIndex: -1,
  data: {text, kind},
});

export const nodes: (IssueNode | LabelNode)[] = [
  label('phase-0', 0, 0, 256, 464, 'Phase 0 · Screens', 'phase'),
  label('phase-1', 272, 0, 1072, 464, 'Phase 1 · Account access, one PR per slice', 'phase'),
  label('phase-2', 0, 512, 528, 240, 'Phase 2 · Later, not scheduled', 'phase'),
  label('alongside', 816, 512, 528, 240, 'Alongside · can start now', 'phase'),
  label('wave-done', 16, 48, 224, 32, 'Done', 'wave'),
  label('wave-1', 288, 48, 224, 32, 'Wave 1', 'wave'),
  label('wave-2', 560, 48, 224, 32, 'Wave 2', 'wave'),
  label('wave-3', 832, 48, 224, 32, 'Wave 3 · parallel', 'wave'),
  label('wave-4', 1104, 48, 224, 32, 'Wave 4', 'wave'),
  issue(9, 16, 188, 'Sign-in screens', 'Closed. PRs #10 and #13. Nothing is connected to a backend yet.', {}, 'done'),
  issue(12, 288, 188, 'Slice 1 · Identity', 'User store, password rules, lockout. Decide who stores names and cuisines.', {}, 'next'),
  issue(2, 560, 188, 'Slice 2 · Register', 'Create account, username check and the optional profile.'),
  issue(3, 832, 96, 'Slice 3 · Sign in and out', 'Cookie sessions, lockout, rate limits.'),
  issue(4, 832, 280, 'Slice 4 · Email', 'Verification and password recovery.'),
  issue(7, 1104, 188, 'Slice 5 · Wire the UI', 'Real API calls. Each screen can land with its endpoint.'),
  issue(5, 16, 560, 'Token server (parked)', 'Only if a mobile app or third-party client needs tokens.'),
  issue(6, 288, 560, 'Social login and MFA', 'Sign in with another provider; optional second factor.'),
  issue(11, 832, 560, 'Check the screens and fill gaps', 'Browser, screen reader and zoom checks. Build “Set a new password”.'),
];

const ARROW_COLOR = 'var(--ifm-color-emphasis-700)';

const arrow = (source: number, target: number, rest: Partial<Edge> = {}): Edge => ({
  id: `${source}-${target}`,
  source: String(source),
  target: String(target),
  sourceHandle: Position.Right,
  targetHandle: Position.Left,
  type: 'smoothstep',
  markerEnd: {type: MarkerType.ArrowClosed, color: ARROW_COLOR},
  ...rest,
});

export const edges: Edge[] = [
  arrow(9, 12),
  arrow(12, 2),
  arrow(2, 3),
  arrow(2, 4),
  arrow(3, 7),
  arrow(4, 7),
  arrow(11, 4, {
    sourceHandle: Position.Top,
    targetHandle: Position.Bottom,
    label: 'reset screen',
    style: {strokeDasharray: '6 6'},
  }),
];
