import Lenis from "lenis";

import { gsap } from "gsap";

import { CustomEase } from "gsap/CustomEase";

import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { TextPlugin } from "gsap/TextPlugin";

// SMOOTH SCROLL FOR INNER SCROLLABLE CONTAINERS
const scrollContainer = document.querySelector('.overflow-y-scroll');

if(scrollContainer) {
    const lenisInnerContainer = new Lenis({
        wrapper: scrollContainer,
        content: scrollContainer,
        smooth: true,
        lerp: 0.1, // Adjust for desired smoothness
        wheelMultiplier: 1, // Adjust for scroll speed
    });
    
    function raf(time) {
        lenisInnerContainer.raf(time);
        requestAnimationFrame(raf);
    }
    
    requestAnimationFrame(raf);
}

gsap.registerPlugin(
    Flip,
    ScrollTrigger,
    ScrollToPlugin,
    MotionPathPlugin,
    TextPlugin,
    CustomEase,
);

window.gsap = gsap;

const lenis = new Lenis({});
window.lenis = lenis;

lenis.on("scroll", ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

document.querySelectorAll(".anchor").forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
        e.preventDefault();
        lenis.scrollTo(this.getAttribute("href"));
    });
});

class Modal {
    constructor(id, triggerSelector, isLoginModal) {
        this.modal = document.getElementById(id);
        this.triggers = document.querySelectorAll(`.${triggerSelector}`);

        if (!this.modal || !this.triggers || this.triggers.length === 0) {
            return;
        }

        this.closeBtn = this.modal.querySelector('.close-btn');
        this.modalContent = this.modal.querySelector('.modal-content');
        this.video = this.modal.querySelector('video');

        this.clickedTrigger = null;

        this.triggers.forEach(trigger => {
            trigger.addEventListener('click', (event) => {
                event.preventDefault();
                this.clickedTrigger = trigger;
                this.handleTriggerClick();
            });
        });

        this.closeBtn.addEventListener('click', () => {
            this.closeModal();
        });

        this.modal.addEventListener('click', (event) => this.handleClickOutside(event));
        document.addEventListener('keydown', (event) => this.handleKeyDown(event));
    }

    handleTriggerClick() {
        this.openModal();
    }

    openModal() {
        if (this.video) {
            this.video.play();
            this.video.muted = !this.video.muted;
        }
        this.modal.classList.add('open');
    }

    closeModal() {
        if (this.video) {
            this.video.pause();
            this.video.muted = !this.video.muted;
        }
        this.modal.classList.remove('open');
    }

    handleClickOutside(event) {
        if (event.target === this.modal) {
            this.closeModal();
        }
    }

    handleKeyDown(event) {
        if (event.key === 'Escape') {
            this.closeModal();
        }
    }
}

