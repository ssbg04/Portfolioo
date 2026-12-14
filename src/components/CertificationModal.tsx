import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { Certification } from '../lib/data';
import { isDocumentCertificate } from '../lib/cert-utils';
import haptic from '../lib/haptics';
import { useBackToClose } from '../lib/hooks';

interface CertificationModalProps {
  cert: Certification;
  onClose: () => void;
}

export default function CertificationModal({ cert, onClose }: CertificationModalProps) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  useBackToClose(true, onClose, 'cert-detail');
  useBackToClose(isZoomOpen, () => setIsZoomOpen(false), 'cert-zoom');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const panRef = useRef(pan);
  panRef.current = pan;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isZoomOpen) {
          setIsZoomOpen(false);
        } else {
          onClose();
        }
      }
      if (isZoomOpen) {
        if (e.key === '+' || e.key === '=') {
          setZoom((z) => Math.min(Number((z + 0.25).toFixed(2)), 4));
        } else if (e.key === '-' || e.key === '_') {
          setZoom((z) => Math.max(Number((z - 0.25).toFixed(2)), 0.75));
        } else if (e.key === '0') {
          setZoom(1);
          setPan({ x: 0, y: 0 });
        }
      }
    };

    const viewportMeta = document.querySelector('meta[name="viewport"]');
    const originalViewportContent = viewportMeta?.getAttribute('content') || 'width=device-width, initial-scale=1.0';

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.overscrollBehavior = 'none';

    if (isZoomOpen) {
      document.documentElement.style.touchAction = 'none';
      document.body.style.touchAction = 'none';
      if (viewportMeta) {
        viewportMeta.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
      }
    }
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.documentElement.style.overflow = '';
      document.documentElement.style.touchAction = '';
      document.documentElement.style.overscrollBehavior = '';
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
      document.body.style.overscrollBehavior = '';
      if (viewportMeta) {
        viewportMeta.setAttribute('content', originalViewportContent);
      }
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isZoomOpen, onClose]);

  useEffect(() => {
    if (!isZoomOpen) return;

    const preventMultiTouch = (e: TouchEvent) => {
      if (e.touches.length > 1) e.preventDefault();
    };
    const preventGesture = (e: Event) => e.preventDefault();

    document.addEventListener('touchstart', preventMultiTouch, { passive: false });
    document.addEventListener('touchmove', preventMultiTouch, { passive: false });
    window.addEventListener('touchstart', preventMultiTouch, { passive: false });
    window.addEventListener('touchmove', preventMultiTouch, { passive: false });
    document.addEventListener('gesturestart', preventGesture, { passive: false });
    document.addEventListener('gesturechange', preventGesture, { passive: false });
    document.addEventListener('gestureend', preventGesture, { passive: false });
    window.addEventListener('gesturestart', preventGesture, { passive: false });
    window.addEventListener('gesturechange', preventGesture, { passive: false });
    window.addEventListener('gestureend', preventGesture, { passive: false });

    return () => {
      document.removeEventListener('touchstart', preventMultiTouch);
      document.removeEventListener('touchmove', preventMultiTouch);
      window.removeEventListener('touchstart', preventMultiTouch);
      window.removeEventListener('touchmove', preventMultiTouch);
      document.removeEventListener('gesturestart', preventGesture);
      document.removeEventListener('gesturechange', preventGesture);
      document.removeEventListener('gestureend', preventGesture);
      window.removeEventListener('gesturestart', preventGesture);
      window.removeEventListener('gesturechange', preventGesture);
      window.removeEventListener('gestureend', preventGesture);
    };
  }, [isZoomOpen]);

  useEffect(() => {
    if (!isZoomOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let initialDist = 0;
    let initialZoom = 1;
    let initialPan = { x: 0, y: 0 };
    let startMid = { x: 0, y: 0 };
    let isPinching = false;
    let isTouching = false;
    let lastTapTime = 0;

    const getDistance = (t1: Touch, t2: Touch) =>
      Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      if (e.touches.length === 1) {
        const now = Date.now();
        if (now - lastTapTime < 300) {
          haptic.tap();
          if (zoomRef.current > 1) {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          } else {
            setZoom(2);
          }
          lastTapTime = 0;
          return;
        }
        lastTapTime = now;

        isTouching = true;
        isPinching = false;
        startMid = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        initialPan = { ...panRef.current };
        setIsDragging(true);
      } else if (e.touches.length >= 2) {
        isPinching = true;
        isTouching = false;
        initialDist = getDistance(e.touches[0], e.touches[1]);
        initialZoom = zoomRef.current;
        initialPan = { ...panRef.current };
        startMid = {
          x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
          y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
        };
        setIsDragging(true);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      if (isPinching && e.touches.length >= 2) {
        const currentDist = getDistance(e.touches[0], e.touches[1]);
        if (initialDist > 0) {
          const factor = currentDist / initialDist;
          const newZoom = Math.min(Math.max(initialZoom * factor, 0.75), 4);
          setZoom(Number(newZoom.toFixed(2)));
        }

        const currentMid = {
          x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
          y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
        };
        setPan({
          x: initialPan.x + (currentMid.x - startMid.x),
          y: initialPan.y + (currentMid.y - startMid.y),
        });
      } else if (isTouching && e.touches.length === 1) {
        const dx = e.touches[0].clientX - startMid.x;
        const dy = e.touches[0].clientY - startMid.y;
        setPan({
          x: initialPan.x + dx,
          y: initialPan.y + dy,
        });
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      e.preventDefault();
      if (e.touches.length === 0) {
        isTouching = false;
        isPinching = false;
        setIsDragging(false);
      } else if (e.touches.length === 1) {
        isPinching = false;
        isTouching = true;
        startMid = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        initialPan = { ...panRef.current };
      }
    };

    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd, { passive: false });
    canvas.addEventListener('touchcancel', handleTouchEnd, { passive: false });

    return () => {
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
      canvas.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [isZoomOpen]);

  const isMouseDownRef = useRef(false);
  const mouseStartRef = useRef({ startX: 0, startY: 0, initialPanX: 0, initialPanY: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    isMouseDownRef.current = true;
    setIsDragging(true);
    mouseStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialPanX: pan.x,
      initialPanY: pan.y,
    };
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!isMouseDownRef.current) return;
      const dx = e.clientX - mouseStartRef.current.startX;
      const dy = e.clientY - mouseStartRef.current.startY;
      setPan({
        x: mouseStartRef.current.initialPanX + dx,
        y: mouseStartRef.current.initialPanY + dy,
      });
    };

    const handleGlobalMouseUp = () => {
      if (isMouseDownRef.current) {
        isMouseDownRef.current = false;
        setIsDragging(false);
      }
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleGlobalMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoom((prev) => {
      const next = Math.min(Math.max(prev + delta, 0.75), 4);
      return Number(next.toFixed(2));
    });
  };

  const getVerifyButtonLabel = (c: Certification) => {
    if (!c.badgeUrl) return 'Verify Credential ↗';
    if (c.badgeUrl.includes('credly.com')) return 'Verify on Credly ↗';
    if (c.issuer) return `Verify on ${c.issuer} ↗`;
    return 'Verify Credential ↗';
  };

  if (typeof document === 'undefined') return null;

  return (
    <>
      {createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6 bg-black/80 backdrop-blur-md animate-modal-fade select-none overscroll-contain overflow-y-auto"
          style={{ backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-2xl md:max-w-4xl lg:max-w-5xl bento-card p-4 sm:p-6 md:p-8 bg-card-custom border border-border-custom rounded-2xl shadow-2xl flex flex-col gap-4 text-foreground-custom max-h-[90dvh] overflow-y-auto overscroll-contain touch-pan-y animate-modal-scale m-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border-custom shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary-custom" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground-custom">
                  {isDocumentCertificate(cert) ? 'Certificate Preview' : 'Digital Badge'}
                </span>
                <span className="text-[10px] font-mono text-muted-foreground-custom px-2 py-0.5 rounded-md bg-foreground-custom/5 border border-border-custom font-medium">
                  CRD // {cert.code}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  haptic.tap();
                  onClose();
                }}
                className="w-8 h-8 rounded-lg bg-card-custom hover:bg-elevated-custom text-muted-foreground-custom hover:text-foreground-custom flex items-center justify-center transition-colors cursor-pointer border border-border-custom shadow-xs active:scale-95"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-start pt-1">
              <div className="w-full md:col-span-6 lg:col-span-6 flex flex-col items-center shrink-0">
                <div
                  onClick={() => {
                    if (cert.badgeImage) {
                      haptic.tap();
                      setZoom(1);
                      setPan({ x: 0, y: 0 });
                      setIsZoomOpen(true);
                    }
                  }}
                  className="w-full min-h-[260px] sm:min-h-[320px] md:min-h-[440px] max-h-[45vh] md:max-h-[65vh] flex flex-col items-center justify-between bg-card-custom rounded-xl border border-border-custom overflow-hidden shadow-sm relative group/preview cursor-zoom-in shrink-0"
                  title="Click to open zoom and drag lightbox"
                >
                  <div className="w-full flex items-center justify-between px-3.5 py-2 bg-foreground-custom/[0.03] border-b border-border-custom shrink-0">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground-custom font-medium">
                      Credential Preview
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground-custom">
                      #{cert.code}
                    </span>
                  </div>

                  <div className="w-full flex-1 flex items-center justify-center p-3 sm:p-5 relative overflow-hidden">
                    {cert.badgeImage ? (
                      <img
                        src={cert.badgeImage}
                        alt={cert.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        data-nosnippet="true"
                        className="max-h-[38vh] md:max-h-[52vh] w-auto max-w-full object-contain rounded-lg border border-border-custom shadow-xs transition-transform duration-300 group-hover/preview:scale-[1.01] bg-white"
                      />
                    ) : null}

                    <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-card-custom/90 backdrop-blur-xs text-foreground-custom text-xs font-mono border border-border-custom flex items-center gap-1.5 shadow-xs transition-all">
                      <svg className="w-3.5 h-3.5 text-primary-custom" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607ZM10.5 7.5v6m3-3h-6" />
                      </svg>
                      <span className="text-[11px] font-medium">Expand</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-full md:col-span-6 lg:col-span-6 flex flex-col gap-3.5 sm:gap-4 md:max-h-[65vh] md:overflow-y-auto md:pr-1">
                <div className="flex flex-col gap-2 text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1.5 bg-foreground-custom/[0.04] text-muted-foreground-custom border border-border-custom">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-custom/70" />
                      {isDocumentCertificate(cert) ? 'Certificate' : 'Badge'}
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground-custom px-2.5 py-0.5 rounded-full bg-foreground-custom/5 border border-border-custom font-medium">
                      CRD // {cert.code}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold font-heading text-foreground-custom leading-snug">
                    {cert.title}
                  </h3>

                  <p className="text-xs font-mono text-muted-foreground-custom font-medium">
                    Issued by {cert.issuer}
                    {cert.issueDate ? ` • ${cert.issueDate}` : ''}
                  </p>
                </div>

                {cert.description && (
                  <div className="p-3.5 sm:p-4 rounded-xl bg-foreground-custom/[0.02] border border-border-custom text-xs sm:text-sm text-foreground-custom/90 leading-relaxed max-h-48 overflow-y-auto">
                    {cert.description}
                  </div>
                )}

                {cert.skills && cert.skills.length > 0 && (
                  <div>
                    <p className="text-[11px] font-mono text-muted-foreground-custom uppercase tracking-wider mb-2 font-medium">
                      Validated Competencies
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cert.skills.map((s) => (
                        <span key={s} className="tech-tag text-[11px]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-border-custom flex items-center gap-3 mt-auto">
                  {cert.badgeUrl && (
                    <a
                      href={cert.badgeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 px-4 rounded-lg bg-foreground-custom text-background-custom font-medium text-xs font-mono text-center border border-foreground-custom hover:opacity-90 transition-all flex items-center justify-center gap-1.5 uppercase tracking-wider shadow-xs"
                    >
                      {getVerifyButtonLabel(cert)}
                    </a>
                  )}
                  <button
                    onClick={() => {
                      haptic.tap();
                      onClose();
                    }}
                    className="py-2 px-4 rounded-lg border border-border-custom bg-card-custom text-xs font-mono uppercase tracking-wider text-foreground-custom hover:border-border-custom/80 transition-all cursor-pointer shadow-xs"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {isZoomOpen && cert.badgeImage && createPortal(
        <div
          className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-md flex flex-col items-center justify-between p-3 sm:p-6 overflow-hidden select-none animate-modal-fade touch-none overscroll-none"
          style={{ touchAction: 'none', overscrollBehavior: 'none' }}
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="w-full max-w-5xl flex items-center justify-between p-3 sm:p-4 bg-card-custom text-foreground-custom border border-border-custom shadow-xl rounded-xl shrink-0 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col min-w-0 pr-4">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider font-medium px-2 py-0.5 rounded-md bg-primary-custom/10 text-primary-custom border border-primary-custom/20">
                  {cert.issuer}
                </span>
                <span className="text-[10px] font-mono text-muted-foreground-custom">
                  #{cert.code}
                </span>
              </div>
              <h4 className="text-sm sm:text-base font-semibold font-heading truncate text-foreground-custom mt-1">
                {cert.title}
              </h4>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground-custom font-medium">
                Press <kbd className="px-1.5 py-0.5 rounded bg-foreground-custom/5 border border-border-custom text-[10px] font-mono">ESC</kbd> to exit
              </span>
              <button
                onClick={() => {
                  haptic.tap();
                  setIsZoomOpen(false);
                }}
                className="w-8 h-8 rounded-lg bg-card-custom border border-border-custom hover:border-border-custom/80 text-foreground-custom flex items-center justify-center transition-all cursor-pointer shadow-xs"
                aria-label="Close zoom viewer"
              >
                ✕
              </button>
            </div>
          </div>

          <div
            ref={canvasRef}
            className={`w-full flex-1 flex items-center justify-center relative overflow-hidden my-2 touch-none overscroll-none select-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{ touchAction: 'none' }}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onDoubleClick={() => {
              haptic.tap();
              if (zoom > 1) {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              } else {
                setZoom(2);
              }
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={cert.badgeImage}
              alt={cert.title}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              data-nosnippet="true"
              draggable={false}
              className="max-w-[92vw] max-h-[72vh] object-contain border border-border-custom shadow-2xl pointer-events-none select-none rounded-lg touch-none bg-white p-2"
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transformOrigin: 'center center',
                transition: isDragging ? 'none' : 'transform 0.12s ease-out',
                touchAction: 'none',
              }}
            />
          </div>

          <div
            className="shrink-0 z-10 flex flex-col items-center gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card-custom border border-border-custom shadow-lg text-foreground-custom">
              <button
                onClick={() => {
                  haptic.tap();
                  setZoom((z) => Math.max(Number((z - 0.25).toFixed(2)), 0.75));
                }}
                disabled={zoom <= 0.75}
                className="w-7 h-7 rounded-md bg-card-custom hover:bg-hover-custom disabled:opacity-30 border border-border-custom flex items-center justify-center transition-all cursor-pointer text-xs font-bold"
                aria-label="Zoom out"
                title="Zoom Out (-)"
              >
                −
              </button>

              <span className="text-xs font-mono font-medium min-w-[3rem] text-center text-foreground-custom px-2 py-0.5 rounded bg-foreground-custom/5 border border-border-custom">
                {Math.round(zoom * 100)}%
              </span>

              <button
                onClick={() => {
                  haptic.tap();
                  setZoom((z) => Math.min(Number((z + 0.25).toFixed(2)), 4));
                }}
                disabled={zoom >= 4}
                className="w-7 h-7 rounded-md bg-card-custom hover:bg-hover-custom disabled:opacity-30 border border-border-custom flex items-center justify-center transition-all cursor-pointer text-xs font-bold"
                aria-label="Zoom in"
                title="Zoom In (+)"
              >
                +
              </button>

              <div className="w-px h-4 bg-border-custom mx-1" />

              <button
                onClick={() => {
                  haptic.tap();
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className="px-2.5 py-1 rounded-md bg-foreground-custom hover:opacity-90 text-background-custom text-xs font-mono font-medium transition-all cursor-pointer flex items-center gap-1 shadow-xs"
                title="Reset zoom & position (0)"
              >
                <svg className="w-3 h-3 stroke-[2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
                <span>Reset</span>
              </button>
            </div>

            <p className="text-[10px] font-mono text-white/70 bg-black/60 backdrop-blur-xs px-2.5 py-0.5 rounded border border-white/10 text-center">
              Pinch or double-tap to zoom • Drag to pan
            </p>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
