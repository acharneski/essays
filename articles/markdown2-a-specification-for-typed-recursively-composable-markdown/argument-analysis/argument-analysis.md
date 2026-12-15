# Argument Analysis: Markdown2: A Specification for Typed, Recursively Composable Markdown

*Working draft 0.2*

> Companion epistemic audit for [Markdown2: A Specification for Typed, Recursively Composable Markdown](../essay.md) · 18 tracked claims · Mode: `authored`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `derived` | 7 | 39% | Formal |
| `fact` | 4 | 22% | Empirical |
| `normative` | 4 | 22% | Prescriptive |
| `interpretation` | 2 | 11% | Analytical |
| `hypothesis` | 1 | 6% | Speculative |

---

## Thesis

**Central Claim (`normative`):** Adding a single heredoc-delimited, explicitly typed and encoded opaque resource primitive to CommonMark unifies attachments, frontmatter, diagrams, remote assets, nested documents, and multi-key encrypted sections while guaranteeing streaming parser determinism and fail-closed security—provided readers enforce strict no-sniffing type authority, incremental resource quotas, and per-node capability gates.

### Qualifiers & Scope

- Viewers, handler registries, and specific encryption/compression decoder profiles are deliberately out of scope as companion specifications.
- Inline base64 and encrypted payloads degrade git diffs and bloat repositories; repository workflows are advised to use policy-gated `encoding="uri"` references.
- Encrypted resources conceal content but cannot conceal existence, declared outer type, title, or byte length without profile-level padding.

### Underlying Assumptions

- Implementers can integrate resource-block recognition into the block-start phase of a CommonMark 0.31.2 parser rather than using regex pre-passes.
- Authors will choose exact heredoc terminator tokens that do not appear bare (modulo trailing horizontal whitespace) inside payloads.
- Independent implementations can agree on a minimal baseline of `rel` tokens and media types without Markdown2 becoming a media-type registry or layout platform.

---

## Limits

> As Working Draft 0.2, Markdown2's claims of independent multi-language implementability, CommonMark parity, and ecosystem adoption remain untested against independent implementations, and its strict no-sniffing and HTML-comment wrapper rules carry real authoring friction.

First, the specification's primary design goal—that a developer in any language can implement Markdown2 correctly from this document alone without consulting the reference PWA—is an untested hypothesis. Edge-case interactions between CommonMark 0.31.2 block-start rules (lazy continuation, nested list-item indentation, blockquote markers) and Markdown2's `<!--` compatibility wrapper or committed `<<<TOKEN` blocks could still harbor ambiguities until multiple independent parsers pass Categories A–H.

Second, several key companion pieces—the Markdown2 Viewer API, Decoder Profiles (`age`, `gpg`, `zstd`, `br`), and `uri` scheme policies—are intentionally deferred out of scope. Until those companion specs exist, portable encrypted or non-gzip compressed documents depend on unstandardized external conventions, and readers may diverge on UX for batch capability grants and fallback stubs.

Third, the strictness of no-sniffing (`image/jpg` never routed to `image/jpeg`) and the fragility of the HTML-comment wrapper (which breaks in legacy CommonMark viewers if a textual payload contains `-->`, and requires authors to remember to wrap binary payloads) create real authoring friction. Conversely, inline base64 and non-deterministic encryption conflict directly with git-based version control, forcing repository users back onto `encoding="uri"` where `uri` is locked by default.

### Rival Accounts

- Sidecar-directory / bundle format account (e.g., TextBundle, EPUB, ZIP-wrapped Markdown): Packaging Markdown alongside external binary assets in a container archive avoids inline base64 bloat and git-diff noise while keeping plain Markdown untouched.
- MDX / custom-directive extension account: Using AST-aware fenced directives or JSX/component syntax integrates tightly with web toolchains rather than relying on opaque heredoc blocks.
- Strict MIME-sniffing / permissive-alias reader account: Real-world viewers that normalize common author typos (like `image/jpg` -> `image/jpeg`) reduce author friction at minimal security cost if restricted to safe image decoders.

### Falsifiers

