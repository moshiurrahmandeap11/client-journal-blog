"use client";

import React, { useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";

interface SlideImage {
  id: string;
  src: string;
  alt: string;
}

interface HeroSlotItem {
  id: string;
  imageUrl: string;
  alt: string;
}

interface HeroSlotsResponse {
  slots: {
    left: HeroSlotItem[];
    topRight: HeroSlotItem[];
    bottomLeft: HeroSlotItem[];
    bottomRight: HeroSlotItem[];
  };
}

interface ImageCellSliderProps {
  images: SlideImage[];
  intervalMs: number;
  initialDelayMs?: number;
  direction?: "horizontal" | "vertical";
}
