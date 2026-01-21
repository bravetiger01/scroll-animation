import { fragmentShader, vertexShader } from "./shaders";

import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

/* =========================
   LENIS + GSAP SYNC
========================= */

const lenis = new Lenis({
    smooth: true,
    lerp: 0.08,
});

lenis.on("scroll", ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

/* =========================
   CONFIG
========================= */

const CONFIG = {
    color: "#ebf5df",
    spread: 0.5,
    speed: 1.2,
};

const canvas = document.querySelector(".hero-canvas");
const hero = document.querySelector(".hero");

/* =========================
   THREE.JS SETUP
========================= */

const scene = new THREE.Scene();

const camera = new THREE.OrthographicCamera(
    -1, 1,
     1, -1,
    -1, 1
);

const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
});

/* =========================
   HELPERS
========================= */

function hexToRgb(hex) {
    const res = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return res
        ? {
              r: parseInt(res[1], 16) / 255,
              g: parseInt(res[2], 16) / 255,
              b: parseInt(res[3], 16) / 255,
          }
        : { r: 1, g: 1, b: 1 };
}

/* =========================
   RESIZE
========================= */

function resize() {
    const w = hero.offsetWidth;
    const h = hero.offsetHeight;

    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    material.uniforms.uResolution.value.set(w, h);
}

window.addEventListener("resize", resize);

/* =========================
   SHADER MATERIAL
========================= */

const rgb = hexToRgb(CONFIG.color);

const geometry = new THREE.PlaneGeometry(2, 2);

const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
        uProgress: { value: 0 },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uColor: { value: new THREE.Vector3(rgb.r, rgb.g, rgb.b) },
        uSpread: { value: CONFIG.spread },
    },
    transparent: true,
});

const mesh = new THREE.Mesh(geometry, material);
scene.add(mesh);

resize();

/* =========================
   SCROLL → SHADER PROGRESS
========================= */

let scrollProgress = 0;

ScrollTrigger.create({
    trigger: hero,
    start: "top top",
    end: "bottom top",
    scrub: true,
    onUpdate: (self) => {
        scrollProgress = Math.min(self.progress * CONFIG.speed, 1.1);
    },
});

/* =========================
   RENDER LOOP
========================= */

function animate() {
    material.uniforms.uProgress.value = scrollProgress;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}

animate();

/* =========================
   TEXT ANIMATION
========================= */

const heroH2 = document.querySelector(".hero-content h2");

const split = new SplitText(heroH2, { type: "words" });
const words = split.words;

gsap.set(words, { opacity: 0 });

ScrollTrigger.create({
    trigger: ".hero-content",
    start: "top 25%",
    end: "bottom 100%",
    scrub: true,
    onUpdate: (self) => {
        const progress = self.progress;
        const total = words.length;

        words.forEach((word, i) => {
            const start = i / total;
            const end = (i + 1) / total;

            let opacity = 0;

            if (progress >= end) opacity = 1;
            else if (progress >= start)
                opacity = (progress - start) / (end - start);

            gsap.to(word, {
                opacity,
                duration: 0.1,
                overwrite: true,
            });
        });
    },
});