- Two independent implementers working solely from Draft 0.2 produce divergent parse trees or decode states on inputs in Compatibility Test Suite Categories A–E, G, or H.
- A conforming CommonMark 0.31.2 block parser cannot integrate Markdown2's `<!--` wrapper lookahead and container-prefix stripping without breaking existing CommonMark suite fixtures.
- In practice, authors overwhelmingly bypass strict `<<<TOKEN` syntax or strict no-sniffing in favor of permissive fence aliases, leaving the core primitive unused.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | Embedding opaque resources that declare their type and encoding—and can nest recursively—subsumes attachments, embedded images, compressed assets, diagrams, remote resources, frontmatter, and encrypted sections under one primitive. | interpretation | Unified data-model design reducing eight document features to Resource + Node + recursive `text/markdown` handler. | Verify that all eight listed features map cleanly to Resource/Node combinations in §§3–7. |
| C2 | Draft 0.2's goal is a specification small enough that someone can implement it correctly in any language from the spec alone without the reference implementation. | hypothesis | Stated design goal; not yet validated by independent third-party implementations. | Test whether independent implementers in Rust, Swift, or Java pass Categories A–H using only Draft 0.2. |
| C3 | A self-chosen, exact heredoc terminator lets authors paste arbitrary serializations unchanged, lets parsers slice payloads without copying, and eliminates parser disagreement on resource boundaries. | derived | Follows from uninterpreted byte-exact line scanning for the declared terminator token. | Verify against §4.1 Terminator rules and §8 ABNF grammar. |
| C4 | Keeping `rel` on the parent-child Node rather than on the Resource avoids inventing custom MIME types like `application/x-markdown2-frontmatter+yaml`. | interpretation | Separation of object identity (`type`) from document role (`rel`). | Verify how `application/yaml` and `application/json` serve both `metadata` and `inline` roles via `Node.rel`. |
| C5 | Committing the parser on `<<<TOKEN` (even when attributes are malformed) prevents a typo from turning an opaque payload back into Markdown. | derived | Syntactic commitment rule ensures malformed openers emit `failed` nodes with opaque payloads. | Verify Test Suite B.1–B.3 against §4.1 Commitment rules. |
| C6 | Draft 0.1's `x-` attribute reservation is withdrawn in favor of `vendor-name` extension attributes, following RFC 6648. | fact | RFC 6648 explicitly deprecates `x-` parameter prefixes in application protocols. | Verify RFC 6648 recommendations against `x-` prefixes. |
| C7 | Falling back to ordinary Markdown prose on an unterminated block makes parsers non-streaming and fails open by leaking raw ciphertext, private data, or attacker HTML into the prose renderer. | derived | Backtracking requires whole-file buffering and reinterprets unclosed payloads as Markdown. | Compare streaming state machines under backtracking vs. fail-closed `unterminated-resource` nodes. |
| C8 | Draft 0.1's top-level-only resource restriction combined with nesting `text/markdown` deadlocked inside list items, because the nested document inherited the same top-level restriction. | derived | Logical consequence of applying top-level-only recognition recursively inside list containers. | Verify that top-level-only recognition cannot place a resource inside a list item even via nesting. |
| C9 | Recognizing resource blocks requires tracking open fenced code blocks, HTML blocks, and containers, so a regex pre-pass at column 0 cannot parse Markdown2. | derived | CommonMark block-nesting context determines whether `<<<TOKEN` is literal code or a block opener. | Test a regex pre-pass against `<<<TOKEN` inside a fenced code block. |
| C10 | YAML metadata handlers MUST use a safe-loading schema and MUST NOT instantiate application objects or resolve language-specific tags. | normative | Prevents remote code execution via YAML deserialization gadgets (e.g., `!!python/object`). | Verify Test Suite H.3 and safe-load behavior in standard YAML parsers. |
| C11 | Compressing secret data together with adversary-influenced data before encryption leaks plaintext information through ciphertext length (CRIME/BREACH). | fact | Established cryptographic side-channel attack class (CRIME/BREACH). | Verify CRIME/BREACH compression-oracle literature. |
| C12 | Encryption decoder profiles MUST specify authenticated encryption (AEAD) so tampered ciphertext cannot decode into attacker-chosen bytes under a trusted type. | normative | Unauthenticated encryption permits ciphertext malleability and type-handler exploitation. | Verify RFC 5116 AEAD guarantees against chosen-ciphertext tampering. |
| C13 | Permitting `file:` URI resolution by default exposes local files (such as `/etc/passwd`) and leaks credentials via UNC paths (`file://attacker/share`). | fact | Known local-file-inclusion and SMB/NTLM credential-relay vulnerabilities. | Verify security advisories on `file://` SSRF and SMB credential leakage. |
| C14 | Enforcing byte quotas only after a decoder finishes fails to stop decompression bombs, where a few kilobytes of gzip can expand to gigabytes mid-stream. | fact | Standard DEFLATE/gzip expansion ratio (~1000:1+). | Verify incremental streaming byte-counting against a gzip bomb (Test Suite H.1). |
| C15 | Base64 payloads never contain `-->`, making the HTML comment compatibility wrapper safe for base64-encoded resources in legacy CommonMark viewers. | derived | RFC 4648 base64 character set excludes `-` and `>`. | Verify RFC 4648 base64 alphabet. |
| C16 | Inline base64 and non-deterministic encrypted payloads bloat repositories and defeat `git diff` review, so repository workflows should prefer `encoding="uri"` with user-configured project trust. | normative | Practical tradeoff between self-contained portability and line-oriented version control. | Evaluate git repository diff/bloat behavior with inline base64 vs. `encoding="uri"`. |
| C17 | Concealing an encrypted resource's true type with `type="application/octet-stream"` fails under no-sniffing because the unlocked reader has no type to dispatch a handler on. | derived | Consequence of authoritative typing (§6.1) without content sniffing. | Trace unlocking an `application/octet-stream` resource under §5.5 and §6.1. |
| C18 | Every new feature proposal for Markdown2 should be rejected if a standalone developer could no longer implement it correctly from the spec alone. | normative | Core minimalism criterion protecting spec self-containment. | Apply the criterion to deferred features such as same-document references (§7.4) and registries (§10). |

---

## References

- [@commonmark0312] CommonMark Spec, version 0.31.2.
- [@rfc2119] Bradner, S. (1997). *Key words for use in RFCs to Indicate Requirement Levels*. BCP 14, RFC 2119 / RFC 8174.
- [@rfc4648] Josefsson, S. (2006). *The Base16, Base32, and Base64 Data Encodings*. RFC 4648.
- [@rfc6648] Saint-Andre, P., Crocker, D., & Nottingham, M. (2012). *Deprecating the "X-" Prefix and Similar Constructs in Application Protocols*. RFC 6648.
- [@rfc7763] Leonard, S. (2016). *The text/markdown Media Type*. RFC 7763.
