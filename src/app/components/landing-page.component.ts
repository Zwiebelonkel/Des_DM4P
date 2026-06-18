import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  NgZone,
  OnDestroy,
  Output,
  inject,
} from "@angular/core";
import anime from "animejs";

declare const gsap: any;

@Component({
  selector: "sb-landing-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="landing-page" data-screen-label="Signbridge landing">
      <div class="landing-nav" aria-label="SignBridge Start">
        <div class="brand">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 28 28" fill="none">
              <path
                d="M4 19c4-9 16-9 20 0"
                stroke="#fff"
                stroke-width="2.2"
                stroke-linecap="round"
              />
              <path
                d="M9 19v-3M19 19v-3"
                stroke="#fff"
                stroke-width="2.2"
                stroke-linecap="round"
              />
              <path
                d="M3 19h22"
                stroke="#fff"
                stroke-width="2.2"
                stroke-linecap="round"
              />
            </svg>
          </span>
          <span class="brand-name">Signbridge</span>
          <span class="badge">DGS</span>
        </div>
      </div>

      <main class="landing-shell">
        <div class="landing-copy">
          <div class="landing-eyebrow">
            <span class="status-dot"></span>
            DGS Live Translator
          </div>
          <h1 class="landing-title">
            <span class="landing-line">Sprache rein.</span>
            <span class="landing-line accent">Gebärden raus.</span>
          </h1>
          <p class="landing-subhead">
            SignBridge übersetzt gesprochene Sprache in lesbare Deutsche
            Gebärdensprache — live, klar und barrierearm.
          </p>
          <div class="landing-actions">
            <button class="start-btn" type="button" (click)="start.emit()">
              Start
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
              </svg>
            </button>
            <span class="landing-hint">Direkt zur Hauptseite mit Mikrofon & Textinput</span>
          </div>
          <div class="landing-metrics" aria-label="Produktvorteile">
            <span><strong>Live</strong> Mikrofon</span>
            <span><strong>DGS</strong> Pipeline</span>
            <span><strong>Anime.js</strong> + GSAP</span>
          </div>
        </div>

        <div class="landing-stage" aria-label="Animierte SignBridge Vorschau">
          <div class="landing-orbit" aria-hidden="true">
            <span></span><span></span><span></span>
          </div>

          <div class="landing-card speech-card glass-card">
            <div class="landing-card-top">
              <span class="mini-pill">Input</span>
              <span class="wave-dot"></span>
            </div>
            <div class="voice-wave" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span>
              <span></span><span></span>
            </div>
            <p>„Guten Morgen, danke für deine Hilfe.“</p>
          </div>

          <div class="landing-mic" aria-hidden="true">
            <span class="landing-pulse"></span>
            <span class="landing-pulse"></span>
            <span class="landing-pulse"></span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <rect x="9" y="2.5" width="6" height="11.5" rx="3" fill="currentColor" stroke="none" />
              <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
              <path d="M12 17.5V21M8.5 21h7" />
            </svg>
          </div>

          <div class="landing-card signs-card glass-card">
            <div class="landing-card-top">
              <span class="mini-pill">Output</span>
              <span>DGS</span>
            </div>
            <div class="preview-signs" aria-hidden="true">
              <span>GUTEN</span>
              <span>MORGEN</span>
              <span>DANKE</span>
            </div>
            <p>Gebärden werden als Sequenz lesbar abgespielt.</p>
          </div>
        </div>
      </main>
    </section>
  `,
})
export class LandingPageComponent implements AfterViewInit, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  private gsapTimeline: any = null;
  private floatTweens: Array<{ kill: () => void }> = [];
  private waveAnimation: anime.AnimeInstance | null = null;

  @Output() readonly start = new EventEmitter<void>();

  ngAfterViewInit(): void {
    if (this.reduceMotion) return;

    this.zone.runOutsideAngular(() => {
      const root = this.host.nativeElement;
      const gsapInstance = typeof gsap !== "undefined" ? gsap : null;

      if (gsapInstance) {
        this.gsapTimeline = gsapInstance.timeline({ defaults: { ease: "power3.out" } });
        this.gsapTimeline
          .from(root.querySelector(".landing-nav"), { autoAlpha: 0, y: -18, duration: 0.55 })
          .from(root.querySelector(".landing-eyebrow"), { autoAlpha: 0, y: 14, duration: 0.45 }, "-=0.25")
          .from(root.querySelectorAll(".landing-line"), { autoAlpha: 0, y: 42, stagger: 0.08, duration: 0.8 }, "-=0.18")
          .from(root.querySelectorAll(".landing-subhead, .landing-actions, .landing-metrics"), { autoAlpha: 0, y: 20, stagger: 0.07, duration: 0.58 }, "-=0.42")
          .from(root.querySelector(".landing-mic"), { autoAlpha: 0, scale: 0.72, duration: 0.72 }, "-=0.45")
          .from(root.querySelectorAll(".landing-card"), { autoAlpha: 0, y: 28, rotate: -2, stagger: 0.11, duration: 0.72 }, "-=0.56");

        this.floatTweens = [
          gsapInstance.to(root.querySelectorAll(".landing-card"), {
            y: -10,
            duration: 2.8,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            stagger: 0.35,
          }),
          gsapInstance.to(root.querySelectorAll(".landing-orbit span"), {
            rotate: 360,
            duration: 18,
            repeat: -1,
            ease: "none",
            stagger: 1.2,
          }),
        ];
      }

      this.waveAnimation = anime({
        targets: root.querySelectorAll(".voice-wave span, .preview-signs span"),
        scaleY: [
          { value: 0.45, duration: 520 },
          { value: 1, duration: 520 },
        ],
        opacity: [0.45, 1],
        delay: anime.stagger(65),
        direction: "alternate",
        loop: true,
        easing: "easeInOutSine",
      });
    });
  }

  ngOnDestroy(): void {
    this.gsapTimeline?.kill();
    this.floatTweens.forEach((tween) => tween.kill());
    this.waveAnimation?.pause();
  }
}
