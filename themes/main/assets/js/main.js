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
  scrollTop(value) {
    if (arguments.length) {
      window.lenis.scrollTo(value)
    }
    return window.scrollY
  },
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
  const hero = document.querySelector(".hero-section");
  const svg = document.querySelector(".mask-svg");
  const svgPath = document.querySelector("#path1");
  const blobWrapper = document.querySelector("#blob-wrapper");

  if (!hero || !svg || !svgPath) return;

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

  // CRITICAL: Initialize pos to startX/Y so the ticker doesn't "jump" on frame 1
  let mouse = { x: config.startX, y: config.startY };
  let pos = { x: config.startX, y: config.startY };
  let vel = { x: 0, y: 0 };
  
  const blobState = { factor: 0, baseScale: 1 }; 
  let framesSinceMove = 0;
  let isMoving = false;
  let entranceComplete = false;

  const setX = gsap.quickSetter(blobWrapper, "x", "px");
  const setY = gsap.quickSetter(blobWrapper, "y", "px");
  const setRotate = gsap.quickSetter(blobWrapper, "rotate", "deg");
  const setScaleX = gsap.quickSetter(blobWrapper, "scaleX");
  const setScaleY = gsap.quickSetter(blobWrapper, "scaleY");

  // 1. CLEAN ENTRANCE
  // We set autoAlpha 0 and scale 0, but the POSITION is handled by the Ticker immediately
  gsap.set(blobWrapper, { 
    autoAlpha: 1, 
    scale: 0, 
    transformOrigin: "50% 50%" 
  });

  const entranceTl = gsap.timeline({ 
    onComplete: () => { entranceComplete = true; }
  });

  entranceTl
    .to(blobWrapper, {
      factor: 1.5, 
      autoAlpha: 1, 
      scale: 1, 
      duration: 1, 
      ease: "back.out(.2)" 
    })
    .to(blobState, {
      factor: 1.5,
      duration: 1.5,
      ease: "back.out(.2)"
    }, "-=75"); // Overlap the bloom with the tail of the entrance

  const blob = createBlob({
    element: svgPath,
    numPoints: 10,
    minRadius: 45,
    maxRadius: 48,
    minDuration: 1.2,
    maxDuration: 2.0
  });

  // 2. MOUSE EVENT
  hero.addEventListener("mousemove", (e) => {
    // If user moves mouse mid-entrance, snap entrance to end to prevent fighting
    if (!entranceComplete) { 
      entranceTl.progress(1); 
      entranceComplete = true; 
    }

    const point = svg.createSVGPoint();
    point.x = e.clientX;
    point.y = e.clientY;
    const transformed = point.matrixTransform(svg.getScreenCTM().inverse());
    
    mouse.x = transformed.x;
    mouse.y = transformed.y;
    
    framesSinceMove = 0;
  });

  // 3. TICKER
  gsap.ticker.add(() => {
    // Ticker handles position from Frame 1, even during entrance
    const lastX = pos.x;
    const lastY = pos.y;
    pos.x += (mouse.x - pos.x) * config.ease;
    pos.y += (mouse.y - pos.y) * config.ease;

    vel.x = pos.x - lastX;
    vel.y = pos.y - lastY;
    const speed = Math.sqrt(vel.x * vel.x + vel.y * vel.y);
    const angle = Math.atan2(vel.y, vel.x) * (180 / Math.PI);

    // Logic for State Transitions
    if (speed > 0.2 || framesSinceMove < config.idleThreshold) {
      if (!isMoving && entranceComplete) { // Only switch to move-mode if entrance is done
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
      if (isMoving && entranceComplete && speed < 0.1) {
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

    // Apply X and Y every single frame
    setX(pos.x);
    setY(pos.y);
    
    // Only apply Ticker Scaling (Stretch/Squash) after entrance finishes
    if (entranceComplete) {
      const scale = blobState.baseScale;
      if (speed > 0.1) {
        const stretch = gsap.utils.clamp(1, config.maxStretch, 1 + (speed * config.stretchMultiplier));
        const squash = gsap.utils.clamp(config.minScale, 1, 1 - (speed * config.stretchMultiplier));
        setRotate(angle);
        setScaleX(stretch * scale);
        setScaleY(squash * scale);
      } else {
        setRotate(0);
        setScaleX(scale);
        setScaleY(scale);
      }
    }

    // Path Update
    const pathData = blob.points.map(p => {
      const currentRadius = config.baseRadius + (p.liveRadius - config.baseRadius) * blobState.factor;
      return {
        x: Math.cos(p.angle) * currentRadius,
        y: Math.sin(p.angle) * currentRadius
      };
    });
    svgPath.setAttribute("d", cardinal(pathData, true, 1));
  });

  // UTILITIES (Unchanged)
  function createBlob(options) {
    let points = [];
    let slice = (Math.PI * 2) / options.numPoints;
    for (let i = 0; i < options.numPoints; i++) {
      let p = { angle: i * slice, liveRadius: config.baseRadius };
      gsap.to(p, {
        liveRadius: gsap.utils.random(options.minRadius, options.maxRadius),
        duration: gsap.utils.random(options.minDuration, options.maxDuration),
        repeat: -1, yoyo: true, ease: "sine.inOut"
      });
      points.push(p);
    }
    return { points };
  }

  function cardinal(data, closed, tension) {
    if (data.length < 1) return "M0 0";
    let size = data.length;
    let path = `M${data[0].x} ${data[0].y} C`;
    for (let i = 0; i < size; i++) {
      let p0 = data[(i - 1 + size) % size], p1 = data[i], p2 = data[(i + 1) % size], p3 = data[(i + 2) % size];
      let x1 = p1.x + (p2.x - p0.x) / 6 * tension, y1 = p1.y + (p2.y - p0.y) / 6 * tension;
      let x2 = p2.x - (p3.x - p1.x) / 6 * tension, y2 = p2.y - (p3.y - p1.y) / 6 * tension;
      path += ` ${x1} ${y1} ${x2} ${y2} ${p2.x} ${p2.y}`;
    }
    return closed ? path + "z" : path;
  }
});