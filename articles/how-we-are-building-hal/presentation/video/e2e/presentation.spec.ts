import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import {
  advanceStep,
  defineEpisode,
  getPresentationState,
  hoverElementCenter,
  openPresentation,
  showIntroSplash,
  showOutroSplash,
  waitForSlideStep,
} from './fixtures/demoHarness.js';

interface NarrationStep {
  revealIndex: number;
  text: string;
  highlightSelector?: string | null;
  bannerLabel?: string | null;
  pauseAfterMs?: number;
}

interface NarrationSlide {
  id: string;
  index: number;
  title: string;
  beat?: string;
  totalSteps?: number;
  steps?: NarrationStep[];
  text?: string;
  highlightSelector?: string | null;
  bannerLabel?: string | null;
}

interface NarrationDoc {
  schemaVersion?: number;
  theme?: string;
  viewport?: { width: number; height: number };
  slides: NarrationSlide[];
}

const NARRATION_PATH = path.resolve(import.meta.dirname, "../../narration.json");
const narrationData = JSON.parse(readFileSync(NARRATION_PATH, 'utf8')) as NarrationDoc;

function getSlideSteps(slide: NarrationSlide): NarrationStep[] {
  if (Array.isArray(slide.steps) && slide.steps.length > 0) {
    return slide.steps;
  }
  return [
    {
      revealIndex: 0,
      text: (slide.text || slide.title || '').trim(),
      highlightSelector: slide.highlightSelector ?? null,
      bannerLabel: slide.bannerLabel ?? null,
      pauseAfterMs: 450,
    },
  ];
}

const allNarrationLines = narrationData.slides
  .flatMap((s) => getSlideSteps(s).map((st) => st.text))
  .filter(Boolean);

defineEpisode(
  test,
  {
    slug: 'report',
    title: "How We Are Building HAL",
    narrationLines: allNarrationLines,
  },
  async ({ page, appUrl, narrator, demo, paced }) => {
    const slides = narrationData.slides;

    await showIntroSplash(page, narrator, {
      badge: 'Presentation',
      title: "How We Are Building HAL",
      subtitle: `${slides.length} slides — full narrated presentation`,
    });

    await openPresentation(page, appUrl, narrationData.theme || "paper-light");

    for (let i = 0; i < slides.length; i++) {
      const slide = slides[i];
      const slideNum = i + 1;
      const steps = getSlideSteps(slide);

      // Verify we are on slideNum at step 0 before speaking
      const initialState = await waitForSlideStep(page, slideNum, 0, paced);
      expect(initialState.totalSteps).toBe(steps.length - 1);

      for (let sIdx = 0; sIdx < steps.length; sIdx++) {
        const step = steps[sIdx];
        if (sIdx > 0) {
          // Step-aware advance: ArrowRight reveals next bullet/item without skipping the slide
          await advanceStep(page, slideNum, step.revealIndex, paced);
        }

        // Capture opening screenshot on step 0 (and final revealed screenshot on last step if multi-step)
        if (sIdx === 0) {
          await demo.capture(page, `${String(slideNum).padStart(2, '0')}-${slide.id}`, slide.title);
        }

        if (step.text) {
          if (step.highlightSelector) {
            await narrator.speakDuring(page, step.text, async () => {
              if (paced) await page.waitForTimeout(350);
              await hoverElementCenter(page, `#slide-${slideNum} ${step.highlightSelector}`);
            });
          } else {
            await narrator.say(page, step.text);
          }
        }

        if (paced && (step.pauseAfterMs ?? 0) > 0) {
          await page.waitForTimeout(step.pauseAfterMs ?? 400);
        }
      }

      if (steps.length > 1) {
        await demo.capture(
          page,
          `${String(slideNum).padStart(2, '0')}-${slide.id}-complete`,
          `${slide.title} (all steps revealed)`
        );
      }

      // Guarantee every progressive step on this slide was revealed before advancing to the next slide
      const endState = await getPresentationState(page);
      expect(endState.currentStep).toBe(endState.totalSteps);

      if (i < slides.length - 1) {
        await advanceStep(page, slideNum + 1, 0, paced);
      }
    }

    await showOutroSplash(page, narrator);
  }
);
