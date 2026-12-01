import { useMemo, useState } from "react";
import { ResponsiveContainer, Sankey, Tooltip } from "recharts";

// Colors follow the reference picture: green = progress, grey = no reply, red = rejected.
const NODE_COLORS = {
  root: "#00a300",
  source: "#00a300",
  stage: "#00a300",
  "no-reply": "#6e6e6e",
  rejected: "#b30000",
  pending: "#d9a400",
};

const LINK_COLORS = {
  "no-reply": "#9b9b9b",
  rejected: "#d35c5c",
  pending: "#e8c26a",
  default: "#4cc94c",
};

const SINK_KINDS = new Set(["no-reply", "rejected", "pending"]);

const nodeColor = (kind) => NODE_COLORS[kind] ?? NODE_COLORS.stage;
const linkColor = (kind) => LINK_COLORS[kind] ?? LINK_COLORS.default;

// Backend format ({id, label, kind} + links by id)  ->  Recharts format (links by index).
export function toRechartsData(sankey) {
  const index = new Map(sankey.nodes.map((n, i) => [n.id, i]));
  return {
    nodes: sankey.nodes.map((n) => ({ name: n.label, kind: n.kind })),
    links: sankey.links.map((l) => ({
      source: index.get(l.source),
      target: index.get(l.target),
      value: l.value,
    })),
  };
}

function SankeyNode({ x, y, width, height, payload }) {
  // Outcome nodes sit in the last column: label goes to their right, all others to their left.
  const isSink = SINK_KINDS.has(payload.kind);
  const label = payload.name;
  const count = String(payload.value ?? "");
  const textWidth = Math.max(label.length * 7.4, count.length * 7.4) + 10;
  const labelX = isSink ? x + width + 6 : x - 6 - textWidth;
  const labelY = y + height / 2 - 18;

  return (
    <g>
      <rect x={x} y={y} width={width} height={Math.max(height, 1)} fill={nodeColor(payload.kind)} />
      {/* semi-transparent plate behind the text, like in the reference image */}
      <rect
        x={labelX}
        y={labelY}
        width={textWidth}
        height={36}
        rx={3}
        fill="#fff"
        fillOpacity={0.72}
      />
      <text
        x={labelX + 5}
        y={labelY + 15}
        fontSize={13}
        fontWeight={700}
        fill="#111"
      >
        {label}
      </text>
      <text x={labelX + 5} y={labelY + 30} fontSize={13} fill="#111">
        {count}
      </text>
    </g>
  );
}

export default function SankeyChart({ sankey, height = 620 }) {
  const [hovered, setHovered] = useState(null);
  const data = useMemo(() => toRechartsData(sankey), [sankey]);

  // Needs the closure over `hovered`, so it is created inline.
  const renderLink = (props) => {
    const {
      sourceX, targetX, sourceY, targetY,
      sourceControlX, targetControlX, linkWidth, index, payload,
    } = props;
    const color = linkColor(payload.target.kind);
    const dimmed = hovered !== null && hovered !== index;
    return (
      <path
        d={`M${sourceX},${sourceY} C${sourceControlX},${sourceY} ${targetControlX},${targetY} ${targetX},${targetY}`}
        fill="none"
        stroke={color}
        strokeWidth={Math.max(linkWidth, 1)}
        strokeOpacity={dimmed ? 0.12 : hovered === index ? 0.85 : 0.5}
        onMouseEnter={() => setHovered(index)}
        onMouseLeave={() => setHovered(null)}
      />
    );
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <Sankey
        data={data}
        node={SankeyNode}
        link={renderLink}
        nodeWidth={14}
        nodePadding={22}
        linkCurvature={0.5}
        iterations={64}
        margin={{ top: 10, right: 110, bottom: 20, left: 130 }}
      >
        <Tooltip />
      </Sankey>
    </ResponsiveContainer>
  );
}
