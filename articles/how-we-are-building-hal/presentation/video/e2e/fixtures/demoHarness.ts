import path from 'node:path';
import { expect, type Page } from '@playwright/test';
import {
  createDemoHarness,
  demoHoverPoint,
  demoPressKey,
  installDemoCursor,
  type EpisodeContext,
} from '@cognotik/e2e-demo-kit';

export { demoHoverPoint, demoPressKey, installDemoCursor, type EpisodeContext };

export interface PresentationState {
  slideIndex: number;
  slideNumber: number;
  totalSlides: number;
  slideId: string;
  currentStep: number;
  totalSteps: number;
  stageWidth: number;
  stageHeight: number;
}

const E2E_ROOT = path.resolve(import.meta.dirname, '..');
const VIDEO_ROOT = path.resolve(E2E_ROOT, '..');
const PRESENTATION_ROOT = path.resolve(VIDEO_ROOT, '..');

export const harness = createDemoHarness({
  projectName: "How We Are Building HAL",
  brandLabel: 'Cognotik Essays',
  repoRoot: PRESENTATION_ROOT,
  demoRoot: VIDEO_ROOT,
  seriesDir: VIDEO_ROOT,
  repoUrl: 'https://essays.cognotik.com/',
});

export const { defineEpisode, showIntroSplash, showOutroSplash } = harness;

export async function openPresentation(page: Page, appUrl: string, theme = "paper-light"): Promise<void> {
  const url = new URL(
    `presentation.html?theme=${encodeURIComponent(theme)}&chromeless=1`,
    appUrl
  ).toString();
  await page.goto(url, {
    waitUntil: 'domcontentloaded',
  });
  await expect(page.locator('#slide-1')).toBeVisible();
  await waitForSlideStep(page, 1, 0, false);
}

export async function getPresentationState(page: Page): Promise<PresentationState> {
  return page.evaluate(() => {
    const api = (window as unknown as { __presentation?: { getState: () => PresentationState } }).__presentation;
    if (!api) {
      throw new Error('window.__presentation API missing — rebuild presentation.html with build-presentation.mjs');
    }
    return api.getState();
  });
}

export async function waitForSlideStep(
  page: Page,
  expectedSlideNum: number,
  expectedStepNum: number,
  paced = true
): Promise<PresentationState> {
  const slide = page.locator(`#slide-${expectedSlideNum}`);
  await expect(slide).toBeVisible();
  await expect(slide).toHaveAttribute('data-current-step', String(expectedStepNum));
  if (expectedStepNum > 0) {
    const stepEl = slide.locator(`[data-step="${expectedStepNum}"]`).first();
    if ((await stepEl.count()) > 0) {
      await expect(stepEl).toHaveAttribute('data-reveal-state', 'current');
    }
  }
  const state = await getPresentationState(page);
  expect(state.slideNumber).toBe(expectedSlideNum);
  expect(state.currentStep).toBe(expectedStepNum);
  if (paced) await page.waitForTimeout(280);
  return state;
}

export async function advanceStep(
  page: Page,
  expectedSlideNum: number,
  expectedStepNum: number,
  paced = true
): Promise<PresentationState> {
  await demoPressKey(page, 'ArrowRight');
  return waitForSlideStep(page, expectedSlideNum, expectedStepNum, paced);
}

export async function hoverElementCenter(page: Page, selector: string): Promise<void> {
  const loc = page.locator(selector).first();
  if ((await loc.count()) === 0) return;
  const box = await loc.boundingBox();
  if (!box) return;
  await demoHoverPoint(page, Math.round(box.x + box.width / 2), Math.round(box.y + box.height / 2));
}
