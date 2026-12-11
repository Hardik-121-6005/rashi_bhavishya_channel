import React from "react";
import { Composition, registerRoot } from "remotion";
import { ShortCover } from "./engine/ShortCover";
import { YtCover } from "./engine/YtCover";
import { CanvasTour, calcCanvasTour } from "./engine/canvas/CanvasTour";

// राशि-भविष्य channel studio: only the compositions this channel uses (STANDARDS.md).
// The other engine folders under src/ came with the copy from the Kathagyan studio and are not registered here.
const Root: React.FC = () =>
  React.createElement(React.Fragment, null,
    // The video: canvas tour, theme/look "yantra" (rashi dial, brass banner, palm-leaf card). Props from videos/<…>/make_canvas.py
    React.createElement(Composition, { id: "canvas-tour", component: CanvasTour as any, calculateMetadata: calcCanvasTour as any, fps: 30, width: 1080, height: 1920, durationInFrames: 1,
      defaultProps: { size: [1080, 1920], theme: "yantra", total: 1, nodes: [], steps: [{ id: "i", ta: 0, a: 0, x: 0, y: 0, z: 1 }] } as any }),
    // Short / Reel covers (1080×1920 stills): props = one entry of videos/<…>/covers_short.json
    React.createElement(Composition, { id: "short-cover", component: ShortCover as any, durationInFrames: 1, fps: 30, width: 1080, height: 1920,
      defaultProps: { layout: "poster", palette: "night", lines: ["राशि", "*शीर्षक*"] } }),
    // 16:9 YouTube thumbnails for long videos (1280×720 stills)
    React.createElement(Composition, { id: "yt-cover", component: YtCover as any, durationInFrames: 1, fps: 30, width: 1280, height: 720,
      defaultProps: { lines: ["राशि", "*शीर्षक*"] } }),
  );

registerRoot(Root);
