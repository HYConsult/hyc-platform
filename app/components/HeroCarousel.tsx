
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const slides = [
  {
    category: "Specialised Sickle Cell Education",
    title: "Knowledge that empowers every sickle cell journey.",
    description:
      "Get reliable, understandable information about sickle cell disease, inheritance and important health decisions.",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1920&q=85",
  },
  {
    category: "Couples Genetic Education",
    title: "Make informed decisions together.",
    description:
      "Understand haemoglobin genotypes, inheritance patterns and reproductive considerations through personalised couples counselling.",
    image:
      "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1920&q=85",
  },
  {
    category: "Individual Sickle Cell Education",
    title: "Understand sickle cell disease with confidence.",
    description:
      "Explore haemoglobin genotypes, inheritance patterns and important health information through personalised sickle cell education and counselling.",
    image:
      "https://images.unsplash.com/photo-1573497620053-ea5300f94f21?auto=format&fit=crop&w=1920&q=85",
  },
  {
    category: "Convenient Virtual Counselling",
    title: "Access specialised counselling from wherever you are.",
    description:
      "Connect with Healthy You Consult through scheduled online sessions designed to make sickle cell education more accessible.",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1920&q=85",
  },
];

export default function HeroCarousel() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);

  const pointerStart = useRef<number | null>(null);

  const current = slides[activeSlide];

  function nextSlide() {
    setActiveSlide((previous) => (previous + 1) % slides.length);
  }

  function previousSlide() {
    setActiveSlide(
      (previous) => (previous - 1 + slides.length) % slides.length
    );
  }

  function goToSlide(index: number) {
    setActiveSlide(index);
  }

  useEffect(() => {
    if (!isPlaying) return;

    const timer = window.setInterval(() => {
      setActiveSlide((previous) => (previous + 1) % slides.length);
    }, 10000);

    return () => window.clearInterval(timer);
  }, [isPlaying]);

  function handlePointerDown(
    event: React.PointerEvent<HTMLElement>
  ) {
    pointerStart.current = event.clientX;
  }

  function handlePointerUp(
    event: React.PointerEvent<HTMLElement>
  ) {
    if (pointerStart.current === null) return;

    const distance = event.clientX - pointerStart.current;

    if (distance > 50) {
      previousSlide();
    } else if (distance < -50) {
      nextSlide();
    }

    pointerStart.current = null;
  }

  function closeMenus() {
    setMenuOpen(false);
    setSignInOpen(false);
  }

  return (
    <section
      id="home"
      aria-label="Healthy You Consult introduction"
      className="relative min-h-[720px] overflow-hidden bg-[#680105] text-white sm:min-h-[760px] lg:min-h-[780px]"
      style={{ touchAction: "pan-y" }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        pointerStart.current = null;
      }}
    >
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700"
        style={{
          backgroundImage: `url("${current.image}")`,
        }}
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#350003]/95 via-[#4a0005]/75 to-[#350003]/45" />

      {/* Navigation */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        {/* Logo and tagline */}
        <Link
          href="/"
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-3"
          aria-label="Healthy You Consult home"
        >
          <Image
            src="/HYC-Logo-Cream.png"
            alt="Healthy You Consult logo"
            width={76}
            height={76}
            priority
            className="h-14 w-14 object-contain sm:h-[76px] sm:w-[76px]"
          />

          <span className="flex flex-col">
            <span className="font-serif text-lg font-bold tracking-wide sm:text-xl">
              Healthy You Consult
            </span>
            <span className="mt-1 text-[10px] tracking-wide text-[#FCEFDE] sm:text-xs">
              Knowledge for Today. Confidence for Tomorrow.
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-7 lg:flex">
          <Link
            href="/#about"
            className="text-sm font-medium transition hover:text-[#FCEFDE]"
          >
            About Us
          </Link>

          <Link
            href="/#services"
            className="text-sm font-medium transition hover:text-[#FCEFDE]"
          >
            Our Services
          </Link>

          <Link
            href="/#contact"
            className="text-sm font-medium transition hover:text-[#FCEFDE]"
          >
            Contact Us
          </Link>

          {/* Sign in dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setSignInOpen((previous) => !previous)}
              aria-expanded={signInOpen}
              aria-haspopup="true"
              className="rounded-full border border-white/70 px-5 py-2.5 text-sm font-bold transition hover:bg-white hover:text-[#680105]"
            >
              SIGN IN
            </button>

            {signInOpen && (
              <div className="absolute right-0 top-full mt-3 w-48 overflow-hidden rounded-lg bg-white py-2 text-[#680105] shadow-xl">
                <Link
                  href="/client-login"
                  onClick={closeMenus}
                  className="block px-5 py-3 text-sm font-medium hover:bg-[#FCEFDE]"
                >
                  Client Login
                </Link>

                <Link
                  href="/client-signup"
                  onClick={closeMenus}
                  className="block px-5 py-3 text-sm font-medium hover:bg-[#FCEFDE]"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((previous) => !previous)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/70 text-2xl transition hover:bg-white hover:text-[#680105] lg:hidden"
        >
          {menuOpen ? "×" : "☰"}
        </button>
      </header>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav className="absolute left-0 right-0 top-[100px] z-30 mx-5 rounded-xl bg-white p-5 text-[#680105] shadow-2xl lg:hidden">
          <div className="flex flex-col gap-1">
            <Link
              href="/#about"
              onClick={closeMenus}
              className="rounded-lg px-4 py-3 text-sm font-semibold hover:bg-[#FCEFDE]"
            >
              About Us
            </Link>

            <Link
              href="/#services"
              onClick={closeMenus}
              className="rounded-lg px-4 py-3 text-sm font-semibold hover:bg-[#FCEFDE]"
            >
              Our Services
            </Link>

            <Link
              href="/#contact"
              onClick={closeMenus}
              className="rounded-lg px-4 py-3 text-sm font-semibold hover:bg-[#FCEFDE]"
            >
              Contact Us
            </Link>

            <div className="my-2 border-t border-stone-200" />

            <Link
              href="/client-login"
              onClick={closeMenus}
              className="rounded-lg px-4 py-3 text-sm font-semibold hover:bg-[#FCEFDE]"
            >
              Client Login
            </Link>

            <Link
              href="/client-signup"
              onClick={closeMenus}
              className="rounded-lg px-4 py-3 text-sm font-semibold hover:bg-[#FCEFDE]"
            >
              Create Account
            </Link>
          </div>
        </nav>
      )}

      {/* Hero content */}
      <div className="relative z-10 mx-auto flex min-h-[570px] max-w-7xl items-center px-5 pb-24 pt-16 sm:px-8 sm:pb-28 lg:min-h-[590px] lg:px-12">
        <div className="max-w-3xl">
          <p className="mb-5 inline-block rounded-full border border-[#FCEFDE]/50 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#FCEFDE] sm:text-sm">
            {current.category}
          </p>

          <h1
            key={activeSlide}
            className="max-w-3xl font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl"
          >
            {current.title}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-white/90 sm:text-lg">
            {current.description}
          </p>

          <Link
            href="/client-login"
            className="mt-9 inline-flex items-center justify-center rounded-full bg-[#FCEFDE] px-8 py-4 text-sm font-bold text-[#680105] shadow-lg transition hover:bg-white sm:text-base"
          >
            Book a Session Now
            <span className="ml-3 text-lg" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </div>

      {/* Carousel controls */}
      <div className="absolute bottom-28 right-5 z-10 flex items-center gap-3 sm:right-8 lg:right-12">
        <button
          type="button"
          onClick={previousSlide}
          aria-label="Previous slide"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/60 text-xl text-white transition hover:bg-white hover:text-[#680105]"
        >
          ‹
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/60 text-xl text-white transition hover:bg-white hover:text-[#680105]"
        >
          ›
        </button>

        <button
          type="button"
          onClick={() => setIsPlaying((previous) => !previous)}
          aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
          aria-pressed={!isPlaying}
          className="rounded-full border border-white/60 px-4 py-2 text-sm font-medium text-white transition hover:bg-white hover:text-[#680105]"
        >
          {isPlaying ? "Pause" : "Play"}
        </button>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-16 left-5 z-10 flex items-center gap-3 sm:left-8 lg:left-12">
        {slides.map((slide, index) => (
          <button
            key={slide.category}
            type="button"
            onClick={() => goToSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={activeSlide === index ? "true" : undefined}
            className={`h-2.5 rounded-full transition-all ${
              activeSlide === index
                ? "w-9 bg-[#FCEFDE]"
                : "w-2.5 bg-white/60 hover:bg-white"
            }`}
          />
        ))}
      </div>

      {/* Service highlights */}
      <div className="absolute bottom-0 left-0 right-0 z-10 border-t border-white/20 bg-[#350003]/65 backdrop-blur-sm">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-3 px-5 py-4 text-center sm:grid-cols-3 sm:px-8 lg:px-12">
          <p className="text-xs font-semibold tracking-wide text-[#FCEFDE] sm:text-sm">
            SCD-Focused Education
          </p>

          <p className="border-y border-white/20 py-3 text-xs font-semibold tracking-wide text-[#FCEFDE] sm:border-x sm:border-y-0 sm:py-0 sm:text-sm">
            Individual & Couples Counselling
          </p>

          <p className="text-xs font-semibold tracking-wide text-[#FCEFDE] sm:text-sm">
            Convenient Virtual Access
          </p>
        </div>
      </div>
    </section>
  );
}
