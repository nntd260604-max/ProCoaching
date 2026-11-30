'use client';

import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

/**
 * Thanh tiến trình cuộn mượt + Không gian nền 3D chuyển động ngược chiều khi cuộn lên/xuống
 */
export function ScrollAmbient3D() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    restDelta: 0.001,
  });

  const orb1Y = useTransform(smoothProgress, [0, 1], ['0%', '65%']);
  const orb2Y = useTransform(smoothProgress, [0, 1], ['0%', '-55%']);
  const orbRotate = useTransform(smoothProgress, [0, 1], [0, 180]);

  return (
    <>
      {/* Thanh tiến trình ánh sáng trên đỉnh màn hình */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-500 origin-left z-[60]"
      />

      {/* Khối cầu ánh sáng chiều sâu dịch chuyển mượt khi cuộn chuột lên/xuống */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <motion.div
          style={{ y: orb1Y, rotate: orbRotate }}
          className="absolute -top-32 -right-32 w-[28rem] h-[28rem] rounded-full bg-emerald-400/10 blur-3xl"
        />
        <motion.div
          style={{ y: orb2Y }}
          className="absolute bottom-[-8rem] -left-32 w-[26rem] h-[26rem] rounded-full bg-sky-400/10 blur-3xl"
        />
      </div>
    </>
  );
}

/**
 * Khung Section chuyển động không gian 3D hai chiều (cuộn xuống mở ra, cuộn ngược lên xoay mượt lại)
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
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.94', 'end 0.06'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.35,
  });

  const rotateX = useTransform(smooth, [0, 0.24, 0.76, 1], [16, 0, 0, -14]);
  const scale = useTransform(smooth, [0, 0.24, 0.76, 1], [0.93, 1, 1, 0.94]);
  const y = useTransform(smooth, [0, 0.24, 0.76, 1], [54, 0, 0, -44]);
  const opacity = useTransform(smooth, [0, 0.18, 0.82, 1], [0.18, 1, 1, 0.22]);

  return (
    <section id={id} ref={ref} style={{ perspective: '1400px' }} className={className}>
      <motion.div
        style={{
          rotateX,
          scale,
          y,
          opacity,
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
      </motion.div>
    </section>
  );
}

/**
 * Thẻ 3D nghiêng theo góc di chuột + Lớp phản chiếu ánh sáng + Chiều sâu nổi Z-axis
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
  const [hovered, setHovered] = useState(false);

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

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(px);
    mouseY.set(py);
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

/**
 * Đẩy phần tử con nổi hẳn lên phía trước trong không gian 3D
 */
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
