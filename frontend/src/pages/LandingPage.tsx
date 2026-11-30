import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { useT } from "../i18n/I18nProvider";
import { Icon } from "../components/ui/Icon";
import { Reveal } from "../components/ui/Reveal";
import { LanguageToggle } from "../components/ui/LanguageToggle";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { BrandMark, LogoMark } from "../components/ui/BrandMark";
import { StatusPill } from "../components/ui/StatusPill";
import { Rosette, WaveBand } from "../components/brand/Guilloche";
import { LedgerChain } from "../components/brand/LedgerChain";
import { landingImages } from "../lib/landingImages";

const EXPO = [0.16, 1, 0.3, 1] as const;

/* ------------------------------------------------------------------ header */

function Header() {
  const { t } = useT();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const tone = scrolled ? "default" : "hero";
  const link = scrolled
    ? "text-ink-muted hover:text-ink"
    : "text-hero-fg-muted hover:text-hero-fg";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled
          ? "border-b border-line bg-surface-glass backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link to="/" className="hover:no-underline" aria-label={t("app.name")}>
          <BrandMark tone={scrolled ? "ink" : "paper"} />
        </Link>

        <nav className="hidden items-center gap-7 text-sm md:flex">
          {[
            ["#what", "landing.nav.overview"],
            ["#how-it-works", "landing.nav.howItWorks"],
            ["#architecture", "landing.nav.architecture"],
          ].map(([href, key]) => (
            <a
              key={href}
              href={href}
              className={`transition-colors duration-150 hover:no-underline ${link}`}
            >
              {t(key)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle tone={tone} />
          <LanguageToggle tone={tone} />
          <Link
            to="/login"
            className={`hidden h-8 items-center rounded-control px-3.5 text-xs font-semibold transition-colors duration-150 hover:no-underline sm:inline-flex ${
              scrolled
                ? "bg-accent text-paper hover:bg-accent-hover"
                : "bg-hero-fg text-hero-bg hover:bg-citron"
            }`}
          >
            {t("nav.logIn")}
          </Link>
        </div>
      </div>
    </header>
  );
}

/* -------------------------------------------------------------------- hero */

const wordVariants: Variants = {
  hidden: { opacity: 0, y: "0.6em" },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.15 + i * 0.045, ease: EXPO },
  }),
};

