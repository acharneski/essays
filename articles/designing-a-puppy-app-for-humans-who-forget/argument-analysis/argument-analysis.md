# Argument Analysis: Designing a Puppy App for Humans Who Forget

*Minimum viable cognition for a household with a new dog*

> Companion epistemic audit for [Designing a Puppy App for Humans Who Forget](../essay.md) · 16 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `hypothesis` | 3 | 19% | Speculative |
| `interpretation` | 3 | 19% | Analytical |
| `needs-source` | 2 | 13% | Editorial |
| `normative` | 2 | 13% | Prescriptive |
| `derived` | 2 | 13% | Formal |
| `guess` | 1 | 6% | Speculative |
| `model` | 1 | 6% | Formal |
| `secondhand` | 1 | 6% | Empirical |
| `fact` | 1 | 6% | Empirical |

---

## Thesis

**Central Claim (`normative`):** A household puppy-care app succeeds by acting as shared prospective memory—using one-tap zero-entry logging, anchor-triggered adaptive routine chains, and non-guilting state-recomputed reminders—so that humans coordinate care reliably with decreasing app interaction over time.

### Qualifiers & Scope

- Scoped to multi-person households, especially those with distractible or ADHD members, caring for a new puppy.
- Assumes household members carry a phone or share a kitchen device and will perform a single-tap confirmation.

### Underlying Assumptions

- Data-entry friction causes pet-tracking apps to be abandoned faster than households internalize routines.
- Guilt-inducing overdue counts, streaks, and nagging alarms degrade compliance and cause notification opt-out.
- Current care status and routine cursor position can be derived deterministically from an immutable append-only event log plus current time.

---

## Limits

> The design rests on unverified behavioral hypotheses about ADHD/household UX, relies on every household member actually tapping the app once, and faces offline sync lag on the duplicate-feeding guard.

The essay is a prescriptive design specification grounded in personal experience rather than empirical user trials. Key claims—that households learn routines within a week, that recomputing fresh state prevents abandonment better than overdue counters, and that chain graduation sustains care quality—are plausible UX hypotheses rather than tested findings. The single factual platform claim (iOS 16.4+ Web Push requiring home-screen installation) is accurate, whereas psychological and veterinary background claims (prospective memory in ADHD, alarm fatigue, and the age-plus-one bladder rule) lack inline citations.

