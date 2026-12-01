"use client";

import { Viewer } from "@photo-sphere-viewer/core";
import { EquirectangularVideoAdapter } from "@photo-sphere-viewer/equirectangular-video-adapter";
import { VideoPlugin } from "@photo-sphere-viewer/video-plugin";
import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "@photo-sphere-viewer/core/index.css";
import "@photo-sphere-viewer/video-plugin/index.css";

export function Video360Viewer({ src }: { src: string; fileName?: string }) {
  const [started, setStarted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!started) return;
    const container = containerRef.current;
    if (!container) return;

    const viewer = new Viewer({
      container,
      adapter: EquirectangularVideoAdapter.withConfig({
        autoplay: false,
        muted: true,
      }),
      panorama: { source: src },
      navbar: ["fullscreen", "videoPlay", "videoTime"],
      mousewheel: true,
      mousemove: true,
      touchmoveTwoFingers: false,
      defaultYaw: 0,
      withCredentials: true,
      plugins: [
        VideoPlugin.withConfig({
          bigbutton: false,
          progressbar: true,
        }),
      ],
      lang: {
        fullscreen: "Plein écran",
        loadError: "La vidéo 360° n’a pas pu être chargée.",
        videoPlay: "Lecture / pause",
        videoVolume: "Volume",
      },
      loadingTxt: "Chargement de la vidéo 360°…",
    });

    viewer.addEventListener("click", () => {
      viewer.getPlugin<VideoPlugin>(VideoPlugin).playPause();
    });

    return () => {
      viewer.destroy();
    };
  }, [started, src]);

  if (!started) {
    return <Video360Start src={src} onStart={() => setStarted(true)} />;
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 h-full w-full overflow-hidden bg-black"
    />
  );
}

function Video360Start({ src, onStart }: { src: string; onStart: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    function showFrame() {
      if (video.currentTime < 0.05) video.currentTime = 0.12;
    }
    video.addEventListener("loadedmetadata", showFrame);
    return () => video.removeEventListener("loadedmetadata", showFrame);
  }, [src]);

  return (
    <button
      type="button"
      onClick={onStart}
      className="absolute inset-0 cursor-pointer overflow-hidden bg-[#0b1b4a]"
    >
      <video
        ref={videoRef}
        src={src}
        muted
        playsInline
        preload="metadata"
        className="pointer-events-none h-full w-full object-cover"
      />
      <span className="absolute left-3 top-3 rounded-full bg-navy/80 px-3 py-1 text-[12px] font-semibold text-white">
        Vidéo 360°
      </span>
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-logo text-white shadow-lg">
          <Play className="ml-0.5 size-7 fill-white" />
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-3 pt-12 text-left text-[13px] font-semibold text-white">
        Cliquez pour regarder autour
      </span>
    </button>
  );
}