function AnimatedWords({ text, offset = 0 }: { text: string; offset?: number }) {
  return (
    <>
      {text.split(" ").map((word, i, all) => (
        <motion.span
          key={`${word}-${i}`}
          custom={i + offset}
          variants={wordVariants}
          initial="hidden"
          animate="show"
          className="inline-block leading-[inherit]"
        >
          {word}
          {i < all.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </>
  );
}

function CredentialMock() {
  const { t } = useT();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 140, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 140, damping: 18 });

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  function onLeave() {
    mx.set(0);
    my.set(0);
  }

  return (
    <div
      className="relative mx-auto w-full max-w-[25rem] [perspective:1200px]"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <motion.div
        initial={{ opacity: 0, y: 40, rotateX: 18 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1.1, delay: 0.35, ease: EXPO }}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="relative overflow-hidden rounded-[22px] border border-white/10 bg-surface text-ink shadow-media"
      >
        {/* Engraved header band */}
        <div className="relative h-28 overflow-hidden bg-accent text-paper">
          <WaveBand className="absolute inset-0 h-full w-full opacity-40" lines={14} waves={4} />
          <Rosette
            className="absolute -right-10 -top-12 h-48 w-48 opacity-30 motion-safe:animate-spin-slow"
            curves={14}
            lobes={11}
          />
          <div className="relative flex items-start justify-between p-5">
            <div>
              <p className="serial uppercase opacity-80">{t("landing.mock.label")}</p>
              <p className="mt-1.5 text-lg font-semibold leading-tight">
                {t("landing.mock.type")}
              </p>
            </div>
            <LogoMark size={34} tone="paper" />
          </div>
        </div>

        <div className="relative p-5">
          <Rosette
            className="absolute -bottom-16 -right-16 h-56 w-56 text-engrave"
            curves={16}
            lobes={8}
          />
          <dl className="relative grid grid-cols-2 gap-x-4 gap-y-3.5 text-sm">
            <div className="col-span-2">
              <dt className="text-xs text-ink-subtle">{t("landing.mock.holder")}</dt>
              <dd className="text-md font-semibold">{t("landing.mock.holderName")}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-subtle">{t("common.issuer")}</dt>
              <dd className="font-medium">{t("landing.mock.issuerName")}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-subtle">{t("common.issued")}</dt>
              <dd className="font-medium tabular-nums">12.03.2026</dd>
            </div>
          </dl>
          <div className="relative mt-5 flex items-center justify-between border-t border-dashed border-line-strong pt-3.5">
            <span className="serial text-ink-muted">No. CL-0x9fE4·7a31</span>
            <StatusPill status="VALID" />
          </div>
        </div>
      </motion.div>

      {/* Verification receipt that stamps onto the card */}
      <motion.div
        initial={{ opacity: 0, scale: 1.6, rotate: -14 }}
        animate={{ opacity: 1, scale: 1, rotate: -6 }}
        transition={{ duration: 0.45, delay: 1.35, ease: EXPO }}
        className="absolute -bottom-7 -left-4 flex items-center gap-2.5 rounded-full border-2 border-citron bg-hero-bg px-4 py-2 text-xs font-semibold text-citron shadow-overlay sm:-left-10"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full rounded-full bg-citron opacity-60 motion-safe:animate-ping" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-citron" />
        </span>
        {t("verify.checkedNow")}
      </motion.div>
    </div>
  );
}

function Hero() {
  const { t } = useT();
  const lead = t("landing.hero.titleLead");
  const mark = t("landing.hero.titleMark");
  const leadCount = lead.split(" ").length;

  return (
    <section className="relative isolate overflow-hidden bg-hero-bg text-hero-fg">
      <div className="absolute inset-0 -z-10">
        <LedgerChain />
      </div>
      <div
        className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-hero-bg to-transparent"
        aria-hidden="true"
      />
      <Rosette
        className="absolute -right-40 top-1/2 -z-10 h-[46rem] w-[46rem] -translate-y-1/2 text-hero-line motion-safe:animate-spin-slow"
        curves={22}
        lobes={13}
        inner={64}
        amp={24}
      />

      <div className="mx-auto grid min-h-[100svh] max-w-6xl items-center gap-16 px-5 pb-24 pt-32 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:pb-28">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EXPO }}
            className="inline-flex items-center gap-2 rounded-full border border-hero-line bg-hero-bg2 px-3 py-1 text-xs font-medium text-hero-fg-muted"
          >
            <Icon name="shield-check" size={14} className="text-citron" />
            {t("landing.hero.badge")}
          </motion.span>

          <h1 className="mt-6 text-balance text-display font-semibold leading-[1.08] tracking-[-0.02em]">
            <AnimatedWords text={lead} />{" "}
            <span className="relative inline-block leading-[inherit]">
              <span className="relative z-10 leading-[inherit] text-citron">
                <AnimatedWords text={mark} offset={leadCount} />
              </span>
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.25 + leadCount * 0.045 + 0.3, ease: EXPO }}
                className="absolute inset-x-0 bottom-[0.06em] h-[3px] origin-left rounded-full bg-citron"
              />
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease: EXPO }}
            className="mt-7 max-w-[54ch] text-pretty text-md leading-7 text-hero-fg-muted"
          >
            {t("landing.hero.body")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.85, ease: EXPO }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <Link
              to="/login"
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-citron pl-6 pr-5 text-md font-semibold text-[oklch(0.22_0.05_266)] transition-[transform,box-shadow] duration-200 ease-out-quart hover:-translate-y-0.5 hover:no-underline hover:shadow-[0_10px_30px_-8px_var(--citron)] active:translate-y-0"
            >
              {t("landing.hero.ctaPrimary")}
              <Icon
                name="arrow-right"
                size={18}
                className="transition-transform duration-200 ease-out-quart group-hover:translate-x-1"
              />
            </Link>
            <Link
              to="/connect-wallet"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-hero-line px-6 text-md font-medium text-hero-fg transition-colors duration-200 hover:border-hero-fg-muted hover:bg-hero-bg2 hover:no-underline"
            >
              <Icon name="wallet" size={18} />
              {t("landing.cta.secondary")}
            </Link>
          </motion.div>
        </div>

        <div className="pb-6 lg:pb-0">
          <CredentialMock />
        </div>
      </div>

      <motion.a
        href="#what"
        aria-label={t("landing.hero.ctaSecondary")}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 0.6 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[11px] text-hero-fg-muted hover:text-hero-fg hover:no-underline lg:flex"
      >
        {t("landing.hero.ctaSecondary")}
        <Icon name="chevron-down" size={16} className="motion-safe:animate-float" />
      </motion.a>
    </section>
  );
}

