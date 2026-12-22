'use client';

import { useEffect } from 'react';
import { startSmoothScroll } from '@/lib/scroll';

export default function SmoothScroll() {
  useEffect(startSmoothScroll, []);
  return null;
}
