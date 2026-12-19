# Argument Analysis: The Psychosocial Engine: A Hybrid Architecture for Executive Function & Emotional Regulation

> Companion epistemic audit for [The Psychosocial Engine: A Hybrid Architecture for Executive Function & Emotional Regulation](../essay.md) · 15 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `hypothesis` | 5 | 33% | Speculative |
| `interpretation` | 3 | 20% | Analytical |
| `derived` | 3 | 20% | Formal |
| `normative` | 2 | 13% | Prescriptive |
| `needs-source` | 1 | 7% | Editorial |
| `fact` | 1 | 7% | Empirical |

---

## Thesis

**Central Claim (`hypothesis`):** Current AI assistants fail distressed users by assuming rational readiness while therapy bots fail by not executing real-world tasks; a local-first hybrid architecture uniting passive biometric feedback, gamified bilateral stimulation, and micro-step executive scaffolding can regulate anxiety while enabling task completion.

### Qualifiers & Scope

- Presented as a software design proposal and phased roadmap (MVP -> Voice/Memory -> Native Eye-Tracking) rather than a clinically validated system.
- Explicitly avoids medical diagnosis or clinical EMDR claims, framing minigames as non-clinical working-memory taxation.

### Underlying Assumptions

- Browser-based webcam rPPG and facial/voice affective computing can achieve sufficient accuracy under varied home lighting and hardware.
- Visual/auditory bilateral stimulation minigames reliably lower acute stress enough to unblock executive avoidance without becoming a distraction.
- Harm-reduction 'Anchor Mode' support without mandatory 911 escalation reduces net risk compared to corporate refusal/escalation policies.

---

## Limits

> The proposal makes unverified clinical/physiological efficacy claims for browser-based rPPG and bilateral-stimulation minigames while introducing real crisis-safety and distraction risks.

The core intervention claims—that browser-based webcam rPPG can reliably detect stress/heart rate (±5% of wearables) and that 2-minute rhythm minigames ('Orbit Sync', 'Canvas Wipe') lower cortisol and reduce distressing thought vividness—are extrapolated from clinical EMDR and laboratory affective-computing literature without empirical citations or prototype validation in real-world lighting, skin-tone, and webcam conditions.

The 'Safe Harbor' harm-reduction policy rejects mandatory crisis escalation ('not a mandatory reporter') in favor of local 'Anchor Mode' reality testing. While intended to prevent abandonment, relying on a local small LLM (e.g., Phi-3/Llama 3 via WebLLM) during severe 2 AM panic or self-harm crises carries significant safety and liability risks if the model hallucinates or fails to recognize acute physical danger.

As ADR 001, ADR 002, and ADR 003 themselves acknowledge, running WASM/MediaPipe biometrics and WebLLM locally imposes heavy client CPU/GPU load, synchronizing state between local and cloud LLMs adds architectural complexity, and embedding minigames directly inside task workflows risks becoming a procrastination sink rather than a productivity bridge.

### Rival Accounts

- Separation-of-concerns UX view: combining productivity, biometric surveillance, and gamified therapy in one interface increases cognitive load and distrust; users may prefer lightweight, dedicated tools.
- Clinical-safety view: unsupervised AI crisis companions without human escalation protocols pose unacceptable harm-amplification risks compared to curated crisis-resource handoffs.

### Falsifiers

