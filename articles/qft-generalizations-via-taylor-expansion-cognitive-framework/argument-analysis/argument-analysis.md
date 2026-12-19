# Argument Analysis: QFT Generalizations via Taylor Expansion Cognitive Framework

> Companion epistemic audit for [QFT Generalizations via Taylor Expansion Cognitive Framework](../essay.md) · 15 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `needs-source` | 5 | 33% | Editorial |
| `fact` | 4 | 27% | Empirical |
| `estimate` | 3 | 20% | Empirical |
| `derived` | 2 | 13% | Formal |
| `normative` | 1 | 7% | Prescriptive |

---

## Thesis

**Central Claim (`interpretation`):** Viewing quantum field theory extensions through a systematic Taylor-expansion framework clarifies their domains of validity, experimental constraints, and correlation structures, while machine learning accelerates global Wilson-coefficient inference without replacing convergence and physical grounding.

### Qualifiers & Scope

- Asymptotic series (perturbative QED/QCD and large-N expansions) do not converge in the strict Taylor-series sense.
- Not all physical phenomena can be captured by local operator expansions.

### Underlying Assumptions

- Low-energy physics below a cutoff scale Lambda can be organized by local operator dimensions or small dimensionless ratios.
- Precision multi-channel measurements can disentangle correlated Wilson coefficients.

---

## Limits

> While grounded in standard Effective Field Theory and Chiral Perturbation Theory, the essay cites numerous experimental bounds and ML speedup figures without bibliographic references, and stretches 'Taylor expansion' to cover asymptotic series.

The organizing metaphor of a 'Taylor expansion cognitive framework' is analytically useful for derivative and EFT operator expansions, but as Section 1.2 itself acknowledges, perturbative QED, QCD, and large-N expansions are asymptotic series rather than convergent Taylor series. Grouping both under a single Taylor-expansion umbrella risks blurring the distinction between power-series convergence within a finite radius and asymptotic divergence.

Although the essay quotes specific numerical bounds—such as LHC Run 2 limits on Higgs EFT operators, HL-LHC and FCC-ee/FCC-hh sensitivities, ChPT NNLO scattering lengths, and non-commutative QFT bounds—it provides zero bibliographic citations. Several values (such as the illustrative correlation matrix in Section 7.3 and the 100x reduction in likelihood evaluations via Gaussian processes in Section 7.4) are presented as typical benchmarks without specifying the dataset, process, or benchmark study.

Finally, the title's 'Cognitive Framework' and the source front matter's 'scifi' category are never explained in the body text, which reads as a straightforward pedagogical survey of EFT and ML-assisted phenomenology.

### Rival Accounts

- Non-perturbative QFT approaches (lattice gauge theory, conformal bootstrap, S-matrix bootstrap) bypass local Taylor/operator expansions altogether when strong coupling or low cutoffs invalidate power counting.
- In global SMEFT fits, Fisher-information / profile-likelihood methods and Markov Chain Monte Carlo with polynomial morphing already achieve high efficiency without neural-network amplitude surrogates.

### Falsifiers

