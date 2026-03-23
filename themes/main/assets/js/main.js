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
  const lenis = new Lenis({
    duration: 1.4,
    smoothWheel: true,
    smoothTouch: false,
    lerp: 0.08,
    wheelMultiplier: 1,
  });

 lenis.on('scroll', ScrollTrigger.update)

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000)
  })

  gsap.ticker.lagSmoothing(0)

  // Optional: expose globally (useful for debugging)
  window.lenis = lenis;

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
    ease: 0.07,             // Lower = lazier/smoother follow
    stretchMultiplier: .05, // How much it stretches based on velocity
    maxStretch: 1,        // Cap the deformation
    minScale: 0.7,           // How thin it gets when stretching
    startX: 350,
    startY: 80
  };

  // State management
  let mouse = { x: config.startX, y: config.startY };
  let pos = { x: config.startX, y: config.startY };
  let vel = { x: 0, y: 0 };
  let isMoving = false; // Track if we should follow mouse yet

  let blob1 = createBlob({
    element: svgPath,
    numPoints: 6,
    minRadius: 40,
    maxRadius: 45,
    minDuration: 1.5,
    maxDuration: 2.5
  });

  const setX = gsap.quickSetter(blobWrapper, "x", "px");
  const setY = gsap.quickSetter(blobWrapper, "y", "px");
  const setRotate = gsap.quickSetter(blobWrapper, "rotate", "deg");
  const setScaleX = gsap.quickSetter(blobWrapper, "scaleX");
  const setScaleY = gsap.quickSetter(blobWrapper, "scaleY");

  // 1. INITIAL REVEAL ANIMATION
  // Set initial position and state
  gsap.set(blobWrapper, { 
    x: config.startX, 
    y: config.startY, 
    autoAlpha: 0, 
    scale: 0.06, 
    transformOrigin: "50% 50%" 
  });

  // The "Pop" entrance on page load
  gsap.to(blobWrapper, {
    autoAlpha: 1,
    scale: 1,
    duration: 1.2,
    ease: "elastic.out(1, 0.5)", // Custom elastic effect
    delay: 0.2
  });

  // 2. MOUSE TRACKING
  hero.addEventListener("mousemove", (e) => {
    isMoving = true; // Once moved, start the following logic
    const point = svg.createSVGPoint();
    point.x = e.clientX;
    point.y = e.clientY;
    const transformed = point.matrixTransform(svg.getScreenCTM().inverse());
    
    mouse.x = transformed.x;
    mouse.y = transformed.y;
  });

  // 3. ANIMATION TICKER
  gsap.ticker.add(() => {
    // We calculate movement even if not inside, 
    // but the target (mouse) only updates when user interacts
    const lastX = pos.x;
    const lastY = pos.y;
    
    // Lerp towards current mouse (or start position if mouse hasn't moved)
    pos.x += (mouse.x - pos.x) * config.ease;
    pos.y += (mouse.y - pos.y) * config.ease;

    vel.x = pos.x - lastX;
    vel.y = pos.y - lastY;
    
    const speed = Math.sqrt(vel.x * vel.x + vel.y * vel.y);
    const angle = Math.atan2(vel.y, vel.x) * (180 / Math.PI);

    const stretch = gsap.utils.clamp(1, config.maxStretch, 1 + (speed * config.stretchMultiplier));
    const squash = gsap.utils.clamp(config.minScale, 1, 1 - (speed * config.stretchMultiplier));

    setX(pos.x);
    setY(pos.y);
    
    // Only rotate/stretch if there is significant movement
    if (speed > 0.1) {
      setRotate(angle);
      setScaleX(stretch);
      setScaleY(squash);
    } else {
      // Smoothly return to 0 rotation and 1 scale when stopping
      setRotate(0);
      setScaleX(1);
      setScaleY(1);
    }
  });

  // Create Blob Utility
  function createBlob(options) {
    let points = [];
    let slice = (Math.PI * 2) / options.numPoints;

    for (let i = 0; i < options.numPoints; i++) {
      let p = {
        angle: i * slice,
        radius: gsap.utils.random(options.minRadius, options.maxRadius),
      };

      gsap.to(p, {
        radius: gsap.utils.random(options.minRadius, options.maxRadius),
        duration: gsap.utils.random(options.minDuration, options.maxDuration),
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
      points.push(p);
    }

    gsap.ticker.add(() => {
      let pathData = points.map(p => ({
        x: Math.cos(p.angle) * p.radius,
        y: Math.sin(p.angle) * p.radius
      }));
      options.element.setAttribute("d", cardinal(pathData, true, 1));
    });

    return options;
  }

  // Cardinal Spline Utility
  function cardinal(data, closed, tension) {
    if (data.length < 1) return "M0 0";
    let size = data.length - (closed ? 0 : 1);
    let path = "M" + data[0].x + " " + data[0].y + " C";
    for (let i = 0; i < size; i++) {
      let p0 = data[(i - 1 + size) % size], p1 = data[i], p2 = data[(i + 1) % size], p3 = data[(i + 2) % size];
      let x1 = p1.x + (p2.x - p0.x) / 5 * tension, y1 = p1.y + (p2.y - p0.y) / 5 * tension;
      let x2 = p2.x - (p3.x - p1.x) / 5 * tension, y2 = p2.y - (p3.y - p1.y) / 5 * tension;
      path += ` ${x1} ${y1} ${x2} ${y2} ${p2.x} ${p2.y}`;
    }
    return closed ? path + "z" : path;
  }
});