Technically, the local-first set-union sync model assumes devices sync promptly enough for the duplicate-feeding guard to fire. In a household with intermittent backyard reception or an iOS PWA closed in the background, two people can still tap Fed within minutes of each other before logs converge, turning the 'canonical race condition' into an undetected double meal. Similarly, if household members skip tapping entirely during chaotic days, fresh-state recomputation can falsely reassure ('You're good') or prompt unnecessary repeats because the event log is silent.

Finally, the 'less interaction is success' framing fits a healthy puppy whose routines stabilize quickly, but breaks down for puppies with chronic medical needs, complex multi-dosage schedules, or households with frequent rotating caregivers (dog walkers, sitters) who have not internalized the unwritten household habits.

### Rival Accounts

- Simple physical cues—such as a magnetic 'Fed: AM / PM' slider on the refrigerator or a whiteboard—solve the duplicate-feeding and shared-memory problem with zero phone battery, sync lag, or onboarding friction.
- Some distractible users rely on persistent alarms and visible overdue badges precisely because passive, calm-housemate copy is too easy to ignore when hyperfocused on another task.
- Detailed logging and streak mechanics may sustain engagement for data-motivated users long enough to catch subtle health patterns (e.g., gradual urinary tract issues) that minimal one-tap logs obscure.

### Falsifiers

- Controlled trials in multi-person ADHD households show no significant difference in 30-day retention or missed-care incidents between a zero-entry chain app and a standard scheduled checklist app.
- Offline replica lag or forgotten taps cause duplicate feedings or missed medications at rates comparable to unassisted household coordination.
- Graduating routine chains leads to a measurable rebound in missed care steps once reminders go quiet.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Humans in a new-puppy household learn daily routines within roughly a week, while data-entry friction causes tracking apps to be abandoned. | guess | Author's product-design judgment and personal household observation. | Survey or longitudinal retention study of new-puppy owners using pet-care apps. |
| C2 | Prospective memory—remembering to perform future intentions—is impaired by ADHD and further diffused across multi-person households. | needs-source | Stated as psychological background without an inline citation. | Verify against peer-reviewed literature on prospective memory in ADHD and collaborative memory diffusion. |
| C3 | If logging a care event takes more effort than shouting a question across the house, household members will default to shouting. | hypothesis | Behavioral friction principle comparing tap latency to vocal inquiry. | A/B test one-tap logging vs. multi-field form logging in multi-person households. |
| C4 | Offering a low-cost Undo button prevents hesitation that would otherwise cause users to stop tapping. | hypothesis | UX error-tolerance principle. | Measure tap-through rate and error-recovery usage with and without immediate Undo chips. |
| C5 | Feeding the puppy twice because two people act without syncing is the most expensive routine coordination failure in a puppy household. | interpretation | Comparison of duplicate meals against missed or duplicated walks/training. | Compare clinical/behavioral consequences of overfeeding vs. other routine duplications. |
| C6 | Recomputing status fresh from recent events without accumulating overdue task counts prevents guilt-driven app abandonment. | hypothesis | Design hypothesis contrasting stateless-feeling status computation against backlog counters. | Run retention and re-engagement experiments comparing overdue-count UIs to fresh-state UIs. |
| C7 | Conflating Events, Plans, and Expectations in the data model turns pet-care apps into nagging task managers. | model | Conceptual separation of past facts, user intentions, and predicted needs. | Audit existing pet-care apps for whether overdue nagging stems from treating predictions as fixed tasks. |
| C8 | A commonly cited rule of thumb for puppy bladder holding capacity is roughly one hour per month of age plus one, capped at a daytime maximum. | secondhand | Commonly cited veterinary/training rule of thumb mentioned without a specific citation. | Cross-check veterinary housetraining guidelines (e.g., AVSAB or AKC recommendations). |
| C9 | Households organize daily puppy care around event-anchored sequences rather than fixed clock schedules. | interpretation | Observation of wake-up, meal, and nap-driven puppy routines. | Log timestamps of puppy care events across households to test correlation with wake/meal anchors vs. wall-clock hours. |
| C10 | Graduating reliable routine chains by silencing their reminders is a valid measure of product success. | normative | Explicit value commitment to minimum viable cognition over engagement metrics. | Evaluate whether user-reported stress and dog care outcomes remain high after chain graduation. |
| C11 | Excessive notifications cause users to disable all alerts, leading them to miss genuinely critical reminders. | needs-source | Well-known alarm-fatigue phenomenon stated without citation. | Cite empirical HCI/clinical studies on alert fatigue and notification opt-out. |
| C12 | Notification copy should read like a calm housemate speaking aloud in the kitchen rather than a compliance system. | normative | Editorial and UX tone standard for non-guilting reminders. | Usability test user emotional response to calm housemate copy vs. standard task-manager copy. |
| C13 | Writing taps immediately to local IndexedDB ensures logging works in backyards with poor reception by keeping the network off the critical path. | derived | Follows from local-first browser storage architecture. | Test PWA offline tap latency and sync recovery in airplane mode. |
| C14 | Representing events as immutable UUID-keyed records with tombstone undo and deriving routine cursors locally eliminates mutable-state sync conflicts. | derived | Set-union CRDT property of immutable append-only logs plus pure local state derivation. | Verify deterministic cursor equivalence across concurrent offline edits after log union. |
| C15 | On iOS 16.4 and later, Web Push notifications work only for progressive web apps that have been added to the home screen. | fact | Apple WebKit / iOS 16.4 Web Push platform specification. | Verify against Apple Developer / WebKit release notes for iOS 16.4 Web Push. |
| C16 | Gamification features such as streaks, points, and badges turn missed days into perceived losses that trigger guilt loops. | interpretation | Behavioral design critique of streak mechanics in care apps. | Review behavioral psychology studies on streak-loss aversion in habit-tracking apps. |
