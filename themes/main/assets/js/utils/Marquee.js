import { gsap } from "gsap";

export default class Marquee {
    constructor(target, options = {}) {
        this.container = 
            typeof target === "string"
                ? document.querySelector(target)
                : target;

        if (!this.container) return;

        this.inner = this.container.querySelector(".marquee__item");
        if (!this.inner) return;

        let speed = this.container.dataset.speed || '50';
        let direction = this.container.dataset.direction || 'left';

        const defaults = {
            speed,
            direction, // "left" | "right"
        };

        this.options = { ...defaults, ...options };
        this.items = Array.from(this.inner.children);

        this.cloneItems();
        this.setAnimation();
        window.addEventListener("resize", () => this.refresh());
    }

    cloneItems() {
        this.inner.innerHTML += this.inner.innerHTML;
    }

    setAnimation() {
        const totalWidth = this.inner.scrollWidth / 2;
        const duration = totalWidth / this.options.speed;

        const fromX = this.options.direction === "right" ? -totalWidth : 0;
        const toX = this.options.direction === "right" ? 0 : -totalWidth;

        this.timeline = gsap.fromTo(
            this.inner,
            { x: fromX },
            {
                x: toX,
                duration,
                ease: "none",
                repeat: -1,
            }
        );
    }

    pause() {
        this.timeline?.pause();
    }

    play() {
        this.timeline?.play();
    }

    refresh() {
        if (this.timeline) this.timeline.kill();
        gsap.set(this.inner, { x: 0 });
        this.setAnimation();
    }
}