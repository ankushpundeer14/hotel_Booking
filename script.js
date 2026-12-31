const menubutton = document.getElementById("menubutton");
const menuicon = document.getElementById("menuicon");
const phonedrawer = document.getElementById("phonedrawer");

function toggleMenu(forceClose = false) {
  const isOpen = forceClose ? false : !phonedrawer.classList.contains("shown");
  phonedrawer.classList.toggle("shown", isOpen);
  phonedrawer.setAttribute("aria-hidden", String(!isOpen));
  menubutton.setAttribute("aria-expanded", String(isOpen));
  menubutton.setAttribute(
    "aria-label",
    isOpen ? "Close menu" : "Open menu"
  );
  menuicon.className = isOpen ? "ri-close-line" : "ri-menu-line";
  document.body.style.overflow = isOpen ? "hidden" : "";
}

menubutton.addEventListener("click", () => toggleMenu());
phonedrawer.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => toggleMenu(true));
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && phonedrawer.classList.contains("shown")) {
    toggleMenu(true);
  }
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 760 && phonedrawer.classList.contains("shown")) {
    toggleMenu(true);
  }
});

document.addEventListener("DOMContentLoaded", () => {
  gsap.registerPlugin(SplitText);

  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const heroWm = document.querySelector("h1.bigtitle");
    const stk = document.querySelector("img.sticker");
    const heroIntro = document.querySelector("div.bannertext");

    let tl;
    let heroWmSplit;
    let isReverted = false;

    document.fonts.ready.then(() => {
      if (isReverted) return;

      tl = gsap.timeline();

      // 1. Headline words slide up first (0.00s)
      if (heroWm) {
        heroWmSplit = SplitText.create(heroWm, {
          type: "words",
          mask: "words",
        });

        tl.from(
          heroWmSplit.words,
          {
            yPercent: 110,
            duration: 0.8,
            ease: "power4.out",
            stagger: 0.06,
          },
          0
        );
      }

      // 2. Image circle reveal overlaps slightly after the headline starts (0.15s)
      if (stk) {
        tl.fromTo(
          stk,
          { clipPath: "circle(0% at 50% 50%)" },
          {
            clipPath: "circle(75% at 50% 50%)",
            duration: 1.2,
            ease: "power3.inOut",
          },
          0.15
        );
      }

      // 3. Intro copy blurs up into focus as the headline settles (0.35s)
      if (heroIntro) {
        tl.fromTo(
          heroIntro,
          { autoAlpha: 0, y: 24, filter: "blur(6px)" },
          {
            autoAlpha: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1,
            ease: "power3.out",
            clearProps: "filter",
          },
          0.35
        );
      }
    });

    // Clean up if the user switches OS reduced-motion preference mid-session
    return () => {
      isReverted = true;
      tl?.kill();
      heroWmSplit?.revert();
    };
  });
});

// page4
document.addEventListener("DOMContentLoaded", () => {
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();
  // Only animate when the visitor has not asked their OS to reduce motion.
  // With reduced motion nothing is registered, so every element simply stays in its final, visible state.
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const hsTrack = document.querySelector("div.sliderow");
    if (!hsTrack) return;

    // ── Horizontal scroll + snap · div.sliderow ──
    // Horizontal scroll: one row, pinned parent, slide by exactly the overflow; snap lands on a panel when the scroll stops
    const hSection = hsTrack.parentElement;
    const hDistance = () => Math.max(0, hsTrack.scrollWidth - hSection.clientWidth);
    // One row (you can move this into your CSS)
    gsap.set(hsTrack, { display: "flex", flexWrap: "nowrap", width: "max-content" });
    // Function values are re-measured on resize thanks to invalidateOnRefresh
    gsap.to(hsTrack, {
      x: () => -hDistance(),
      ease: "none",
      scrollTrigger: {
        trigger: hSection,
        start: "top top",
        end: () => "+=" + hDistance(),
        pin: true,
        scrub: 1,
        snap: {
          snapTo: 1 / (hsTrack.children.length - 1),
          duration: { min: 0.2, max: 0.6 },
          ease: "power1.inOut"
        },
        invalidateOnRefresh: true
      }
    });
  });

  // Re-measure trigger positions once images and fonts have finished loading
  window.addEventListener("load", () => ScrollTrigger.refresh());
});