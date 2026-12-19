# Argument Analysis: Quantum Gravity via Retarded Field Theory: A Path Beyond Geometric Spacetime

> Companion epistemic audit for [Quantum Gravity via Retarded Field Theory: A Path Beyond Geometric Spacetime](../essay.md) · 15 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `conjecture` | 5 | 33% | Speculative |
| `fact` | 2 | 13% | Empirical |
| `secondhand` | 2 | 13% | Empirical |
| `hypothesis` | 2 | 13% | Speculative |
| `derived` | 1 | 7% | Formal |
| `model` | 1 | 7% | Formal |
| `contested` | 1 | 7% | Analytical |
| `estimate` | 1 | 7% | Empirical |

---

## Thesis

**Central Claim (`conjecture`):** Reformulating gravity as retarded field interactions in flat Minkowski spacetime eliminates the need to quantize geometry, enabling standard quantum field theory quantization, force unification in 3+1 dimensions, and testable lensing and orbital deviations from General Relativity.

### Qualifiers & Scope

- Categorized under scifi in source front matter and relies on an external companion orbital-mechanics paper not present in this repository.
- Linearized flat-space wave equations omit non-linear gravitational self-coupling and two-loop ultraviolet divergences.

### Underlying Assumptions

- All gravitational phenomena, including strong-field collapse and light deflection, can be reproduced on a fixed flat Minkowski background.
- Causal retardation naturally regulates ultraviolet divergences and yields power-counting renormalizability.
- Photons respond to gravitational forces rather than following null geodesics of an effective metric.

---

## Limits

> The paper's core claims—that flat-spacetime retarded gravity is power-counting renormalizable, resolves dark matter and black hole horizons, and yields distinct lensing—conflict with standard results in perturbative quantum gravity and contain an internal factor-of-2 discrepancy in the lensing appendix.

First, the claim in Section 4.2 that formulating gravity as a tensor field h_mu_nu on flat Minkowski spacetime makes it 'power-counting renormalizable' is false in standard quantum field theory. Regardless of whether the background is flat or curved, the gravitational coupling G/c^4 (equivalently 1/M_Pl^2) has negative mass dimension, meaning loop diagrams generate higher-derivative counterterms at every order in perturbation theory (as established by DeWitt and Weinberg, whom the paper itself cites).

Second, the paper's centerpiece empirical test—force-based light deflection differing from Einstein's 4GM/(c^2 b)—is underspecified and internally inconsistent. In Section 3.1, the retarded formula multiplies 4GM/(c^2 b) by an unspecified correction [1 + alpha(...)], whereas Appendix A.2's C++ code sets base_deflection = 2*G*mass/(c^2*b) (half of Einstein's value) and calls undefined helper functions. Meanwhile, VLBI and Cassini Shapiro-delay measurements already confirm General Relativity's light-bending and retardation predictions to ~10^-4–10^-5.

Third, major claims—such as explaining galactic rotation curves without dark matter, eliminating event horizons, and unifying weak, strong, electromagnetic, and gravitational couplings—are either deferred to an unavailable companion post or asserted without solving the coupled non-linear field equations.

### Rival Accounts

