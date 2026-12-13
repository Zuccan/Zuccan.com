/**
 * Deterministic Spatial Composition Engine for Zuccano's Adaptive Pixel Universe.
 *
 * Uses both viewport width and height (CSS px) to determine decoration budgets,
 * enforces protected exclusion zones around all central UI/typography, anchors
 * the 6 approved reference motifs faithfully, and deterministically populates
 * peripheral negative space with modular pixel clusters, outlined square systems,
 * dot matrices, slash triplets, pixel rosettes, and abstract pixel flower heads.
 */

const MOTIF_DIMENSIONS = {
  OutlinedSquareSingle: (u) => ({ width: u * 6.8, height: u * 5.9 }),
  OutlinedSquareDouble: (u) => ({ width: u * 7.8, height: u * 7.4 }),
  OutlinedSquareOffset: (u) => ({ width: u * 7.2, height: u * 6.2 }),
  SlashTriplet: (u) => ({ width: u * 8.5, height: u * 3 }),
  DotMatrix: (u, props) => {
    const rows = props?.rows ?? 3;
    const cols = props?.cols ?? 3;
    const dot = Math.max(4, Math.round(u * 0.6));
    const gap = Math.max(6, Math.round(u * 0.9));
    return { width: cols * dot + (cols - 1) * gap, height: rows * dot + (rows - 1) * gap };
  },
  PixelCluster: (u) => ({ width: u * 5, height: u * 4 }),
  PixelFlowerHead: (u) => ({ width: u * 5, height: u * 5 }),
  PixelRosette: (u) => ({ width: u * 5, height: u * 5 }),
  RedPixel: (u) => ({ width: u * 1.5, height: u * 1.5 }),
  SquareCorner: (u) => ({ width: u * 4, height: u * 4 }),
};

function expandRect(rect, marginX, marginY) {
  return {
    x: rect.x - marginX,
    y: rect.y - marginY,
    width: rect.width + marginX * 2,
    height: rect.height + marginY * 2,
  };
}

function rectsOverlap(a, b, padding = 0) {
  return !(
    a.x + a.width + padding <= b.x ||
    b.x + b.width + padding <= a.x ||
    a.y + a.height + padding <= b.y ||
    b.y + b.height + padding <= a.y
  );
}

/**
 * Responsive density budget calculated from both CSS width and CSS height.
 */
export function getResponsiveBudget(width, height) {
  const tallBonus = height >= 1000 ? 1 : 0;
  const ultraTallBonus = height >= 1350 ? 2 : 0;

  if (width < 480) {
    return {
      tier: 'xs-mobile',
      unit: 6,
      maxMotifs: 2,
      maxFlowers: 0,
      showCornerSteps: false,
      cornerStepSize: 12,
    };
  }
  if (width < 768) {
    return {
      tier: 'mobile',
      unit: 6.5,
      maxMotifs: 3,
      maxFlowers: 0,
      showCornerSteps: height >= 640,
      cornerStepSize: 16,
    };
  }
  if (width < 1024) {
    return {
      tier: 'tablet',
      unit: 7.5,
      maxMotifs: 4 + tallBonus,
      maxFlowers: height >= 900 ? 1 : 0,
      showCornerSteps: true,
      cornerStepSize: 22,
    };
  }
  if (width < 1440) {
    return {
      tier: 'small-desktop',
      unit: 8,
      maxMotifs: 6,
      maxFlowers: 0,
      showCornerSteps: true,
      cornerStepSize: Math.round(Math.min(26, width * 0.02)),
    };
  }
  if (width < 1920) {
    return {
      tier: 'standard-desktop',
      unit: 9,
      maxMotifs: Math.min(9, 7 + tallBonus),
      maxFlowers: height >= 850 ? 2 : 1,
      showCornerSteps: true,
      cornerStepSize: Math.round(Math.min(34, width * 0.0225)),
    };
  }
  if (width < 2560) {
    return {
      tier: 'large-desktop',
      unit: 9.5,
      maxMotifs: Math.min(13, 11 + tallBonus),
      maxFlowers: 3,
      showCornerSteps: true,
      cornerStepSize: Math.round(Math.min(44, width * 0.0225)),
    };
  }
  if (width < 3200) {
    return {
      tier: 'qhd',
      unit: 10.5,
      maxMotifs: Math.min(17, 14 + ultraTallBonus),
      maxFlowers: 4,
      showCornerSteps: true,
      cornerStepSize: 48,
    };
  }
  // 3200px and above (Ultrawide 3440x1440, 4K 3840x2160)
  return {
    tier: 'ultrawide-4k',
    unit: width >= 3600 ? 11.5 : 10.5,
    maxMotifs: Math.min(22, 17 + ultraTallBonus + (height >= 1800 ? 3 : 0)),
    maxFlowers: 5,
    showCornerSteps: true,
    cornerStepSize: width >= 3600 ? 58 : 48,
  };
}

function snapToGrid(value, gridStep) {
  return Math.round(value / gridStep) * gridStep;
}