- Benchmark testing of browser-based MediaPipe/OpenCV.js rPPG shows >5% BPM error or high false-positive stress alerts under normal home lighting and movement.
- Controlled user trials find that bilateral-stimulation minigames fail to reduce task-avoidance latency or measurably lower physiological stress.
- Local WebLLM grounding models exhibit unsafe or incoherent responses in simulated acute-distress evaluations.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Current AI assistants fail because they assume the user is rational and ready to work, while current therapy bots fail because they cannot help the user execute the tasks causing stress. | interpretation | Problem diagnosis in the Executive Summary. | Audit leading productivity assistants and mental-health chatbots for integrated task-execution and emotional-regulation capabilities. |
| C2 | The 'Safe Harbor' Anchor Protocol provides confidential, non-judgmental crisis grounding with encrypted local emotional data rather than shutting down or referring to 911. | normative | Harm-reduction and radical-agency design principle. | Evaluate safety outcomes and legal/ethical trade-offs of non-reporting AI crisis companions. |
| C3 | Breaking avoided tasks into micro-steps ('Just open the PDF, don't read it yet') with body-doubling support overcomes the 'Wall of Awful.' | hypothesis | Behavioral-activation and ADHD executive-function coaching heuristic. | Measure task-initiation rates in neurodivergent users with and without AI micro-stepping. |
| C4 | Alternating left/right inputs with stereo audio ('Orbit Sync') tax the visuospatial sketchpad, reducing the vividness and intensity of distressing thoughts. | hypothesis | Extrapolated from working-memory taxation accounts of EMDR without cited clinical studies. | Test subjective distress and thought-vividness ratings in randomized trials of Orbit Sync vs. passive rest. |
| C5 | Lateral mouse-movement cleaning/sorting games ('Canvas Wipe') mimic eye-movement desensitization patterns to lower cortisol. | needs-source | Specific physiological claim (cortisol reduction) asserted without clinical citation. | Measure salivary cortisol before and after lateral mouse-movement minigames in controlled trials. |
| C6 | Webcam-based remote photoplethysmography (rPPG) and facial/voice affective computing can estimate heart rate and detect stress, fatigue, or dissociation without wearables. | hypothesis | Proposed passive biometric monitoring pipeline (OpenCV.js, MediaPipe). | Benchmark rPPG BPM accuracy (target ±5% of wearable) and affective-state precision across diverse lighting and skin tones. |
| C7 | Low-demand reality testing in Anchor Mode counters catastrophic thinking during 2 AM panic spirals without offering platitudes. | hypothesis | CBT-inspired crisis interaction design in Scenario A. | Evaluate user anxiety reduction and safety in simulated distress dialogues. |
| C8 | Correlating biometric pulse spikes with mock-interview transcripts ('Game Tape' review) helps users identify and drill exact moments of confidence loss. | hypothesis | Biofeedback training concept in Scenario B. | Test whether biometric-annotated interview transcripts improve subsequent interview performance over standard mock interviews. |
| C9 | Running rPPG and facial landmark extraction locally in the browser via WebAssembly (WASM) and MediaPipe enhances user trust, reduces server costs, and lowers feedback latency. | derived | Architectural trade-off analysis in ADR 001. | Profile client CPU/GPU utilization and round-trip latency of WASM biometric pipelines. |
| C10 | Local browser biometric processing imposes higher CPU/GPU usage on the client device and requires modern browser support. | fact | Standard client-side WebAssembly/WebGL compute constraint acknowledged in ADR 001. | Measure frame rate and battery/CPU impact on mid-tier laptops during simultaneous rPPG and WebGL rendering. |
| C11 | Using a small local LLM (e.g., Phi-3 or Llama 3 via WebLLM) for immediate grounding and a cloud LLM for executive planning keeps the system functional offline while increasing state-synchronization complexity. | derived | Architectural trade-off analysis in ADR 002. | Test offline WebLLM grounding latency and state-sync consistency with cloud planning calls. |
| C12 | Integrating bilateral stimulation into task flows differentiates the tool from standard PM apps for neurodivergent users, though it risks being perceived as a distraction. | interpretation | Product-differentiation and UX-risk assessment in ADR 003. | Conduct usability testing with neurodivergent participants comparing task completion vs. distraction rates. |
| C13 | True clinical EMDR-style eye-tracking games require high-frequency native camera access beyond what browser APIs allow. | interpretation | Platform capability constraint motivating Phase 3 native app. | Compare browser WebRTC/MediaPipe gaze-tracking frame rates and precision against native desktop/mobile eye-tracking SDKs. |
| C14 | End-to-end AES-256-GCM encryption for emotional and biometric logs protects user data sovereignty. | derived | Cryptographic specification in the Technology Stack Summary. | Audit key-management and local-storage threat model in the implemented client. |
| C15 | The biometric engine must achieve webcam BPM accuracy within ±5% of a wearable device. | normative | Acceptance test criterion TC-BIO-01 in the Traceability Matrix. | Run validation suite TC-BIO-01 against reference pulse-oximeter/wearable readings. |
