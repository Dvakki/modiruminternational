import Lenis from 'lenis'

import { gsap } from "gsap";
    
import { CustomEase } from "gsap/CustomEase";
    
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { TextPlugin } from "gsap/TextPlugin";
import { SplitText } from "gsap/SplitText";

import Marquee from './utils/Marquee.js'

// import SlideMenu from './utils/slide-menu.js';

import Swiper from 'swiper/bundle';
import 'swiper/css/bundle';

gsap.registerPlugin(ScrollTrigger,ScrollToPlugin,MotionPathPlugin,TextPlugin,CustomEase,SplitText);

// let mqDesktop = window.matchMedia("(min-width: 1024px)");

window.gsap = gsap;
window.Swiper = Swiper;

const isTouch = window.matchMedia('(max-width: 768px)').matches;

if (!isTouch) {
  const lenis = new Lenis({});

 lenis.on('scroll', ScrollTrigger.update)

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000)
  })

  gsap.ticker.lagSmoothing(0)
}

ScrollTrigger.scrollerProxy(document.body, {
  // scrollTop(value) {
  //   if (arguments.length) {
  //     window.lenis.scrollTo(value)
  //   }
  //   return window.scrollY
  // },
  getBoundingClientRect() {
    return {
      top: 0,
      left: 0,
      width: window.innerWidth,
      height: window.innerHeight,
    }
  },
})

ScrollTrigger.refresh();

