'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

/**
 * Thanh tiến trình cuộn ánh sáng Neon + Quả cầu ánh sáng nền Parallax 3D.
 * Luôn bật sau khi hydrate (an toàn 100% không bao giờ gây lỗi React Hydration #418).
 */
export function ScrollAmbient3D() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const orb1Y = useTransform(smoothProgress, [0, 1], ['0%', '65%']);
  const orb2Y = useTransform(smoothProgress, [0, 1], ['0%', '-55%']);

  if (!hydrated) {
    return null;
  }

  return (
    <>
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 origin-left z-[60] shadow-[0_0_12px_rgba(16,185,129,0.75)]"
      />

      <div className="hidden md:block fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <motion.div
          style={{ y: orb1Y }}
          className="absolute -top-32 -right-32 w-[28rem] h-[28rem] rounded-full bg-emerald-400/12 blur-3xl animate-aurora"
        />
        <motion.div
          style={{ y: orb2Y }}
          className="absolute bottom-[-8rem] -left-32 w-[26rem] h-[26rem] rounded-full bg-sky-400/12 blur-3xl animate-aurora"
        />
      </div>
    </>
  );
}

/**
 * Khung Section Portfolio 3D: Render SSR ở opacity = 1 để đọc ngay lập tức,
 * sau hydrate tự kích hoạt hiệu ứng cuộn nghiêng chiều sâu 3D mượt mà.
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
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.96', 'end 0.04'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.35,
  });

  const rotateX = useTransform(smooth, [0, 0.2, 0.82, 1], [10, 0, 0, -8]);
  const scale = useTransform(smooth, [0, 0.2, 0.82, 1], [0.965, 1, 1, 0.97]);
  const y = useTransform(smooth, [0, 0.2, 0.82, 1], [32, 0, 0, -24]);

  if (!hydrated) {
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
 * Thẻ 3D nghiêng theo góc di chuột + Hiệu ứng đèn rọi ánh sáng (Spotlight Glare) mượt mà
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
  const [hydrated, setHydrated] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springConfig = { stiffness: 230, damping: 22, mass: 0.4 };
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
  const glareBg = useMotionTemplate`radial-gradient(460px circle at ${glareX} ${glareY}, rgba(16, 185, 129, 0.18), rgba(6, 182, 212, 0.06) 45%, transparent 70%)`;

  if (!hydrated) {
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

/**
 * Hiệu ứng xuất hiện mượt kiểu Editorial Portfolio (trượt lên + mờ sang nét khi cuộn tới)
 */
export function RevealOnScroll({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
