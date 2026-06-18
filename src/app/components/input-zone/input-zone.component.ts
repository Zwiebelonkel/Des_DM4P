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
import { SessionService } from "../../services/session.service";

declare const gsap: any;

/**
 * INPUT ZONE — Mikrofon (echte Spracherkennung über die SessionService/B1) +
 * Texteingabe + .txt-Upload. Mikrofon wird direkt an der Session gesteuert;
 * getippter/hochgeladener Text wird nach oben emittiert.
 */
@Component({
  selector: "sb-input-zone",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="input-zone">
      <div class="hero-copy">
        <div class="hero-eyebrow">
          <span class="status-dot"></span>
          DGS Live Translator
        </div>
        <h1 class="headline">
          <span class="hero-line">Sprich natürlich.</span>
          <span class="hero-line accent">SignBridge macht daraus Gebärden.</span>
        </h1>
        <p class="subhead">
          Eine reduzierte, schnelle Landing Experience für barrierearme Kommunikation:
          Sprache rein, Transkript sichtbar, Gebärdensequenz sofort animiert raus.
        </p>
        <div class="hero-metrics" aria-label="Produktvorteile">
          <span><strong>Live</strong> Mikrofon</span>
          <span><strong>DGS</strong> Pipeline</span>
          <span><strong>Anime.js</strong> Motion</span>
        </div>
      </div>

      <div class="hero-stage" aria-label="Interaktive Übersetzungsdemo">
        <div class="hero-orbit" aria-hidden="true">
          <span></span><span></span><span></span>
        </div>
        <div class="hero-visual-card glass-card">
          <div class="hero-card-top">
            <span class="mini-pill">Input</span>
            <span class="wave-dot"></span>
          </div>
          <div class="voice-wave" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span>
            <span></span><span></span>
          </div>
          <p>„Guten Morgen, danke für deine Hilfe.“</p>
        </div>

        <div class="mic-wrap" [class.recording]="session.recording()">
          <span class="pulse-ring"></span>
          <span class="pulse-ring"></span>
          <span class="pulse-ring"></span>
          <button
            class="mic-btn"
            [attr.aria-label]="
              session.recording() ? 'Aufnahme stoppen' : 'Aufnahme starten'
            "
            (click)="session.toggleMic()"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <rect
                x="9"
                y="2.5"
                width="6"
                height="11.5"
                rx="3"
                fill="currentColor"
                stroke="none"
              />
              <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
              <path d="M12 17.5V21M8.5 21h7" />
            </svg>
          </button>
          <div class="listening" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
        </div>

        <div class="hero-visual-card sign-preview-card glass-card">
          <div class="hero-card-top">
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

      <div class="mic-hint">
        {{
          session.recording()
            ? "Höre zu …"
            : session.supported
              ? "Zum Sprechen tippen"
              : "Spracherkennung hier nicht verfügbar — bitte Text eingeben"
        }}
      </div>
      <div class="alt-input">
        <span class="divider-or">oder</span>

        <form class="text-input" (submit)="submitText(field); $event.preventDefault()">
          <input
            #field
            type="text"
            name="phrase"
            autocomplete="off"
            placeholder="Text eingeben, z. B. „hallo danke"
            aria-label="Text zum Übersetzen eingeben"
          />
          <button type="submit">Übersetzen</button>
        </form>

        <label class="upload-btn">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M12 16V4M8 8l4-4 4 4" />
            <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
          </svg>
          Textdatei hochladen
          <input
            type="file"
            accept=".txt,text/plain"
            hidden
            (change)="onFile($event)"
          />
        </label>
      </div>
    </section>
  `,
})
export class InputZoneComponent implements AfterViewInit, OnDestroy {
  readonly session = inject(SessionService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  private gsapTimeline: any = null;
  private floatTweens: Array<{ kill: () => void }> = [];

  /** Emittiert getippten oder hochgeladenen Text. */
  @Output() readonly text = new EventEmitter<string>();

  ngAfterViewInit(): void {
    if (this.reduceMotion) return;

    this.zone.runOutsideAngular(() => {
      const root = this.host.nativeElement;
      const headline = root.querySelectorAll(".hero-line");
      const cards = root.querySelectorAll(".hero-visual-card");
      const controls = root.querySelectorAll(".hero-eyebrow, .subhead, .hero-metrics, .mic-hint, .alt-input");

      const gsapInstance = typeof gsap !== "undefined" ? gsap : null;

      this.gsapTimeline =
        gsapInstance
          ? gsapInstance.timeline({ defaults: { ease: "power3.out" } })
          : null;

      if (this.gsapTimeline) {
        this.gsapTimeline
          .from(".hero-eyebrow", { autoAlpha: 0, y: 14, duration: 0.45 })
          .from(headline, { autoAlpha: 0, y: 36, stagger: 0.08, duration: 0.75 }, "-=0.18")
          .from(controls, { autoAlpha: 0, y: 18, stagger: 0.05, duration: 0.55 }, "-=0.38")
          .from(".mic-wrap", { autoAlpha: 0, scale: 0.72, duration: 0.72 }, "-=0.4")
          .from(cards, { autoAlpha: 0, y: 26, rotate: -2, stagger: 0.1, duration: 0.7 }, "-=0.55");

        this.floatTweens = [
          gsapInstance.to(".hero-visual-card", {
            y: -10,
            duration: 2.8,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            stagger: 0.35,
          }),
          gsapInstance.to(".hero-orbit span", {
            rotate: 360,
            duration: 18,
            repeat: -1,
            ease: "none",
            stagger: 1.2,
          }),
        ];
      }

      anime({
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
  }

  submitText(field: HTMLInputElement): void {
    const value = field.value.trim();
    if (!value) return;
    this.text.emit(value);
    field.value = "";
  }

  onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "").trim();
      if (text) this.text.emit(text);
    };
    reader.readAsText(file);
    input.value = ""; // erlaubt erneutes Hochladen derselben Datei
  }
}