window.addEventListener("DOMContentLoaded", () => {

    const missionModal = new Modal('missionModal', 'missionModalTrigger');
    const visionModal = new Modal('visionModal', 'visionModalTrigger');


    const revealAnim = () => {
        let animSection = document.querySelectorAll(".reveal-anim");

        animSection.forEach((section) => {
            let revealFadeIn = section.querySelectorAll(".reveal-fade-in");
            let revealIMGWrapper = section.querySelectorAll(
                ".reveal-img-wrapper",
            );

            // Set initial state for all .reveal-fade-in elements
            revealFadeIn.forEach((item) => {
                gsap.set(item, { autoAlpha: 0 });
            });

            revealIMGWrapper.forEach((wrapper) => {
                let revealIMG = wrapper.querySelector(".reveal-img");
                let revealIMGOverlay = wrapper.querySelector(
                    ".reveal-img-overlay",
                );
                let duration = revealIMG.getAttribute("data-duration");

                let imageTl = gsap.timeline({
                    scrollTrigger: {
                        trigger: wrapper,
                        start: "top 80%", // Trigger when the top of the element is 80% in view
                        toggleActions: "play none none none", // Reverse on scroll up
                        // markers: true,
                    },
                });

                if (revealIMG.classList.contains("reveal-img--right")) {
                    let setOverlayValues = gsap.set(revealIMGOverlay, {
                        scaleX: 0,
                        transformOrigin: "left",
                    });
                    let setImageValues = gsap.set(revealIMG, { autoAlpha: 0 });

                    imageTl.add(setOverlayValues, setImageValues);

                    imageTl.fromTo(
                        revealIMGOverlay,
                        {
                            "border-top-right-radius": "50%",
                            "border-bottom-right-radius": "50%",
                        },
                        {
                            scaleX: 1,
                            ease: "expo.Out",
                            duration: duration,
                            "border-top-right-radius": "0%",
                            "border-bottom-right-radius": "0%",
                        },
                    );

                    imageTl
                        .to(
                            revealIMGOverlay,
                            {
                                scaleX: 0,
                                ease: "sine.inOut",
                                duration: duration,
                                transformOrigin: "right",
                            },
                            ">+.5",
                        )

                        .to(
                            revealIMG,
                            {
                                autoAlpha: 1,
                                scale: 1,
                                duration: duration,
                                ease: "sine.out",
                            },
                            "<+.15",
                        ) // Overlap animations slightly for a smoother transition
                        .to(
                            revealIMGOverlay,
                            {
                                autoAlpha: 0,
                                duration: 0.3,
                            },
                            "-=0.2",
                        );
                } else {
                    let setOverlayValues = gsap.set(revealIMGOverlay, {
                        scaleY: 0,
                        transformOrigin: "top",
                    });
                    let setImageValues = gsap.set(revealIMG, { autoAlpha: 0 });

                    imageTl.add(setOverlayValues, setImageValues);

                    imageTl
                        .to(revealIMGOverlay, {
                            scaleY: 1,
                            ease: "sine.inOut",
                            duration: duration,
                        })
                        .to(
                            revealIMGOverlay,
                            {
                                scaleY: 0,
                                ease: "sine.inOut",
                                transformOrigin: "bottom",
                                duration: duration,
                            },
                            ">",
                        )
                        .fromTo(
                            revealIMG,
                            {
                                autoAlpha: 0,
                            },
                            {
                                autoAlpha: 1,
                                scale: 1,
                                duration: duration,
                                ease: "sine.out",
                            },
                            "<+.15",
                        ) // Overlap animations slightly for a smoother transition
                        .to(
                            revealIMGOverlay,
                            {
                                autoAlpha: 0,
                                duration: 0.3,
                            },
                            "-=0.2",
                        );
                }
            });

            // IMAGE REVEAL
            // revealIMG.forEach(image => {
            //     if (image.classList.contains('reveal-img--right')) {
            //         gsap.set(image, {clipPath: 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)'});
            //     } else if (image.classList.contains('reveal-img--left')) {
            //         gsap.set(image, {clipPath: 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)'});
            //     } else if (image.classList.contains('reveal-img--top')) {
            //         gsap.set(image, {clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)'});
            //     } else if (image.classList.contains('reveal-img--bottom')) {
            //         gsap.set(image, {clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)'});
            //     }

            //     gsap.to(image, {
            //         clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
            //         autoAlpha: 1,
            //         scale: 1,
            //         duration: 1.05,
            //         ease: 'smooth',
            //         scrollTrigger: {
            //             trigger: image,
            //             scrub: false,
            //             start: "center-=20% bottom-=20%",
            //             end: "top top+=80%",
            //             // markers: true,
            //             invalidateOnRefresh: true,
            //         },
            //     });
            // });

            // FADE IN LEFT,RIGHT & UP
            revealFadeIn.forEach((item) => {
                gsap.set(item, { autoAlpha: 0 });
                if (item.classList.contains("reveal-fade-in--right")) {
                    gsap.set(item, { autoAlpha: 0, xPercent: -10 });
                } else if (item.classList.contains("reveal-fade-in--left")) {
                    gsap.set(item, { autoAlpha: 0, xPercent: 10 });
                } else if (item.classList.contains("reveal-fade-in--up")) {
                    gsap.set(item, { autoAlpha: 0, yPercent: 10 });
                }

                gsap.to(item, {
                    autoAlpha: 1,
                    xPercent: 0,
                    scale: 1,
                    duration: 0.7,
                    ease: "expo.easeInOut",
                    scrollTrigger: {
                        trigger: item,
                        scrub: false,
                        start: "top bottom",
                        end: "top top+=80%",
                        // markers: true,
                        invalidateOnRefresh: true,
                    },
                });

                if (item.classList.contains("reveal-fade-in--up")) {
                    gsap.to(item, {
                        autoAlpha: 1,
                        yPercent: 0,
                        duration: 0.7,
                        ease: "sine.out",
                        scrollTrigger: {
                            trigger: item,
                            scrub: false,
                            start: "top bottom",
                            end: "top top+=80%",
                            // markers: true,
                            invalidateOnRefresh: true,
                        },
                    });
                }
            });
        });
    };

    let data = sessionStorage.getItem("loader");
    const preloader = document.querySelector(".preloader");
    let preloaderLogoDark = document.querySelector(".preload-logo-dark");

    if (data) {
        // Skip preloader
        preloader?.remove();
        revealAnim(); // ← Just run directly
    } else {
        function hero() {
            let preloaderTL = gsap.timeline({});

            // PRELOADER animations
            preloaderTL.fromTo(
                preloaderLogoDark,
                {
                    autoAlpha: 0,
                },
                {
                    display: "block",
                    autoAlpha: 1,
                },
            );

            preloaderTL.fromTo(
                preloaderLogoDark,
                {
                    clipPath: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
                },
                {
                    clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
                    duration: 1.7,
                    ease: "Expo.easeInOut",
                },
            );

            preloaderTL.to(".preloader-logo-wrapper", {
                autoAlpha: 0,
                duration: 0.7,
                ease: "Expo.easeOut",
            });

            preloaderTL.fromTo(
                ".preloader",
                {
                    transformOrigin: "top",
                },
                {
                    yPercent: 0,
                    scaleY: 0,
                    transformOrigin: "bottom",
                    duration: 1.4,
                    ease: "Expo.easeInOut",
                },
                "<",
            );

            preloaderTL
                .call(
                    () => {
                        revealAnim();
                    },
                    null,
                    preloaderTL.duration() - 0.4,
                )

                // Remove preloader at the very end
                .call(() => {
                    preloader?.remove();
                });
        }

        hero();
    }

    sessionStorage.setItem("loader", "true");

    const offsetTop = () => {
        let header = document.querySelector(".site-header");
        let offsetTop = document.querySelector(".offset-top");

        if (!header) return;
        if (!offsetTop) return;

        offsetTop.style.marginTop = `${header.offsetHeight}px`;
    };

    offsetTop();

    let desktopMQ = window.matchMedia("(min-width:1024px)");
    // init nav menu
    const mobileMenu = () => {
        let button = document.querySelector(".menuBtn");
        let body = document.body;
        let header = document.querySelector(".site-header");
        let logo = header.querySelector(".header-logo img");
        let logoDark = logo.getAttribute("data-dark");
        let logoLight = logo.getAttribute("data-light");
        let headerHeight = header.offsetHeight;
        let menuElement = document.getElementById("mobile-menu");
        let menu = new SlideMenu(menuElement);

        menuElement.style.marginTop = headerHeight + "px";

        if (!button) return;

        button.addEventListener("click", () => {
            header.style.top = "0";

            button.classList.toggle("active");
            header.classList.toggle("active");
            // menu.classList.toggle('active');
            body.classList.toggle("freeze");

            // if( header.classList.contains('active')) {
            //     header.classList.add('dark');
            //     header.classList.remove('transparent');
            //     logo.setAttribute('src', logoDark);

            // } else {

            // }

            if (body.classList.contains("freeze")) {
                lenis.stop();
            } else {
                lenis.start();
            }

            if (button.classList.contains("active")) {
                menu.open();
            } else {
                menu.close();
            }
        });
    };

    mobileMenu();

    const initHeader = () => {
        let header = document.querySelector(".site-header");
        let headerHeight = header.offsetHeight;

        // DROPDOWN
        let dropdownParents = header.querySelectorAll(".dropdown-parent");

        if (desktopMQ.matches) {
            dropdownParents.forEach((parent) => {
                let dropdownMenu = parent.querySelector(".dropdown-menu");

                const remInPx = parseFloat(
                    getComputedStyle(document.documentElement).fontSize,
                ); // 1rem in px
                const headerHeightRem = headerHeight / remInPx;

                dropdownMenu.style.top = `${headerHeightRem}rem`;

                gsap.set(dropdownMenu, { autoAlpha: 0, yPercent: 5 });

                function revealDropdown() {
                    if (dropdownMenu.classList.contains("visible")) {
                        parent.classList.add("active");
                        gsap.to(dropdownMenu, {
                            yPercent: 0,
                            autoAlpha: 1,
                            duration: 0.3,
                        });
                    } else {
                        parent.classList.remove("active");
                        gsap.to(dropdownMenu, {
                            yPercent: 5,
                            autoAlpha: 0,
                            duration: 0.3,
                            ease: "Expo.easeInOut",
                        });
                    }
                }

                parent.addEventListener("mouseover", () => {
                    dropdownMenu.classList.add("visible");
                    revealDropdown();
                });

                parent.addEventListener("mouseleave", () => {
                    dropdownMenu.classList.remove("visible");
                    revealDropdown();
                });
            });
        }

        let animation = null;
        let hasPlayed = false;
        let lastScrollY = window.scrollY;

        let lottieLogo = document.querySelector(".gespi-logo--small");
        let lottieLogoPath = lottieLogo.getAttribute('data-path');
        let logo = document.querySelector(".header-logo .logo-big");

        if (!lottieLogo || !logo) return;

        function initLottieAnimation() {
            if (animation) return; // Already initialized

            // Prevent duplicate SVGs before initializing
            if (lottieLogo.querySelector("svg")) {
                console.log("SVG already exists, skipping init");
                return;
            }

            animation = lottie.loadAnimation({
                container: lottieLogo,
                renderer: "svg",
                loop: false,
                autoplay: false,
                path: lottieLogoPath,
            });

            console.log("✅ Lottie initialized");
        }
        initLottieAnimation();

        function playLottieOnceFromStart() {
            if (!animation || hasPlayed) return;

            animation.goToAndPlay(0, true);
            hasPlayed = true;

            console.log("Animation playing from start");
        }

        function resetLottieState() {
            if (animation) {
                animation.stop(); // Stop without destroying
            }
            hasPlayed = false;
        }

        // === SCROLL LISTENER ===
        window.addEventListener("scroll", () => {
            let scrollY = window.scrollY;

            if (scrollY > 20) {
                lottieLogo.classList.add("visible");
                logo.classList.remove("visible");
                playLottieOnceFromStart(); // play from 0 only once
            }

            if (scrollY <= 20) {
                lottieLogo.classList.remove("visible");
                logo.classList.add("visible");
                resetLottieState(); // stop and allow future replays
            }

            lastScrollY = scrollY;
        });

        // === RESIZE LISTENER ===
        window.addEventListener("resize", () => {
             if (window.scrollY > 20) {
                playLottieOnceFromStart();
            }
        });
    };

    initHeader();

    const initMarquee = () => {
        const marquee = document.querySelectorAll(".marquee");

        if (!marquee) return;

        marquee.forEach((item) => {
            const marqueeInner = item.querySelector(".marquee__inner");
            const marqueeContent =
                marqueeInner.querySelector(".marquee__content");

            // Duration
            const duration = item.getAttribute("data-marquee-duration");

            // Element Clone
            const clone1 = marqueeContent.cloneNode(true);
            const clone2 = marqueeContent.cloneNode(true);
            marqueeInner.append(clone1, clone2);

            // Marquee animation
            const marqueeContentAll =
                marqueeInner.querySelectorAll(".marquee__content");
            marqueeContentAll.forEach((element) => {
                gsap.to(element, {
                    x: "-101%",
                    repeat: -1,
                    duration: duration,
                    ease: "linear",
                });
            });
        });
    };
    initMarquee();

    // TEAM
    const teamInit = () => {
        let teamSection = document.querySelector('.team-section');
        
        if(!teamSection) return;

        let teamMembers = teamSection.querySelectorAll('.team-member');
        let teamFilterBtns = teamSection.querySelectorAll('.team-filter-btn');
        let teamParagraph = teamSection.querySelectorAll('.team-paragraph');
        
        
        teamFilterBtns.forEach(btn => {
            let btnPosition = btn.getAttribute('data-filter'); // Get the position from the button's data-filter
            
            btn.addEventListener('click', () => {
                // Remove "active" class from all buttons
                teamFilterBtns.forEach(button => {
                    button.classList.remove('active');
                });

                // Add "active" class to the clicked button
                btn.classList.add('active');

                teamParagraph.forEach(paragraph => {
                    paragraph.classList.remove('active');
                });

                teamParagraph.forEach(paragraph => {
                    let paragraphPosition = paragraph.getAttribute('data-id');

                    if (paragraphPosition == btnPosition) {
                        paragraph.classList.add('active');  // Add active class to the matching member
                    }

                    gsap.set(paragraph,{ autoAlpha: 0, yPercent: 5})

                    if(paragraph.classList.contains('active')) {
                        gsap.to(paragraph, {
                            yPercent: 0,
                            autoAlpha: 1,
                            duration: .3,
                            ease: 'power2.out',
                        });
                    } else {

                        gsap.to(paragraph, {
                            yPercent: 5,
                            autoAlpha: 0,
                            duration: .3,
                            ease: 'power2.out',
                        })
                    }
                });

                // First, remove the "active" class from all team members
                teamMembers.forEach(member => {
                    member.classList.remove('active');  // Remove active from all members
                });
    
                // Then, add "active" class to the member matching the button's filter
                teamMembers.forEach(member => {
                    let memberPosition = member.getAttribute('data-id').split(";");  // Assuming each member has a data-id attribute
                    console.log(memberPosition);
                    memberPosition.forEach(position => {
                        if (btnPosition == position) {
                            member.classList.add('active');  // Add active class to the matching member
                        }
                    });

                    gsap.set(member,{ autoAlpha: 0, yPercent: 5})

                    if(member.classList.contains('active')) {
                        gsap.to(member, {
                            yPercent: 0,
                            autoAlpha: 1,
                            duration: .3,
                            ease: 'power2.out',
                        });
                    } else {

                        gsap.to(member, {
                            yPercent: 5,
                            autoAlpha: 0,
                            duration: .3,
                            ease: 'power2.out',
                        })
                    }
                });

                ScrollTrigger.refresh();
                
            });
        });
    }
    teamInit();
    // TEAM

    // MAP HOVER
    const mapHoverInit = () => {
        let map = document.querySelector('.map-section');

        if(!map) return;

        let mapHoverBoxes = map.querySelectorAll('.hover-box');
        let boxHoverContent = map.querySelectorAll('.hover-box-content');
    
        mapHoverBoxes.forEach(box => {
            box.addEventListener('mouseenter', () => {
                box.classList.add('active');
    
                // Get the corresponding boxHoverContent based on the data-id of the hovered box
                let boxId = box.getAttribute('data-id');
                boxHoverContent.forEach(content => {
                    // Remove the "visible" class from all content first
                    content.classList.remove('visible');
    
                    // Add the "visible" class to the content that matches the data-id
                    if (content.getAttribute('data-id') === boxId) {
                        content.classList.add('visible');

                        let boxBound = box.getBoundingClientRect();

                        content.style.left = `${boxBound.left + window.scrollX - (content.offsetWidth / 3)}px`;
                        content.style.top = `${boxBound.top + window.scrollY - (content.offsetHeight * 1.2)}px`;


                        gsap.set(content, {
                            autoAlpha: 0,
                            yPercent: 5,
                        });

                        console.log(`${boxBound.top + window.scrollY - content.offsetHeight}px`);
                    }

                    if(content.classList.contains('visible')) {
                        gsap.to(content, {
                            yPercent: 0,
                            autoAlpha: 1,
                            duration: .3,
                            ease: 'power2.out',
                        })
                    } else {
                        gsap.to(content, {
                            yPercent: 5,
                            autoAlpha: 0,
                            duration: .3,
                            ease: 'power2.out',
                        })
                    }
                });
            });
    
            box.addEventListener('mouseleave', () => {
                box.classList.remove('active');
    
                // Remove the "visible" class from all content when hover ends
                boxHoverContent.forEach(content => {
                    content.classList.remove('visible');
                });
            });
        });
    }
    mapHoverInit();
    // MAP HOVER

    // PARALLAX ANIM
    // const parallaxInit = () => {
    //     let parallaxSections = document.querySelectorAll(".parallax-section");

    //     parallaxSections.forEach((section) => {
    //         let parallaxImages = section.querySelectorAll(".parallax-image");
    //         parallaxImages.forEach((image) => {
    //             let heightDiff =
    //                 image.offsetHeight - image.parentElement.offsetHeight;

    //             gsap.fromTo(
    //                 image,
    //                 {
    //                     y: -heightDiff,
    //                 },
    //                 {
    //                     y: 0,
    //                     ease: "none",
    //                     scrollTrigger: {
    //                         trigger: image,
    //                         scrub: true,
    //                         start: "top bottom",
    //                         end: () => "bottom center",
    //                         // markers: true,
    //                         invalidateOnRefresh: true,
    //                     },
    //                 },
    //             );
    //         });
    //     });
    // };
    // parallaxInit();
    // /PARALLAX ANIM

    const initHoverEffects = () => {
        let buttons = document.querySelectorAll(".btn-lg-arrow");

        if (!buttons) return;
        buttons.forEach((button) => {
            const btntl = gsap.timeline({
                paused: true,
                duration: 0.01,
                ease: "sine.easeIn",
            });
            let line = button.querySelector(".line");
            let text = button.querySelector(".btn-text");

            btntl
                .fromTo(
                    button,
                    {
                        padding: "2rem 4rem",
                    },
                    {
                        padding: "3rem 5rem",
                    },
                )
                .fromTo(
                    line,
                    {
                        "--line-width": "100%",
                    },
                    {
                        "--line-width": "0",
                    },
                    "<",
                )
                .fromTo(
                    text,
                    {
                        autoAlpha: 0,
                    },
                    {
                        autoAlpha: 1,
                    },
                );

            button.addEventListener("mouseenter", () => {
                btntl.play(0);
            });

            button.addEventListener("mouseleave", () => {
                btntl.reverse();
            });
        });
    };
    initHoverEffects();

    function btnSize() {
        let btns = document.querySelectorAll(".gespi-cta");
        if (!btns) return;
        btns.forEach((btn) => {
            let btnWidth = btn.offsetWidth;
            let btnAttribute = window.getComputedStyle(btn);
            let btnAttributeValue = btnAttribute.getPropertyValue("--btn-size");
            let btnSize = `${btnWidth}px`;
            btn.style.setProperty("--btn-size", btnSize);
        });
    }
    btnSize();

    let animationFrameId = null;

    function handleMouseMove(ev, wrap) {
        if (animationFrameId) cancelAnimationFrame(animationFrameId);

        animationFrameId = requestAnimationFrame(() => {
            const containers = wrap.querySelectorAll(".hover-blob-container");

            containers.forEach((container) => {
                const blob = container.querySelector(".blob");
                const fblob = container.querySelector(".fakeblob");

                if (!blob || !fblob) return;

                const fblobRect = fblob.getBoundingClientRect();
                const blobRect = blob.getBoundingClientRect();

                const mouseX = ev.clientX;
                const mouseY = ev.clientY;

                const offsetX = mouseX - fblobRect.left - blobRect.width / 2;
                const offsetY = mouseY - fblobRect.top - blobRect.height / 2;

                blob.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
            });
        });
    }

    const hoverBlobWraps = document.querySelectorAll(".hover-blob-wrap");
    if (!hoverBlobWraps) return;

    hoverBlobWraps.forEach((wrap) => {
        const mouseMoveHandler = (ev) => handleMouseMove(ev, wrap);

        wrap.addEventListener("mouseenter", () => {
            window.addEventListener("mousemove", mouseMoveHandler);
        });

        wrap.addEventListener("mouseleave", () => {
            window.removeEventListener("mousemove", mouseMoveHandler);
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
        });
    });

    class Accordion {
    constructor(selector) {
        this.accordionContainer = document.querySelector(selector);

        if (!this.accordionContainer) return;

        this.accordionItems = this.accordionContainer.getElementsByClassName("accordion-item");

        this.setupAccordion();
    }

    setupAccordion() {
        const firstItem = this.accordionItems[0];
        const triggerFirst = firstItem.querySelector('.acc__trigger');
        const accBodyFirst = firstItem.querySelector('.accordion-body');

        // Mark first as active
        triggerFirst.classList.add('active');
        firstItem.classList.add('active');
        triggerFirst.setAttribute("aria-expanded", "true");

        // Animate first open on page load
        this.openAccordion(triggerFirst, accBodyFirst, true);

        // Set up click listeners
        for (let i = 0; i < this.accordionItems.length; i++) {
            const trigger = this.accordionItems[i].querySelector('.acc__trigger');

            if (trigger) {
                trigger.addEventListener('click', () => this.toggleAccordion(trigger));
            }
        }
    }

    toggleAccordion(trigger) {
        const item = trigger.closest('.accordion-item');
        const body = item.querySelector('.accordion-body');
        const isActive = trigger.classList.contains('active');

        // Close all first
        this.closeAllAccordions();

        // If the clicked one was not active, open it
        if (!isActive) {
            trigger.classList.add('active');
            item.classList.add('active');
            trigger.setAttribute("aria-expanded", "true");

            this.openAccordion(trigger, body);
        }
    }

    openAccordion(trigger, body, animate = true) {
        const contentHeight = body.scrollHeight;

        if (animate) {
            gsap.fromTo(body, 
                { height: 0, paddingBottom: 0, overflow: "hidden", autoAlpha: 0 },
                { 
                    height: contentHeight, 
                    paddingBottom: contentHeight,
                    duration: 0.4,
                    ease: "power2.out",
                    autoAlpha: 1,
                    onComplete: () => {
                        body.style.height = "auto";
                        body.style.overflow = "visible";
                    }
                }
            );
        } else {
            body.style.height = "auto";
            body.style.overflow = "visible";
        }
    }

    closeAllAccordions() {
        for (let i = 0; i < this.accordionItems.length; i++) {
            const trigger = this.accordionItems[i].querySelector('.acc__trigger');
            const body = this.accordionItems[i].querySelector('.accordion-body');

            trigger.classList.remove('active');
            this.accordionItems[i].classList.remove('active');
            trigger.setAttribute("aria-expanded", "false");

            gsap.to(body, {
                height: 0,
                paddingBottom: 0,
                duration: 0.3,
                ease: "power2.out",
                autoAlpha: 0,
                onStart: () => {
                    body.style.overflow = "hidden";
                }
            });
        }
    }
}

new Accordion('.accordion');



    function categoryPills() {
        let categoryNav = document.querySelector('.category-nav');
        if(!categoryNav) return;

        let categoryItems = categoryNav.querySelectorAll('.category-pill');
        let panels = document.querySelectorAll('.category-panel');

        categoryItems.forEach(item => {
            document.querySelectorAll('.category-pill-wrap').forEach(wrapper => {
                const categoryPill = wrapper.querySelector('.category-pill');
                const normalText = categoryPill.querySelector('.normal-text');
                const comingSoonText = categoryPill.querySelector('.coming-soon-text');

                if(!comingSoonText) return;
                // initial state
                gsap.set(comingSoonText, { autoAlpha: 0 });
                gsap.set(normalText, { autoAlpha: 1 });

                wrapper.addEventListener('mouseenter', () => {
                    gsap.to(normalText, { autoAlpha: 0, duration: 0.3 });
                    gsap.to(comingSoonText, { autoAlpha: 1, duration: 0.3 });
                });

                wrapper.addEventListener('mouseleave', () => {
                    gsap.to(normalText, { autoAlpha: 1, duration: 0.3 });
                    gsap.to(comingSoonText, { autoAlpha: 0, duration: 0.3 });
                });
            });

            item.addEventListener('click', () => {
                categoryItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');

                if(item.classList.contains('coming-soon')) {
                    item.classList.remove('active');
                    
                }

                let target = item.getAttribute('data-target');

                panels.forEach(panel => {
                    panel.classList.remove('active');
                });

                let targetPanel = document.getElementById(target);
                if (targetPanel == "coming-soon") {
                    targetPanel.classList.remove('active');

                    targetPanel.addEventListener('click')
                } else if (targetPanel) {
                    targetPanel.classList.add('active');
                }

                ScrollTrigger.refresh();
            });

        });
        if (categoryItems.length > 0) {
            let firstPill = categoryItems[0];
            firstPill.classList.add('active');

            let target = firstPill.getAttribute('data-target');
            let firstPanel = document.getElementById(target);
            if (firstPanel) {
                firstPanel.classList.add('active');
            }
        }
    }

    categoryPills();

    // Attach fullscreen logic to ALL videos
//     const videos = document.querySelectorAll(".fullscreenVideo");
// const closeButtons = document.querySelectorAll(".closeVideoBtn");

// videos.forEach((video, index) => {
//     const closeBtn = closeButtons[index];

//     // Open fullscreen on video click
//     video.addEventListener("click", async () => {
//         let playBtn = video.querySelector(".play-btn");
//         let overlay = video.querySelector(".overlay");

//         if (!document.fullscreenElement) {
//             if (video.requestFullscreen) {
//                 await video.requestFullscreen();
//                 if (playBtn) playBtn.classList.add("hidden");
//                 if (overlay) overlay.classList.add("hidden");
//             } else if (video.webkitEnterFullscreen) {
//                 video.webkitEnterFullscreen(); // iOS Safari
//             }

//             video.controls = true;   // enable controls
//             video.muted = false;
//             closeBtn.classList.remove("hidden");
//             stopScroll();
//         }
//     });

//     // Handle fullscreen exit
//     document.addEventListener("fullscreenchange", () => {
//         if (!document.fullscreenElement) {
//             video.controls = false;  // remove controls
//             resetVideoState(video, closeBtn);
//         } else {
//             video.controls = true;   // make sure controls stay when fullscreen
//         }
//     });
// });

//     function resetVideoState(video, closeBtn) {
//         video.controls = false;
//         video.muted = true;
//         closeBtn.classList.add("hidden");
//         startScroll();
//     }

    const calcStrokes = (root = document) => {
        root.querySelectorAll(".calc-stroke").forEach(path => {
            try {
                const length = path.getTotalLength();
                path.style.strokeDasharray = length;
                path.closest(".play-btn").style.setProperty("--dash-width", length);
            } catch (e) {
                console.warn("Skipping hidden SVG path:", path, e);
            }
        });
    };

    calcStrokes();

    window.addEventListener("resize", () => {
        initHeader();
        // parallaxInit();
        btnSize();
    });

    const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === 1) {
                    if (node.matches && node.matches('.calc-stroke')) {
                        calcStrokes(node.parentNode);
                    }
                    if (node.querySelectorAll) {
                        calcStrokes(node);
                    }
                }
            });
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
    });
});
