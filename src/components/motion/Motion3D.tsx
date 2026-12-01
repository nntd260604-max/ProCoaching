'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

/**
 * Thanh tiến trình cuộn mượt + Không gian nền 3D (chỉ bật blur nặng trên màn hình lớn & khi không bật reduced-motion)
 */
export function ScrollAmbient3D() {
  const prefersReduced = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    restDelta: 0.001,
  });

  const orb1Y = useTransform(smoothProgress, [0, 1], ['0%', '60%']);
  const orb2Y = useTransform(smoothProgress, [0, 1], ['0%', '-50%']);

  if (!hydrated || prefersReduced) {
    return null;
  }

  return (
    <>
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-500 origin-left z-[60]"
      />

      {/* Ẩn hiệu ứng blur-3xl trên điện thoại để tiết kiệm pin & GPU */}
      <div className="hidden md:block fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <motion.div
          style={{ y: orb1Y }}
          className="absolute -top-32 -right-32 w-[26rem] h-[26rem] rounded-full bg-emerald-400/10 blur-3xl"
        />
        <motion.div
          style={{ y: orb2Y }}
          className="absolute bottom-[-8rem] -left-32 w-[24rem] h-[24rem] rounded-full bg-sky-400/10 blur-3xl"
        />
      </div>
    </>
  );
}

/**
 * Khung Section 3D: Render SSR ở opacity = 1 để mạng 4G chậm vẫn đọc rõ ngay lập tức,
 * chỉ kích hoạt hiệu ứng nghiêng không gian 3D sau khi trình duyệt đã hydrate và không bật reduced-motion.
 */
export function Scroll3DSection({
  children,
  className = '',
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.95', 'end 0.05'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.35,
  });

  const rotateX = useTransform(smooth, [0, 0.22, 0.78, 1], [14, 0, 0, -12]);
  const scale = useTransform(smooth, [0, 0.22, 0.78, 1], [0.95, 1, 1, 0.95]);
  const y = useTransform(smooth, [0, 0.22, 0.78, 1], [40, 0, 0, -32]);

  if (!hydrated || prefersReduced) {
    return (
      <section id={id} ref={ref} className={className}>
        <div>{children}</div>
      </section>
    );
  }

  return (
    <section id={id} ref={ref} style={{ perspective: '1400px' }} className={className}>
      <motion.div
        style={{
          rotateX,
          scale,
          y,
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
      </motion.div>
    </section>
  );
}

/**
 * Thẻ 3D nghiêng theo góc di chuột (tự tắt khi bật reduced-motion)
 */
export function Tilt3DCard({
  children,
  className = '',
  intensity = 10,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springConfig = { stiffness: 220, damping: 22, mass: 0.4 };
  const rotateX = useSpring(
    useTransform(mouseY, [0, 1], [intensity, -intensity]),
    springConfig,
  );
  const rotateY = useSpring(
    useTransform(mouseX, [0, 1], [-intensity, intensity]),
    springConfig,
  );

  const glareX = useTransform(mouseX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(mouseY, [0, 1], ['0%', '100%']);
  const glareBg = useMotionTemplate`radial-gradient(420px circle at ${glareX} ${glareY}, rgba(16, 185, 129, 0.14), transparent 65%)`;

  if (!hydrated || prefersReduced) {
    return <div className={`relative h-full ${className}`}>{children}</div>;
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div style={{ perspective: '1200px' }} className="h-full">
      <motion.div
        ref={cardRef}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative h-full transition-shadow duration-300 ${className}`}
      >
        {hovered ? (
          <motion.div
            style={{ background: glareBg }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] z-10"
          />
        ) : null}
        {children}
      </motion.div>
    </div>
  );
}

export function DepthLayer({
  children,
  depth = 28,
  className = '',
}: {
  children: React.ReactNode;
  depth?: number;
  className?: string;
}) {
  return (
    <div style={{ transform: `translateZ(${depth}px)` }} className={className}>
      {children}
    </div>
  );
}
