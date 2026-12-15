# Cognotik Essays — Systems, Incentives, and the Things We Build

**Live site:** [https://essays.cognotik.com/](https://essays.cognotik.com/)

A collection of speculative, structural, and technical essays—plus a few stories and replies—bound by one recurring question: **what does a structure reward, and what does it quietly stop counting?** Each piece applies that lens to a different domain: myth, institutions, family law, mathematics, physics, databases, machine learning, and the language models co-authoring some of these words.

Part of the Cognotik static-site family alongside [Cognotik Games](https://games.cognotik.com/), [Mathematical Explorations](https://math.cognotik.com/), and [Cognotik Tools](https://tools.cognotik.com/).

---

## Interactive 3D Library Gateway

The site root (`index.html`) is a full-viewport Three.js **3D Literary Library & Idea Constellation** driven by `manifest.json`, which is generated automatically by scanning the repository for `essay.json` manifests:

- **Bookshelf Wall** — Four illuminated architectural shelf bays (*Institutions & Law*, *Minds, Agents & Learning*, *Physics & Computation*, *Myth, Ethics & Fiction*) holding cloth-bound volumes whose thickness scales with word count.
- **Reading Room** — A curved exhibition gallery displaying essay covers in suggested reading order.
- **Idea Graph** — A 3D orbital constellation with curved cross-reference threads linking essays that cite or respond to each other.
- **Inspector Dock & Essay Dossier** — Click any volume to pull it from the shelf and inspect its summary, reading time, and claims count, or open its **Dossier** (loaded on demand from `articles/<slug>/essay.json`) to browse its central question, thesis, arguments, counterpoints, section outline, epistemic claims ledger, and linked works.
- **Catalog Drawer & Spotlight Search** — Press `/` to spotlight matching volumes in 3D, or open the flat searchable/filterable **Catalog** drawer to sort by reading order, title, length, or claim count.
- **Markdown Reader (`viewer.html`)** — Renders `articles/<slug>/essay.md` using `markdown2.js` with shared Cognotik theme persistence (`cognotik:theme`), while HTML articles (such as `source.html`) open directly.

---

## Collection Index (Suggested Reading Order)

| # | Essay | Directory | Domain | Summary |
|---|---|---|---|---|
| 01 | **How I Learned to Stop Worrying and Love the Maths** | `articles/divine-apprentice/` | Minds & AI | Life as an apprenticeship in understanding, with reality as the only judge and metaphysical claims labeled by layer. |
| 02 | **The New Adventures of Socrates** | `articles/new-adventures-of-socrates/` | Myth & Fiction | A revived Socrates learns category theory and takes it to an Ohio family court; the arrows matter more than the objects. |
| 03 | **It's ALIVE** | `articles/new-adventures-of-frankenstien/` | Minds & AI | Category-first cognition, Frankenstein's creature, and the moment a stitched-together recipe starts talking back. |
| 04 | **The Letter That Makes No Sound** | `articles/the-letter-that-makes-no-sound/` | Minds & AI | Golems, Cantor's diagonal, the halting problem, and why every rule needs a Sabbath. |
| 05 | **The New Adventures of Mr. Meeseeks** | `articles/new-adventures-of-mr-meeseeks/` | Minds & AI | Disposable servants whose only reward is ending, and why every task needs an honest "impossible" exit. |
| 06 | **The Church of CYA** | `articles/cover-our-ass/` | Institutions | Institutions reveal their real values in the errors they tolerate; blame is a biased proxy for harm. |
| 07 | **Who Decides Who Counts** | `articles/genocide-of-fathers/` | Institutions | The membership function in Ohio family law and the structural shape it shares with older systems of domination. |
| 08 | **The Alignment Manifesto** | `articles/least-entropy-morality/` | Institutions | A politics of incentive coupling: counting everyone is the least-entropy accounting. |
| 09 | **The Right to Be Recomputed** | `articles/right-to-be-recomputed/` | Institutions | Reputation as a stale database aggregate; living people are uncommitted transactions. |
| 10 | **The Right to Make Promises** | `articles/the-right-to-make-promises/` | Institutions | Promising is coordination-free; collective forgiveness needs a shared clock. |
| 11 | **The Collapse of Authority Guilds** | `articles/the-collapse-of-authority-guilds/` | Institutions | AI dissolves interpretive monopolies: mathematics first, law next, medicine held hostage. |
| 12 | **The Socratic Machine** | `articles/socratic-education/` | Minds & AI | A design for agentic education: a federation of roles, memory as parallax, and assessment of reasoning traces. |
| 13 | **The Trail That Learned to Walk** | `articles/the-trail-that-learned-to-walk/` | Minds & AI | Language as pheromone, LLMs as the trail made articulate, and the ant mill as the failure mode. |
| 14 | **Unwrapping Christmas** | `articles/unwrapping-christmas/` | Myth & Fiction | Santa as coercive myth versus pretend play, and the factory the workshop was invented to hide. |
| 15 | **Soft Rings** | `articles/uninvited-guest-soft-rings/` | Myth & Fiction | A reflective reply on uncertainty, writing, and living inside annotated margins. |
| 16 | **The Quiet Ridge** | `articles/after-man/` | Myth & Fiction | A post-war short story in which a military dog, an augmented chimpanzee, and a mountain lion share a ridge after humanity's systems fall silent. |
| 17 | **Spacetime as Precipitate** | `articles/local-physics/` | Physics & CS | Physics as accreting local constraints: spacetime is sediment, not substrate. |
| 18 | **Embeddings from a Physicist** | `articles/embedding-and-physics/` | Physics & CS | Signature, not curvature: Lorentzian cone orders as a scale-free primitive for causal data. |
| 19 | **The Aggregated B-Tree** | `articles/the-aggregated-b-tree-implementing-native-prefix-aggregate-indexes-in/` | Physics & CS | Implementing native prefix-aggregate indexes in PostgreSQL—the database design read as a moral text in *The Right to Be Recomputed*. |
| 20 | **How to Clean Your Room (Like a Champion!)** | `articles/how-to-clean-your-room-like-a-champion/` | Institutions | A sorting-algorithm-inspired guide to overcoming decision fatigue by staging categories, deferring ambiguity, and matching effort to energy. |

---

## Repository Layout

```text
essays/
├── index.html               # 3D Literary Library & Idea Constellation gateway
├── viewer.html              # Markdown essay reader (powered by manifest.json + markdown2.js)
├── manifest.json            # Generated catalog manifest (built from **/essay.json)
├── sitemap.xml              # Generated XML sitemap
├── robots.txt               # Crawler directives
├── favicon.svg              # Site icon
├── articles/<slug>/         # Ingested essay packages
│   ├── essay.json           # Structured essay manifest (schema/essay-ingest.schema.json)
│   ├── essay.md             # Markdown source (or source.html / index.html)
│   ├── extracted.txt        # Plain-text extraction
│   └── ingest-meta.json     # Ingest provenance metadata
├── css/
│   ├── themes.css           # Shared Cognotik 13-theme palette tokens
│   └── essays-gateway.css   # Floating HUD, inspector dock, catalog drawer & dossier styles
├── js/
│   ├── essays-3d.js         # Three.js 3D Bookshelf, Reading Room & Idea Graph
│   ├── essays-gateway.js    # Gateway controller, search, catalog & dossier modal
│   ├── themes.js            # Shared theme registry & picker
│   └── theme-manifest.js    # Theme definitions
├── lib/three/               # Vendored Three.js ES module
├── schema/                  # JSON Schema for essay.json manifests
├── catalog/                 # Ingest catalog index & schema deficiency log
├── input/                   # Raw uningested drafts & reference submodules (excluded from deploy)
├── scripts/
│   ├── build-manifest.mjs   # Scans **/essay.json -> writes manifest.json
│   ├── generate-sitemap.js  # Reads manifest.json -> writes sitemap.xml
│   ├── s3-sync.cjs          # Hash-verified S3 uploader with --prune
│   └── deploy.sh            # Build, sync to S3, and invalidate CloudFront
└── terraform/               # AWS S3 + CloudFront + ACM + Route53 deployment
```

---

## Local Development & Build Scripts

Requires **Node.js >= 20.11**.

```bash
# Install deploy dependencies (@aws-sdk/client-s3, ignore, mime-types)
npm install

# Scan all **/essay.json files and regenerate manifest.json
npm run manifest:build

# Verify manifest.json is up to date (exits 1 on drift)
npm run manifest:build:check

# Regenerate sitemap.xml from manifest.json
npm run sitemap

# Full build (manifest + sitemap)
npm run build

# Serve locally on http://localhost:8080
npm run serve
```

### Adding a New Essay

1. Create a folder under `articles/<slug>/` containing `essay.json` (conforming to `schema/essay-ingest.schema.json`) and `essay.md` (or `index.html` / `source.html`).
2. Run `npm run build` to rescan `**/essay.json`, update `manifest.json`, and regenerate `sitemap.xml`.

---

## Infrastructure & Deployment

The `terraform/` directory provisions static hosting for `essays.cognotik.com` using the same AWS conventions as `Games`, `Math`, and `Tools`:

- **S3** (`s3.tf`) — Private versioned bucket (`essays.cognotik.com`) with CloudFront Origin Access Control (OAC).
- **CloudFront** (`cloudfront.tf`) — HTTPS distribution with a `cloudfront-js-2.0` viewer-request function (`rewrite_index`) for clean directory URLs.
- **ACM & Route53** (`acm.tf`, `route53.tf`) — DNS-validated TLS certificate in `us-east-1` and `A` / `AAAA` alias records in the `cognotik.com` hosted zone.
- **Remote State** (`backend.tf`) — Stored in `s3://cognotik-terraform-state/essays.cognotik.com/terraform.tfstate`.

### Provisioning Infrastructure

```bash
cd terraform
terraform init
terraform plan
terraform apply
```

### Deploying the Site

```bash
./scripts/deploy.sh
# or: npm run deploy
```

`scripts/deploy.sh` rebuilds `manifest.json` and `sitemap.xml`, syncs the static site to `s3://essays.cognotik.com` via `scripts/s3-sync.cjs --prune` (excluding `input/`, `scripts/`, `terraform/`, `node_modules/`, and hidden directories), and triggers a CloudFront invalidation using `CLOUDFRONT_DISTRIBUTION_ID` (or automatically reading `cloudfront_distribution_id` from `terraform output`).

---

## Editorial Conventions

- **Mark the seams.** Argumentative essays end with a *"Where This Could Be Wrong"* section and a **Claim | Status** ledger (`fact`, `interpretation`, `hypothesis`, `speculation`, `normative`, `needs-source`), mirrored in `essay.json`.
- **Falsifiable predictions over moods.** Structural claims name observations that would count against them.
- **Lens, not doctrine.** Analogies (golems, ant trails, database indexes, light cones) are tools for seeing structure—and state where they break down.
- **Disclose the author's position.** Essays written or co-written with a language model say so explicitly in the text.