document.addEventListener("DOMContentLoaded", function () {

    createFluidBlob({
        element: "#heroBlob",
        wrapper: "#blob-wrapper",
        svg: ".mask-svg",
        mode: "mouse",
    });

    createFluidBlob({
        element: "#aboutBlob",
        mode: "static"
    });

function createFluidBlob(options) {

    const svgPath = document.querySelector(options.element);

    if (!svgPath) return;

    const mode = options.mode || "static";

    let isHovered = mode !== "mouse" ? true : false;

    const svg = options.svg
        ? document.querySelector(options.svg)
        : svgPath.closest("svg");

    const blobWrapper = options.wrapper
        ? document.querySelector(options.wrapper)
        : null;

    const config = {
        ease: 0.08,
        stretchMultiplier: 0.05,
        maxStretch: 1.2,
        minScale: 0.8,
        startX: 350,
        startY: 85,
        baseRadius: 42,
        idleThreshold: 35,
    };

    let mouse = {
        x: config.startX,
        y: config.startY
    };

    let pos = {
        x: config.startX,
        y: config.startY
    };

    let vel = { x: 0, y: 0 };

    const blobState = {
        factor: 1,
        baseScale: 1
    };

    let framesSinceMove = 0;
    let isMoving = false;

    // =====================================================
    // HERO / MOUSE MODE
    // =====================================================

    let setX, setY, setRotate, setScaleX, setScaleY;

    if (mode === "mouse" && blobWrapper) {

        setX = gsap.quickSetter(blobWrapper, "x", "px");
        setY = gsap.quickSetter(blobWrapper, "y", "px");
        setRotate = gsap.quickSetter(blobWrapper, "rotate", "deg");
        setScaleX = gsap.quickSetter(blobWrapper, "scaleX");
        setScaleY = gsap.quickSetter(blobWrapper, "scaleY");

        gsap.set(blobWrapper, {
            x: config.startX,
            y: config.startY,
            transformOrigin: "50% 50%"
        });

        const heroSection =
            svg.closest(".hero-section") || document;

        heroSection.addEventListener("mousemove", (e) => {
            isHovered = true;

            gsap.to(blobWrapper, {
                autoAlpha: 1,
                duration: 0.4,
                ease: "power2.out"
            });

            const point = svg.createSVGPoint();

            point.x = e.clientX;
            point.y = e.clientY;

            const transformed =
                point.matrixTransform(
                    svg.getScreenCTM().inverse()
                );

            mouse.x = transformed.x;
            mouse.y = transformed.y;

            framesSinceMove = 0;
        });

        heroSection.addEventListener("mouseleave", () => {

            isHovered = false;

            gsap.to(blobWrapper, {
                autoAlpha: 0,
                duration: 0.4,
                ease: "power2.out"
            });
        });
    }

    // =====================================================
    // STATIC MODE
    // =====================================================

    if (mode === "static") {

        pos.x = 400;
        pos.y = 450;

        // gsap.to(pos, {
        //     x: gsap.utils.random(-40, 40),
        //     y: gsap.utils.random(-40, 40),
        //     duration: 6,
        //     repeat: -1,
        //     yoyo: true,
        //     ease: "sine.inOut"
        // });
    }

    // =====================================================
    // CREATE BLOB
    // =====================================================

    const blob = createBlob({
        numPoints: 
          mode === "static" ? 13 : 10,
        minRadius:
            mode === "static" ? 350 : 45,
        maxRadius:
            mode === "static" ? 450 : 48,
        minDuration: 
          mode === "static" ? 3 : 1.2,
        maxDuration:
          mode === "static" ? 4.2 : 2.0,
    });

    // =====================================================
    // TICKER
    // =====================================================

    gsap.ticker.add(() => {

        // ==========================================
        // MOUSE MODE
        // ==========================================
        if (mode === "mouse" && !isHovered) return;

        if (mode === "mouse") {

            const lastX = pos.x;
            const lastY = pos.y;

            pos.x +=
                (mouse.x - pos.x) * config.ease;

            pos.y +=
                (mouse.y - pos.y) * config.ease;

            vel.x = pos.x - lastX;
            vel.y = pos.y - lastY;

            const speed = Math.sqrt(
                vel.x * vel.x +
                vel.y * vel.y
            );

            const angle =
                Math.atan2(vel.y, vel.x) *
                (180 / Math.PI);

            if (
                speed > 0.2 ||
                framesSinceMove < config.idleThreshold
            ) {

                if (!isMoving) {

                    isMoving = true;

                    gsap.killTweensOf(blobState);

                    gsap.to(blobState, {
                        factor: 0,
                        baseScale: 0.75,
                        duration: 0.3,
                        ease: "expo.out",
                        overwrite: true
                    });
                }

                framesSinceMove++;

            } else {

                if (isMoving && speed < 0.1) {

                    isMoving = false;

                    gsap.to(blobState, {
                        factor: 1,
                        baseScale: 1,
                        duration: 1.8,
                        ease: "elastic.out(0.8, 0.5)",
                        overwrite: true
                    });
                }
            }

            setX(pos.x);
            setY(pos.y);

            const scale = blobState.baseScale;

            if (speed > 0.1) {

                const stretch =
                    gsap.utils.clamp(
                        1,
                        config.maxStretch,
                        1 + (
                            speed *
                            config.stretchMultiplier
                        )
                    );

                const squash =
                    gsap.utils.clamp(
                        config.minScale,
                        1,
                        1 - (
                            speed *
                            config.stretchMultiplier
                        )
                    );

                setRotate(angle);
                setScaleX(stretch * scale);
                setScaleY(squash * scale);

            } else {

                setRotate(0);
                setScaleX(scale);
                setScaleY(scale);
            }
        }

        // ==========================================
        // UPDATE PATH
        // ==========================================

        const pathData = blob.points.map(p => {

            const currentRadius =
                mode === "mouse"
                    ? config.baseRadius +
                      (
                          p.liveRadius -
                          config.baseRadius
                      ) *
                      blobState.factor
                    : p.liveRadius;
                mode === "static"
                    ? config.baseRadius +
                      (
                          p.liveRadius -
                          config.baseRadius
                      ) *
                      blobState.factor
                    : p.liveRadius;
            if (mode === "mouse") {

              return {
                  x:
                      Math.cos(p.angle) *
                      currentRadius,
  
                  y:
                      Math.sin(p.angle) *
                      currentRadius
              };
            } else {
                return {
                  // x: pos.x + Math.cos(p.angle) * currentRadius,
                  // y: pos.y + Math.sin(p.angle) * currentRadius
                  x: pos.x + Math.cos(p.angle) * currentRadius * 1.35,
                  y: pos.y + Math.sin(p.angle) * currentRadius * .9
                }
            }
        });

        svgPath.setAttribute(
            "d",
            cardinal(pathData, true, 1)
        );
    });

    // =====================================================
    // CREATE BLOB
    // =====================================================

    function createBlob(options) {

        let points = [];

        let slice =
            (Math.PI * 2) /
            options.numPoints;

        for (
            let i = 0;
            i < options.numPoints;
            i++
        ) {

            let p = {
                angle: i * slice,
                liveRadius:
                    mode === "static"
                        ? gsap.utils.random(
                              options.minRadius,
                              options.maxRadius
                          )
                        : config.baseRadius
            };

            gsap.to(p, {
                liveRadius: gsap.utils.random(
                    options.minRadius,
                    options.maxRadius
                ),

                duration: gsap.utils.random(
                    options.minDuration,
                    options.maxDuration
                ),

                repeat: -1,
                yoyo: true,
                ease: "sine.inOut"
            });

            points.push(p);
        }

        return { points };
    }

    // =====================================================
    // CARDINAL SPLINE
    // =====================================================

    function cardinal(data, closed, tension) {

        if (data.length < 1)
            return "M0 0";

        let size = data.length;

        let path =
            `M${data[0].x} ${data[0].y} C`;

        for (let i = 0; i < size; i++) {

            let p0 =
                data[
                    (i - 1 + size) % size
                ];

            let p1 = data[i];

            let p2 =
                data[
                    (i + 1) % size
                ];

            let p3 =
                data[
                    (i + 2) % size
                ];

            let x1 =
                p1.x +
                (
                    (p2.x - p0.x) / 6
                ) * tension;

            let y1 =
                p1.y +
                (
                    (p2.y - p0.y) / 6
                ) * tension;

            let x2 =
                p2.x -
                (
                    (p3.x - p1.x) / 6
                ) * tension;

            let y2 =
                p2.y -
                (
                    (p3.y - p1.y) / 6
                ) * tension;

            path += `
                ${x1} ${y1}
                ${x2} ${y2}
                ${p2.x} ${p2.y}
            `;
        }

        return closed
            ? path + "z"
            : path;
    }
  }

  // MARQUEE PAUSE/PLAY BASED ON SECTION VISIBILITY
  document.querySelectorAll('.section').forEach(section => {
      const marquees = section.querySelectorAll('.marquee');
      if (!marquees.length) return;

      const ensureMarquees = () => {
          marquees.forEach(el => {
              if (!el._marquee) {
                  el._marquee = new Marquee(el);
              }
          });
      };

      const updateState = () => {
          const isVisible = section.classList.contains('-is-visible');

          marquees.forEach(el => {
              const marquee = el._marquee;

              if (!marquee) return;

              isVisible ? marquee.play() : marquee.pause();
          });
      };

      // 🔹 init once
      ensureMarquees();

      // 🔹 sync initial state
      updateState();

      // 🔹 watch for class changes
      const observer = new MutationObserver(mutations => {
          mutations.forEach(mutation => {
              if (mutation.attributeName === 'class') {
                  updateState();
              }
          });
      });

      observer.observe(section, {
          attributes: true,
          attributeFilter: ['class'],
      });
  });

  function parallaxInit() {
        const mm = gsap.matchMedia();

        gsap.utils.toArray(".parallax-image").forEach((img) => {
            const container = img.parentElement.parentElement;
            const delay = parseFloat(img.dataset.delay) || 0;
            if (!container) return;

            gsap.from(img, {
            autoAlpha: 0,
            duration: 1,
            delay: delay,
            scrollTrigger: {
                trigger: container,
                start: "top 85%"
            }
            });

            mm.add("(min-width:1024px)", () => {
            const create = () => {
                const scale = gsap.getProperty(img, "scale") || 1;
                const heightDiff = img.offsetHeight * scale - container.offsetHeight;
                // const diff = img.offsetHeight - container.offsetHeight;

                if (heightDiff <= 0) return;

                return gsap.fromTo(img,
                { 
                    y: -heightDiff / 1.5,
                 },
                {
                    y: heightDiff / 1.5,
                    ease: "none",
                    scrollTrigger: {
                        trigger: container,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: true,
                        // markers: true,
                    }
                }
                );
            };

            img.complete ? create() : img.addEventListener("load", create, { once: true });
            });
        });
    }
    parallaxInit();
});