'use client';

import React, { useMemo } from 'react';
import { BODY_SYSTEMS } from '@/lib/bodySystems';
import { ORGAN_CATALOG } from '@/lib/anatomyCatalog';
import { OrganId } from '@/types/svastha';

export interface ProjectedOrganAnchor {
  organId: OrganId;
  x: number; // pixel x inside canvas container
  y: number; // pixel y inside canvas container
  inFront: boolean;
}

interface AnatomicalLabelsOverlayProps {
  anchors: ProjectedOrganAnchor[];
  containerWidth: number;
  containerHeight: number;
  selectedOrgan: OrganId | null;
  hoveredOrgan: OrganId | null;
  onSelectOrgan: (id: OrganId) => void;
  onHoverOrgan: (id: OrganId | null) => void;
  visible: boolean;
}

interface PlacedLabel {
  organId: OrganId;
  label: string;
  color: string;
  side: 'left' | 'right';
  anchorX: number;
  anchorY: number;
  labelY: number;
}

function resolveVerticalCollisions(
  items: PlacedLabel[],
  minTop: number,
  maxBottom: number,
  minGap: number
): PlacedLabel[] {
  if (items.length === 0) return items;
  const sorted = [...items].sort((a, b) => a.anchorY - b.anchorY);
  const gap = Math.min(minGap, Math.max(20, (maxBottom - minTop) / Math.max(sorted.length, 1)));

  // Forward pass: push down overlaps
  for (let i = 0; i < sorted.length; i++) {
    const prevY = i === 0 ? minTop - gap : sorted[i - 1].labelY;
    sorted[i].labelY = Math.max(sorted[i].anchorY, prevY + gap, minTop);
  }

  // Backward pass: pull back up if overflowed bottom
  const lastIdx = sorted.length - 1;
  if (sorted[lastIdx].labelY > maxBottom) {
    sorted[lastIdx].labelY = maxBottom;
    for (let i = lastIdx - 1; i >= 0; i--) {
      sorted[i].labelY = Math.min(sorted[i].labelY, sorted[i + 1].labelY - gap);
    }
  }

  return sorted;
}

export function AnatomicalLabelsOverlay({
  anchors,
  containerWidth,
  containerHeight,
  selectedOrgan,
  hoveredOrgan,
  onSelectOrgan,
  onHoverOrgan,
  visible,
}: AnatomicalLabelsOverlayProps) {
  const placed = useMemo(() => {
    if (!visible || containerWidth < 260 || containerHeight < 260 || anchors.length === 0) {
      return [];
    }

    const midX = containerWidth * 0.5;
    const leftItems: PlacedLabel[] = [];
    const rightItems: PlacedLabel[] = [];

    for (const a of anchors) {
      if (!a.inFront) continue;
      if (a.y < 24 || a.y > containerHeight - 24) continue;
      const meta = ORGAN_CATALOG[a.organId];
      if (!meta) continue;
      const sysColor = BODY_SYSTEMS[meta.relatedSystem].color;
      // Place strictly outside the body on whichever side is closer (with catalog tie-breaker)
      const side: 'left' | 'right' =
        Math.abs(a.x - midX) < 16 ? meta.defaultLabelSide : a.x < midX ? 'left' : 'right';

      const entry: PlacedLabel = {
        organId: a.organId,
        label: meta.name,
        color: sysColor,
        side,
        anchorX: a.x,
        anchorY: a.y,
        labelY: a.y,
      };
      if (side === 'left') leftItems.push(entry);
      else rightItems.push(entry);
    }

    const topBound = 62;
    const bottomBound = containerHeight - 48;
    const resolvedLeft = resolveVerticalCollisions(leftItems, topBound, bottomBound, 30);
    const resolvedRight = resolveVerticalCollisions(rightItems, topBound, bottomBound, 30);
    return [...resolvedLeft, ...resolvedRight];
  }, [anchors, containerWidth, containerHeight, visible]);

  if (!visible || placed.length === 0) return null;

  const isCompact = containerWidth < 540;
  const edgePad = isCompact ? 8 : 16;
  const pillAnchorOffset = isCompact ? 86 : 122;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden select-none"
      aria-label="Anatomical callout labels"
    >
      {/* Thin Connecting Leader Lines */}
      <svg
        width={containerWidth}
        height={containerHeight}
        className="absolute inset-0"
      >
        {placed.map((item) => {
          const isActive =
            selectedOrgan === item.organId || hoveredOrgan === item.organId;
          const labelEdgeX =
            item.side === 'left'
              ? edgePad + pillAnchorOffset
              : containerWidth - edgePad - pillAnchorOffset;
          const elbowX =
            item.side === 'left'
              ? Math.min(item.anchorX - 18, labelEdgeX + 18)
              : Math.max(item.anchorX + 18, labelEdgeX - 18);

          const points = `${labelEdgeX},${item.labelY} ${elbowX},${item.labelY} ${item.anchorX},${item.anchorY}`;
          return (
            <g key={`line-${item.organId}`}>
              <polyline
                points={points}
                fill="none"
                stroke={isActive ? '#EAE5DC' : item.color}
                strokeOpacity={isActive ? 0.95 : 0.68}
                strokeWidth={isActive ? 1.7 : 1.05}
                strokeDasharray={isActive ? undefined : '3 2'}
              />
              <circle
                cx={item.anchorX}
                cy={item.anchorY}
                r={isActive ? 4 : 2.8}
                fill={isActive ? '#EAE5DC' : item.color}
                stroke="#0E1D22"
                strokeWidth={1.2}
              />
            </g>
          );
        })}
      </svg>

      {/* Exterior Clickable Labels */}
      {placed.map((item) => {
        const isSelected = selectedOrgan === item.organId;
        const isHovered = hoveredOrgan === item.organId;
        return (
          <button
            key={`pill-${item.organId}`}
            type="button"
            onClick={() => onSelectOrgan(item.organId)}
            onMouseEnter={() => onHoverOrgan(item.organId)}
            onMouseLeave={() => onHoverOrgan(null)}
            style={{
              top: `${item.labelY}px`,
              left: item.side === 'left' ? `${edgePad}px` : undefined,
              right: item.side === 'right' ? `${edgePad}px` : undefined,
              transform: 'translateY(-50%)',
            }}
            className={`pointer-events-auto absolute inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] sm:text-[11px] font-medium tracking-wide transition-colors shadow-sm ${
              isSelected
                ? 'bg-[#EAE5DC] text-[#172D33] border-[#C9AD89] font-semibold'
                : isHovered
                  ? 'bg-[#224149] text-[#EAE5DC] border-[#EAE5DC]/50'
                  : 'bg-[#0F2026]/85 text-[#EAE5DC]/90 border-[#EAE5DC]/18 hover:border-[#EAE5DC]/45'
            }`}
          >
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="truncate max-w-[96px] sm:max-w-[132px]">
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
