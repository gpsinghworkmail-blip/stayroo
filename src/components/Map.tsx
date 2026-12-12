"use client";
import dynamic from "next/dynamic";
export type { Pin } from "./MapInner";
export const Map = dynamic(() => import("./MapInner"), { ssr: false, loading: () => <div className="map" /> });