- Linearized General Relativity (and Deser's 1970 self-coupled spin-2 derivation) already uses retarded Green's functions on flat Minkowski space at leading order, but shows that consistent coupling to total stress-energy inevitably recovers curved-spacetime General Relativity.
- Effective Field Theory of Quantum Gravity (Donoghue) treats GR as a predictive low-energy quantum field theory below the Planck scale without requiring perturbative renormalizability at all energies.

### Falsifiers

- High-precision VLBI and optical gravitational lensing measurements match General Relativity's 4GM/(c^2 b) with zero frequency-dependent or retardation corrections to 10^-6 precision.
- Solar-system spacecraft ranging, GPS timing, and binary-pulsar timing continue to match curved-spacetime GR with zero flat-space retarded deviations.
- Event Horizon Telescope shadow observations and LIGO/Virgo black hole ringdowns confirm horizon-scale photon-ring and quasinormal-mode signatures.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Attempts to quantize Einstein's curved-spacetime formulation of gravity have proven perturbatively non-renormalizable, requiring infinite counterterms. | fact | Established result in perturbative quantum gravity, supported by citations [1] (DeWitt 1967) and [2] (Weinberg 1979). | Verify against DeWitt (1967), Weinberg (1979), and Goroff & Sagnotti (1986). |
| C2 | Retarded gravitational interactions in flat spacetime provide superior numerical properties for spacecraft navigation and empirically support the flat-spacetime approach. | secondhand | Deferred to companion paper [3] ('Retarded-Time Relativistic Dynamics for Practical Orbital Mechanics'), which is not in this repository. | Inspect the companion paper's orbital-mechanics benchmarks against JPL/DE ephemerides. |
| C3 | In flat Minkowski spacetime, gravitational potentials obey the retarded wave equation Box h_mu_nu = -(16*pi*G/c^4) T_mu_nu. | derived | Standard linearized Einstein field equation in harmonic/Lorenz gauge on a flat Minkowski background. | Verify linearized GR in harmonic gauge (e.g., Carroll or Misner-Thorne-Wheeler). |
| C4 | Photons in gravitational fields follow force-based dynamics rather than geometric geodesics, producing measurably different lensing angles than General Relativity. | hypothesis | Proposed in Section 2.2 and 3.1 without deriving the photon-gravity force law F^mu_grav. | Compare force-based deflection against VLBI radio-interferometric lensing bounds. |
| C5 | Formulating gravity as retarded fields in flat spacetime makes canonical quantization straightforward, turning gravitons into field excitations rather than geometry fluctuations. | model | Standard Fierz-Pauli linearized graviton quantization in flat space (omitting gauge-fixing and Gupta-Bleuler/ghost constraints). | Check canonical quantization of massless spin-2 fields in flat Minkowski space. |
| C6 | Retarded field theory predicts time-varying, frequency-dependent lensing and gravitational-wave lensing correlations that geometric theory does not predict. | hypothesis | Qualitative predictions in Section 3.2 without quantitative dispersion formulas. | Test multi-frequency VLBI lensing and pulsar timing/GW-lensing correlations. |
| C7 | Retarded field theory in flat spacetime is power-counting renormalizable and its loop integrals converge because retardation regulates UV divergences. | conjecture | Asserted in Section 4.2 without power-counting proof; contradicts the negative mass dimension of G/c^4. | Compute the superficial degree of divergence for 1-loop and 2-loop diagrams with coupling sqrt(G). |
| C8 | Electromagnetic, gravitational, weak, and strong interactions all share the same retarded wave-equation structure and unify at high energies in 3+1 dimensions. | conjecture | Schematic analogy in Section 5 omitting non-Abelian self-interactions, chiral fermions, and Higgs symmetry breaking. | Verify whether retarded wave equations without non-Abelian gauge structure reproduce QCD confinement and electroweak symmetry breaking. |
| C9 | Cosmological expansion and dark energy may be artifacts of using geometric theory instead of flat-spacetime retarded field dynamics. | conjecture | Asserted in Section 6.1–6.2 without deriving Hubble's law, CMB acoustic peaks, or Type Ia supernova luminosity-distance relations. | Test whether flat-space retarded gravity reproduces the CMB power spectrum and BAO scale. |
| C10 | Galactic rotation curves can be explained through retarded gravity without dark matter. | secondhand | Attributed to companion paper [3] without presenting the rotation-curve calculation here. | Inspect companion paper [3] and test against Bullet Cluster lensing and Tully-Fisher scaling. |
| C11 | Gravitational collapse in retarded field theory creates strong field regions rather than event horizons, preserving unitarity and eliminating firewall paradoxes. | conjecture | Asserted in Section 7 without solving nonlinear strong-field collapse. | Compare against EHT horizon-scale imaging and LIGO ringdown quasinormal modes. |
| C12 | String theory requires 10+ dimensions and currently has no testable predictions. | contested | Standard critique of string phenomenology; string theorists contest 'no testable predictions' in principle. | Review literature on string phenomenology and swampland/cosmological bounds. |
| C13 | In Einstein's general relativity, the deflection angle for light passing mass M at impact parameter b is 4GM/(c^2 b). | fact | Standard weak-field General Relativity result (note: Appendix A.1 correctly writes 2 * r_s / b = 4GM/(c^2 b), whereas Appendix A.2 writes 2GM/(c^2 b)). | Verify standard Schwarzschild null-geodesic deflection formula. |
| C14 | Distinguishing retarded field theory from General Relativity requires lensing precision better than delta theta / theta ~ 10^-6 to 10^-4. | estimate | Stated target precision range in Appendix A.3 without deriving the numerical magnitude of alpha. | Compare against current VLBI and Gaia astrometric deflection precision (~10^-4 to 10^-5). |
| C15 | If experimentally validated, retarded field theory would enable graviton lasers, quantum gravity communications, and retarded field propulsion drives. | conjecture | Speculative technological extrapolation in Section 9. | Assess gravitational radiation cross-sections and power requirements for graviton emission. |

---

## References

- [@1] DeWitt, B.S. "Quantum Theory of Gravity." *Physical Review*, 160(5):1113-1148, 1967.
- [@2] Weinberg, S. "Ultraviolet Divergences in Quantum Theories of Gravitation." In *General Relativity: An Einstein Centenary Survey*, pp. 790-831. Cambridge University Press, 1979.
- [@3] "Retarded-Time Relativistic Dynamics for Practical Orbital Mechanics: A Novel Framework for High-Precision Space Mission Design." 2025.
- [@11] Will, C.M. "The Confrontation between General Relativity and Experiment." *Living Reviews in Relativity*, 17(1):4, 2014.
- [@12] Hawking, S.W. "Particle Creation by Black Holes." *Communications in Mathematical Physics*, 43(3):199-220, 1975.
- [@13] Almheiri, A., et al. "Black Holes: Complementarity or Firewalls?" *Journal of High Energy Physics*, 2013(2):62, 2013.