/** Security-print microtext strip between hero and content. */
function Microtext() {
  const chunk =
    "CIVILEDGER ◆ 0x9fE46736 ◆ ANCHORED ◆ 0x70997970 ◆ VERIFIED ◆ 0x3C44CdDd ◆ CONSENTED ◆ 0x90F79bf6 ◆ ";
  return (
    <div
      className="relative overflow-hidden border-y border-line bg-surface-sunken py-2 text-ink-subtle"
      aria-hidden="true"
    >
      <div className="serial flex w-max whitespace-nowrap motion-safe:animate-marquee">
        <span>{chunk.repeat(4)}</span>
        <span>{chunk.repeat(4)}</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- sections */

function Figure({
  image,
  alt,
  aspect,
  position = "object-center",
  sizes,
}: {
  image: (typeof landingImages)[keyof typeof landingImages];
  alt: string;
  aspect: string;
  position?: string;
  sizes: string;
}) {
  return (
    <div className="relative">
      <Rosette
        className="absolute -left-14 -top-14 h-48 w-48 text-engrave-strong motion-safe:animate-spin-slower"
        curves={14}
        lobes={9}
      />
      <motion.div
        initial={{ clipPath: "inset(12% 12% 12% 12% round 20px)", opacity: 0 }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0% round 20px)", opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1, ease: EXPO }}
        className="relative overflow-hidden rounded-media shadow-media"
      >
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes={sizes}
          width={image.width}
          height={image.height}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={`w-full object-cover ${aspect} ${position}`}
        />
      </motion.div>
    </div>
  );
}

function WhatSection() {
  const { t } = useT();
  const points = [
    { key: "tamperproof", icon: "fingerprint" },
    { key: "citizen", icon: "hand-heart" },
    { key: "instant", icon: "timer" },
  ];

  return (
    <section id="what" className="relative bg-bg">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <h2 className="text-balance text-[clamp(1.75rem,1.2rem+1.8vw,2.6rem)] font-semibold leading-[1.1] tracking-tight text-ink">
              {t("landing.what.heading")}
            </h2>
          </Reveal>
          <div className="mt-10 hidden lg:block">
            <Figure
              image={landingImages.hero}
              alt={t("landing.hero.imageAlt")}
              aspect="aspect-[4/3]"
              position="object-[50%_25%]"
              sizes="40vw"
            />
          </div>
        </div>

        <ol className="divide-y divide-line border-y border-line">
          {points.map((p, i) => (
            <motion.li
              key={p.key}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.7, ease: EXPO }}
              className="group relative grid grid-cols-[auto_1fr] gap-x-6 py-10 sm:gap-x-10 sm:py-12"
            >
              <span className="serial pt-1.5 text-ink-subtle transition-colors duration-200 group-hover:text-accent">
                No. {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-quiet text-accent transition-transform duration-300 ease-out-expo group-hover:-rotate-6 group-hover:scale-110">
                  <Icon name={p.icon} size={24} />
                </span>
                <h3 className="mt-5 text-xl font-semibold tracking-tight text-ink">
                  {t(`landing.what.${p.key}.title`)}
                </h3>
                <p className="mt-3 max-w-[52ch] text-pretty text-md leading-7 text-ink-muted">
                  {t(`landing.what.${p.key}.body`)}
                </p>
              </div>
              <span
                className="absolute bottom-[-1px] left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-500 ease-out-expo group-hover:scale-x-100"
                aria-hidden="true"
              />
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function HowSection() {
  const { t } = useT();
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 75%", "end 55%"],
  });
  const lineScale = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const steps = [
    { key: "issue", icon: "stamp" },
    { key: "hold", icon: "wallet" },
    { key: "share", icon: "qr-code" },
    { key: "verify", icon: "scan-line" },
  ];

  return (
    <section id="how-it-works" className="relative overflow-hidden bg-warm-bg">
      <div className="bg-ledger absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl items-start gap-14 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <div>
          <Reveal>
            <h2 className="text-[clamp(1.75rem,1.2rem+1.8vw,2.6rem)] font-semibold leading-[1.1] tracking-tight text-ink">
              {t("landing.how.heading")}
            </h2>
          </Reveal>

          <ol ref={listRef} className="relative mt-12">
            {/* Track + scroll-driven progress line */}
            <span className="absolute bottom-8 left-[19px] top-3 w-px bg-line-strong" aria-hidden="true" />
            <motion.span
              style={{ scaleY: lineScale }}
              className="absolute bottom-8 left-[18px] top-3 w-[3px] origin-top rounded-full bg-accent"
              aria-hidden="true"
            />
            {steps.map((s, i) => (
              <motion.li
                key={s.key}
                initial="off"
                whileInView="on"
                viewport={{ once: true, margin: "0px 0px -45% 0px" }}
                className="relative flex gap-6 pb-10 last:pb-0"
              >
                <span className="relative z-10 flex h-10 w-10 shrink-0 rotate-45 items-center justify-center overflow-hidden rounded-[10px] border border-accent-border bg-surface text-ink-muted shadow-card">
                  <motion.span
                    variants={{ off: { scale: 0 }, on: { scale: 1.5 } }}
                    transition={{ duration: 0.55, ease: EXPO }}
                    className="absolute inset-0 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  <motion.span
                    variants={{ off: { color: "var(--text-muted)" }, on: { color: "var(--text-on-accent)" } }}
                    transition={{ duration: 0.3 }}
                    className="relative -rotate-45"
                  >
                    <Icon name={s.icon} size={18} />
                  </motion.span>
                </span>
                <motion.div
                  variants={{ off: { opacity: 0.35, x: -6 }, on: { opacity: 1, x: 0 } }}
                  transition={{ duration: 0.6, ease: EXPO }}
                  className="pt-1"
                >
                  <p className="serial text-accent">STEP {String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-1 text-lg font-semibold text-ink">
                    {t(`landing.how.${s.key}.title`)}
                  </h3>
                  <p className="mt-1.5 max-w-[46ch] text-pretty text-base leading-7 text-ink-muted">
                    {t(`landing.how.${s.key}.body`)}
                  </p>
                </motion.div>
              </motion.li>
            ))}
          </ol>
        </div>

        <div className="lg:sticky lg:top-28">
          <Figure
            image={landingImages.graduate}
            alt={t("landing.how.imageAlt")}
            aspect="aspect-[4/5]"
            sizes="(min-width: 1024px) 40vw, 100vw"
          />
        </div>
      </div>
    </section>
  );
}

function RolesSection() {
  const { t } = useT();
  const roles = [
    { key: "institution", icon: "landmark", to: "/login" },
    { key: "citizen", icon: "wallet", to: "/connect-wallet" },
    { key: "verifier", icon: "scan-search", to: "/login" },
  ];

  return (
    <section id="get-started" className="bg-bg">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
        <Reveal>
          <h2 className="max-w-2xl text-[clamp(1.75rem,1.2rem+1.8vw,2.6rem)] font-semibold leading-[1.1] tracking-tight text-ink">
            {t("landing.roles.heading")}
          </h2>
        </Reveal>

        <ul className="mt-12 border-t border-line">
          {roles.map((r, i) => (
            <motion.li
              key={r.key}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: EXPO }}
              className="border-b border-line"
            >
              <Link
                to={r.to}
                className="group relative flex items-center gap-5 overflow-hidden px-2 py-7 hover:no-underline sm:gap-8 sm:px-4 sm:py-9"
              >
                {/* Ink fill that sweeps in on hover */}
                <span
                  className="absolute inset-0 origin-left scale-x-0 bg-hero-bg transition-transform duration-500 ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  aria-hidden="true"
                />
                <span className="serial relative hidden w-10 text-ink-subtle transition-colors duration-300 group-hover:text-hero-fg-muted sm:block">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-line bg-surface text-accent transition-colors duration-300 group-hover:border-transparent group-hover:bg-citron group-hover:text-[oklch(0.22_0.05_266)]">
                  <Icon name={r.icon} size={22} />
                </span>
                <span className="relative min-w-0 flex-1">
                  <span className="block text-[clamp(1.25rem,1rem+1vw,1.75rem)] font-semibold tracking-tight text-ink transition-colors duration-300 group-hover:text-hero-fg">
                    {t(`landing.roles.${r.key}.title`)}
                  </span>
                  <span className="mt-1 block text-base text-ink-muted transition-colors duration-300 group-hover:text-hero-fg-muted">
                    {t(`landing.roles.${r.key}.body`)}
                  </span>
                </span>
                <span className="relative hidden items-center gap-2 text-sm font-semibold text-accent transition-colors duration-300 group-hover:text-citron sm:inline-flex">
                  {t(`landing.roles.${r.key}.cta`)}
                  <Icon
                    name="arrow-up-right"
                    size={20}
                    className="transition-transform duration-300 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-1"
                  />
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ArchLayer({
  icon,
  labelKey,
  detailKey,
  tone = "plain",
}: {
  icon: string;
  labelKey: string;
  detailKey: string;
  tone?: "plain" | "chain";
}) {
  const { t } = useT();
  return (
    <div
      className={`relative flex items-center gap-3.5 rounded-container border px-4 py-3.5 ${
        tone === "chain"
          ? "border-accent bg-accent text-paper"
          : "border-line bg-surface text-ink"
      }`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-control ${
          tone === "chain" ? "bg-citron text-[oklch(0.22_0.05_266)]" : "bg-surface-sunken text-accent"
        }`}
      >
        <Icon name={icon} size={18} />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold">{t(labelKey)}</p>
        <p className={`text-xs ${tone === "chain" ? "opacity-80" : "text-ink-muted"}`}>
          {t(detailKey)}
        </p>
      </div>
    </div>
  );
}

/** Vertical connector with a packet travelling down it. */
function Wire({ delay = 0 }: { delay?: number }) {
  return (
    <div className="relative mx-auto h-10 w-px bg-line-strong" aria-hidden="true">
      <motion.span
        className="absolute -left-[3px] h-[7px] w-[7px] rotate-45 rounded-[2px] bg-accent"
        initial={{ top: 0, opacity: 0 }}
        animate={{ top: ["0%", "100%"], opacity: [0, 1, 0] }}
        transition={{ duration: 1.4, repeat: Infinity, delay, ease: "easeInOut", repeatDelay: 0.6 }}
      />
    </div>
  );
}

function ArchSection() {
  const { t } = useT();
  return (
    <section id="architecture" className="border-t border-line bg-surface-sunken">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[1fr_minmax(0,420px)] lg:gap-20">
        <Reveal>
          <h2 className="text-[clamp(1.75rem,1.2rem+1.8vw,2.6rem)] font-semibold leading-[1.1] tracking-tight text-ink">
            {t("landing.arch.heading")}
          </h2>
          <p className="mt-6 max-w-[58ch] text-pretty text-md leading-7 text-ink-muted">
            {t("landing.arch.body")}
          </p>
          <div className="mt-8 flex max-w-[58ch] gap-3.5 rounded-container border border-ok-border bg-ok-bg p-5 text-ok-fg">
            <Icon name="lock-keyhole" size={20} className="mt-0.5 shrink-0" />
            <p className="text-base font-medium leading-7">{t("landing.arch.split")}</p>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative rounded-[24px] border border-line bg-bg p-5 shadow-card">
            <div className="bg-hatch absolute inset-0 rounded-[24px] opacity-40" aria-hidden="true" />
            <div className="relative">
              <ArchLayer icon="layout-dashboard" labelKey="landing.arch.client.label" detailKey="landing.arch.client.detail" />
              <Wire />
              <div className="grid gap-3 sm:grid-cols-2">
                <ArchLayer icon="server" labelKey="landing.arch.app.label" detailKey="landing.arch.app.detail" />
                <ArchLayer icon="database" labelKey="landing.arch.db.label" detailKey="landing.arch.db.detail" />
              </div>
              <Wire delay={0.7} />
              <ArchLayer icon="blocks" labelKey="landing.arch.chain.label" detailKey="landing.arch.chain.detail" tone="chain" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ClosingSection() {
  const { t } = useT();
  return (
    <section className="relative isolate overflow-hidden bg-hero-bg text-hero-fg">
      <Rosette
        className="absolute -left-48 -top-48 -z-10 h-[40rem] w-[40rem] text-hero-line motion-safe:animate-spin-slower"
        curves={20}
        lobes={7}
      />
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-24 sm:px-8 sm:py-28 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <Reveal>
          <h2 className="text-balance text-[clamp(1.9rem,1.2rem+2.4vw,3rem)] font-semibold leading-[1.08] tracking-tight">
            {t("landing.cta.title")}
          </h2>
          <p className="mt-5 max-w-[52ch] text-pretty text-md leading-7 text-hero-fg-muted">
            {t("landing.cta.body")}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              to="/login"
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-citron pl-6 pr-5 text-md font-semibold text-[oklch(0.22_0.05_266)] transition-transform duration-200 ease-out-quart hover:-translate-y-0.5 hover:no-underline"
            >
              {t("landing.cta.primary")}
              <Icon name="arrow-right" size={18} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              to="/connect-wallet"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-hero-line px-6 text-md font-medium text-hero-fg transition-colors hover:bg-hero-bg2 hover:no-underline"
            >
              {t("landing.cta.secondary")}
            </Link>
          </div>
        </Reveal>
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
          className="relative overflow-hidden rounded-media shadow-media"
        >
          <motion.img
            variants={{ hidden: { scale: 1.15 }, show: { scale: 1 } }}
            transition={{ duration: 1.4, ease: EXPO }}
            src={landingImages.street.src}
            srcSet={landingImages.street.srcSet}
            sizes="(min-width: 1024px) 42vw, 100vw"
            width={landingImages.street.width}
            height={landingImages.street.height}
            alt={t("landing.cta.imageAlt")}
            loading="lazy"
            decoding="async"
            className="aspect-[3/2] w-full object-cover"
          />
          {/* Ink curtain lifts off the photo */}
          <motion.span
            variants={{ hidden: { scaleY: 1 }, show: { scaleY: 0 } }}
            transition={{ duration: 1, ease: EXPO }}
            className="absolute inset-0 origin-top bg-citron"
            aria-hidden="true"
          />
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  const { t } = useT();
  return (
    <footer className="border-t border-line bg-bg">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <BrandMark variant="full" />
          <p className="mt-5 max-w-[48ch] text-xs leading-5 text-ink-subtle">
            {t("landing.footer.credits")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-sm">
          <Link to="/login" className="text-ink-muted hover:text-ink hover:no-underline">
            {t("nav.logIn")}
          </Link>
          <Link to="/connect-wallet" className="text-ink-muted hover:text-ink hover:no-underline">
            {t("landing.cta.secondary")}
          </Link>
          <ThemeToggle />
          <LanguageToggle />
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg text-ink">
      <Header />
      <main>
        <Hero />
        <Microtext />
        <WhatSection />
        <HowSection />
        <RolesSection />
        <ArchSection />
        <ClosingSection />
      </main>
      <Footer />
    </div>
  );
}