/**
 * Compute deterministic decorative motif placement inside the hero container.
 */
export function computeAdaptiveMotifs({ container, protectedZones = [] }) {
  const { width, height } = container;
  if (!width || !height) {
    return { budget: getResponsiveBudget(1440, 900), motifs: [] };
  }

  const budget = getResponsiveBudget(width, height);
  const { unit, maxMotifs, maxFlowers, showCornerSteps, cornerStepSize } = budget;
  const gridStep = 12;

  // Protected exclusion zones with generous whitespace around central typography & controls
  const exclusionZones = protectedZones.map((zone) => {
    const isWordmark = zone.kind === 'wordmark';
    const marginX = isWordmark ? Math.max(20, width * 0.018) : 16;
    const marginY = isWordmark ? Math.max(26, height * 0.032) : 16;
    return expandRect(zone, marginX, marginY);
  });

  // Protect corner stepped pixel blocks
  const navBottom = Math.max(60, Math.min(84, height * 0.076));
  if (showCornerSteps) {
    const trSize = cornerStepSize * 5 + 14;
    const blW = cornerStepSize * 4 + 14;
    const blH = cornerStepSize * 5.8 + 14;
    exclusionZones.push({ x: width - trSize, y: navBottom, width: trSize, height: trSize });
    exclusionZones.push({ x: 0, y: height - blH, width: blW, height: blH });
  }

  const safePaddingX = Math.max(14, width * 0.016);
  const safeTopY = navBottom + 14;
  const safeBottomY = height - Math.max(54, height * 0.085);

  const placed = [];

  const tryPlace = (candidate) => {
    const dimFn = MOTIF_DIMENSIONS[candidate.type];
    if (!dimFn) return false;
    const { width: mw, height: mh } = dimFn(unit, candidate.props);

    const x = snapToGrid(candidate.x - mw / 2, gridStep);
    const y = snapToGrid(candidate.y - mh / 2, gridStep);

    if (
      x < safePaddingX ||
      y < safeTopY ||
      x + mw > width - safePaddingX ||
      y + mh > safeBottomY
    ) {
      return false;
    }

    const rect = { x, y, width: mw, height: mh };

    for (let i = 0; i < exclusionZones.length; i++) {
      if (rectsOverlap(rect, exclusionZones[i], 6)) {
        return false;
      }
    }

    const motifClearance = Math.max(24, unit * 3.4);
    for (let i = 0; i < placed.length; i++) {
      if (rectsOverlap(rect, placed[i].rect, motifClearance)) {
        return false;
      }
    }

    placed.push({
      id: candidate.id,
      type: candidate.type,
      props: candidate.props || {},
      priority: candidate.priority,
      rect,
      x: rect.x,
      y: rect.y,
    });
    return true;
  };

  // Tier 1: The 6 founder-approved baseline reference motifs
  const isCompactHeight = height <= 780;
  const referenceAnchors = [
    {
      id: 'ref-outlined-tl',
      type: 'OutlinedSquareSingle',
      x: width * 0.143,
      y: height * (isCompactHeight ? 0.22 : 0.241),
      priority: 1,
      props: { variant: 'single' },
    },
    {
      id: 'ref-slash-tr',
      type: 'SlashTriplet',
      x: width * (isCompactHeight ? 0.77 : 0.799),
      y: height * (isCompactHeight ? 0.21 : 0.223),
      priority: 2,
      props: { redIndex: 0 },
    },
    {
      id: 'ref-outlined-br',
      type: 'OutlinedSquareDouble',
      x: width * 0.845,
      y: height * (isCompactHeight ? 0.765 : 0.751),
      priority: 3,
      props: { variant: 'double' },
    },
    {
      id: 'ref-slash-bl',
      type: 'SlashTriplet',
      x: width * 0.135,
      y: height * (isCompactHeight ? 0.745 : 0.723),
      priority: 4,
      props: { redIndex: 2 },
    },
    {
      id: 'ref-dots-ml',
      type: 'DotMatrix',
      x: width * 0.053,
      y: height * 0.387,
      priority: 5,
      props: { rows: 3, cols: 3, variant: 'full' },
    },
    {
      id: 'ref-dots-mr',
      type: 'DotMatrix',
      x: width * 0.949,
      y: height * 0.624,
      priority: 6,
      props: { rows: 3, cols: 3, variant: 'full' },
    },
  ];

  for (const anchor of referenceAnchors) {
    if (placed.length >= maxMotifs) break;
    tryPlace(anchor);
  }

  // Tier 2: Adaptive Pixel Universe expansion candidates (only on >= 1440px or tall tablet)
  if (width < 1440 && height < 900) {
    return { budget, motifs: placed };
  }
  // Ordered asymmetrically across outer peripheral zones, never mirrored.
  const expansionCandidates = [
    // Flower 1: Red-center monochrome diamond bloom (upper-center-right negative space)
    {
      id: 'uni-flower-4-ucl',
      type: 'PixelFlowerHead',
      x: width * 0.61,
      y: height * 0.21,
      priority: 7,
      isFlower: true,
      props: { variant: 'bloom-red-core' },
    },
    // Cluster 1: Stepped modular cluster (upper-center-left)
    {
      id: 'uni-cluster-step-brc',
      type: 'PixelCluster',
      x: width * 0.33,
      y: height * 0.24,
      priority: 8,
      props: { variant: 'cluster-stepped' },
    },
    // Flower 2: Layered red modular flower (lower-right-center, matching dark reference)
    {
      id: 'uni-flower-8-mr',
      type: 'PixelFlowerHead',
      x: width * 0.74,
      y: height * 0.82,
      priority: 9,
      isFlower: true,
      props: { variant: 'bloom-layered' },
    },
    // Flower 3: Eight-direction geometric bloom (lower-left-center)
    {
      id: 'uni-rosette-pin-blc',
      type: 'PixelFlowerHead',
      x: width * 0.21,
      y: height * 0.81,
      priority: 10,
      isFlower: true,
      props: { variant: 'bloom-8' },
    },
    // Cluster 2: Interlocking cluster (top-center-right)
    {
      id: 'uni-cluster-int-tcr',
      type: 'PixelCluster',
      x: width * 0.62,
      y: height * 0.18,
      priority: 11,
      props: { variant: 'cluster-interlock' },
    },
    // Flower 3: Hollow pixel bloom (left outer lower-mid wing)
    {
      id: 'uni-flower-hol-ml',
      type: 'PixelFlowerHead',
      x: width * 0.055,
      y: height * 0.56,
      priority: 12,
      isFlower: true,
      props: { variant: 'bloom-hollow' },
    },
    // Dot Matrix 4x4 incomplete (upper-left outer wing)
    {
      id: 'uni-dots-inc-ul',
      type: 'DotMatrix',
      x: width * 0.048,
      y: height * 0.18,
      priority: 13,
      props: { rows: 4, cols: 4, variant: 'incomplete-b' },
    },
    // Outlined Square Offset (bottom-right outer wing)
    {
      id: 'uni-outlined-off-br',
      type: 'OutlinedSquareOffset',
      x: width * 0.93,
      y: height * 0.83,
      priority: 14,
      props: { variant: 'offset' },
    },
    // Flower 4: Asymmetric modular bloom (top-center-right wide wing)
    {
      id: 'uni-flower-mod-tcr',
      type: 'PixelFlowerHead',
      x: width * 0.72,
      y: height * 0.16,
      priority: 15,
      isFlower: true,
      props: { variant: 'bloom-modular' },
    },
    // Cluster 3: Hollow cluster (top-center)
    {
      id: 'uni-cluster-hol-tc',
      type: 'PixelCluster',
      x: width * 0.48,
      y: height * 0.16,
      priority: 16,
      props: { variant: 'cluster-hollow' },
    },
    // Slash Triplet mid-red (left-mid wing on ultrawide)
    {
      id: 'uni-slash-mid-ul',
      type: 'SlashTriplet',
      x: width * 0.23,
      y: height * 0.21,
      priority: 17,
      props: { redIndex: 1 },
    },
    // Rosette 2: Cross-step rosette (right-mid-lower wing on ultrawide)
    {
      id: 'uni-rosette-cross-rm',
      type: 'PixelRosette',
      x: width * 0.77,
      y: height * 0.67,
      priority: 18,
      props: { variant: 'cross-step' },
    },
    // Cluster 4: Grid modular cluster (left-lower-inner on ultrawide/4K)
    {
      id: 'uni-cluster-grid-ll',
      type: 'PixelCluster',
      x: width * 0.21,
      y: height * 0.66,
      priority: 19,
      props: { variant: 'cluster-grid' },
    },
    // Flower 5: Four-direction bloom (bottom-center-right on 3200px+ / 4K)
    {
      id: 'uni-flower-4-bcr',
      type: 'PixelFlowerHead',
      x: width * 0.61,
      y: height * 0.85,
      priority: 20,
      isFlower: true,
      props: { variant: 'bloom-4' },
    },
    // Square Corner bracket (top-left-inner on 3200px+ / 4K)
    {
      id: 'uni-corner-tli',
      type: 'SquareCorner',
      x: width * 0.11,
      y: height * 0.48,
      priority: 21,
      props: { flip: false },
    },
    // Incomplete 3x3 Dot Matrix (bottom-center-left on 3200px+ / 4K)
    {
      id: 'uni-dots-inc-bcl',
      type: 'DotMatrix',
      x: width * 0.39,
      y: height * 0.86,
      priority: 22,
      props: { rows: 3, cols: 3, variant: 'incomplete-a' },
    },
  ];

  let flowerCount = 0;
  for (const candidate of expansionCandidates) {
    if (placed.length >= maxMotifs) break;
    if (candidate.isFlower) {
      if (flowerCount >= maxFlowers) continue;
      if (tryPlace(candidate)) {
        flowerCount += 1;
      }
    } else {
      tryPlace(candidate);
    }
  }

  return {
    budget,
    motifs: placed,
  };
}