- Discovery of light new physics or non-local dynamics below the assumed cutoff Lambda where the local dimension-6 EFT expansion breaks down.
- Empirical benchmarks showing neural-network amplitude surrogates introduce unacceptable systematic bias compared to direct polynomial morphing in global SMEFT fits.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | The Standard Model Lagrangian can be systematically extended with higher-dimension operators suppressed by powers of a new-physics scale Lambda, valid for energies E << Lambda. | fact | Standard Effective Field Theory formulation in particle physics. | Verify against standard SMEFT/EFT textbooks and review articles. |
| C2 | Current LHC constraints place the new-physics scale Lambda >= 1-10 TeV for most SMEFT operators. | needs-source | Standard collider-phenomenology summary range stated without citation. | Verify against published ATLAS and CMS Run 2 SMEFT global-fit summaries. |
| C3 | Perturbative QED and large-N QCD expansions are asymptotic series rather than convergent Taylor series. | fact | Established mathematical-physics property (Dyson's argument for QED; factorial growth of Feynman diagrams). | Verify standard results on asymptotic divergence of perturbative QFT series. |
| C4 | LHC Run 2 (139 fb^-1) bounds \|c_H/Lambda^2\| < 0.15 TeV^-2, \|c_HW/Lambda^2\| < 0.05 TeV^-2, and \|c_HB/Lambda^2\| < 0.08 TeV^-2. | needs-source | Specific numerical limits quoted without reference to an experimental combination. | Cross-check against ATLAS/CMS Run 2 Higgs EFT constraint tables. |
| C5 | HL-LHC (3000 fb^-1) will probe Higgs EFT scales up to Lambda ~ 3-5 TeV, while FCC-ee will reach Lambda ~ 10-30 TeV indirectly. | estimate | Collider-study sensitivity projections quoted without citing the specific Snowmass/FCC-ee CDR reports. | Verify against HL-LHC Yellow Report and FCC-ee Conceptual Design Report. |
| C6 | The dimension-6 operator O_H modifies the Higgs trilinear self-coupling as lambda_hhh = lambda_SM (1 + 3 c_H v^2 / Lambda^2), giving a ~17% shift for c_H = 1 and Lambda = 1 TeV. | derived | Follows algebraically from v approx 246 GeV: 3 * (0.246)^2 / 1^2 approx 0.18 (order ~17%). | Evaluate 3 * (246 GeV)^2 / (1000 GeV)^2 = 0.1815 and check normalization convention of O_H. |
| C7 | Chiral Perturbation Theory breaks down at sqrt(s) ~ 4*pi*f_pi approx 1.2 GeV near the rho meson mass. | fact | Standard naive dimensional analysis (NDA) breakdown scale of ChPT. | Verify 4 * pi * 92.2 MeV approx 1.16 GeV and rho(770) resonance scale. |
| C8 | The pion decay constant is f_pi = 92.21(14) MeV and the experimental pion-pion scattering length a_0^0 = 0.220(5) matches NNLO ChPT's 0.219(3). | needs-source | Precision empirical and theoretical values quoted without PDG or ChPT literature citations. | Verify against PDG meson listings and Colangelo, Gasser, Leutwyler (2001). |
| C9 | Non-commutative QFT is motivated by string theory but currently has no experimental evidence. | fact | Accurate summary of theoretical motivation (e.g., Seiberg-Witten) and null experimental searches. | Verify against Seiberg-Witten (1999) and experimental non-commutativity bounds. |
| C10 | Assuming theta^{0i} = 0, Lamb shift, synchrotron radiation, and CMB observations bound sqrt(\|theta\|) > 10^-20 m to 10^-19 m. | needs-source | Experimental bounds quoted without citation (note: usually phrased as upper bound on sqrt(\|theta\|) or lower bound on M_NC; sign of inequality in text should be checked). | Verify whether the cited Lamb-shift/CMB bounds are upper bounds sqrt(\|theta\|) < 10^-19 m (i.e. M_NC > TeV) rather than '>'. |
| C11 | For sqrt(\|theta\|) = 10^-19 m, the non-commutative modification to muon g-2 is ~10^-24, which is unobservable. | estimate | Dimensional estimate scaling as (m_mu / M_NC)^2. | Check (0.1 GeV / 2 TeV)^2 ~ 2.5e-9 vs. loop-suppressed scaling in NC-QED. |
| C12 | In SMEFT, SU(2)xU(1) gauge invariance, flavor symmetries, and shared observables correlate Wilson coefficients, requiring multiple channels for individual extraction. | derived | Follows from the linear transformation matrix relating O_HW, O_HB, O_HWB to delta g_hZZ, delta g_hWW, delta g_hgg. | Verify rank and linear combinations of the 3x3 Higgs-gauge coupling matrix in Section 7.3. |
| C13 | Current LHC global fits show a strong correlation (rho > 0.8) between c_HW and c_HWB. | needs-source | Empirical global-fit correlation quoted without citation to a specific LHC combination. | Verify against published ATLAS/CMS or SMEFiT global-fit correlation matrices. |
| C14 | Neural-network amplitude regression accelerates evaluation by 10^3-10^4x and Gaussian-process optimization reduces global fit evaluations from ~10^4 to ~10^2. | estimate | Order-of-magnitude performance comparison without specifying the benchmark model or parameter dimension. | Test evaluation counts on a concrete multi-parameter SMEFT likelihood. |
| C15 | Not all physics can be captured by Taylor expansions, and convergence must be carefully analyzed in each case. | normative | Methodological caution concluding Section VI. | Assess against non-perturbative phenomena such as confinement and instantons. |
