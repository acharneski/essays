# Argument Analysis: The Aggregated B-Tree: Implementing Native Prefix-Aggregate Indexes in PostgreSQL

*A design for monoidal subtree aggregates in an append-mostly, partition-isolated Index AM*

> Companion epistemic audit for [The Aggregated B-Tree: Implementing Native Prefix-Aggregate Indexes in PostgreSQL](../essay.md) · 34 tracked claims · Mode: `extracted`

## Epistemic Profile

| Status | Count | Share | Category |
|---|---:|---:|---|
| `fact` | 10 | 29% | Empirical |
| `derived` | 7 | 21% | Formal |
| `hypothesis` | 7 | 21% | Speculative |
| `interpretation` | 3 | 9% | Analytical |
| `definition` | 3 | 9% | Formal |
| `estimate` | 2 | 6% | Empirical |
| `guess` | 2 | 6% | Speculative |

---

## Thesis

**Central Claim (`hypothesis`):** Embedding fixed-width monoidal partial aggregates into PostgreSQL B-tree internal downlinks and leaf headers enables O(log N) range and prefix aggregations inside the Index Access Method when paired with a CLEAN/DIRTY MVCC epoch protocol, append-only partitioning, top-down DIRTY flagging with local delta batching, and Generic WAL.

### Qualifiers & Scope

- Design proposal only; performance, WAL-volume, contention, and recovery claims are unmeasured
- Targets append-mostly, declaratively partitioned workloads where historical partitions are frozen via VACUUM FREEZE
- Restricts aggregated payloads to fixed-width, memory-aligned integer or fixed-point types

### Underlying Assumptions

- Workloads can tolerate an append-only invariant prohibiting in-place updates and deletes on aggregated columns
- Top-down DIRTY flagging during descent does not introduce lock-order inversions under concurrent splits and vacuum
- Historical partitions remain frozen long enough for CLEAN fast-path gains to outweigh reduced fan-out

---

## Limits

This is a design, not an implementation, and none of the performance, WAL-volume, contention, or recovery claims has been measured. The timings in Table 1 and the plan in Section 8 are targets and illustrations. Several code sketches are simplified. The range descent in §6.1 follows one boundary path only and skips right-link handling. The tuple structs in §2.3 and §2.4 use `Datum keys[]` for readability, whereas an on-disk tuple would encode keys through PostgreSQL's index tuple machinery. The structs also carry `int64` payloads, while §1.2 allows `int128` monoids, so the layouts would need a wider payload field for those types.

The top-down `DIRTY` marking in §4.2 assumes that ancestor downlinks can be updated during descent without introducing lock-order inversions, and that assumption needs stress testing against real split and vacuum interleavings. The split posting in §4.3 relies on an invertible monoid, and non-invertible monoids need a recompute step that is only mentioned, not specified. Because every insert marks its ancestor path `DIRTY`, the `CLEAN` fast path helps mainly frozen historical partitions, and an active partition behaves like a conventional index scan until it is frozen. The Fenwick-plus-SIMD page structure in §2.5 is a hypothesis, since Fenwick queries touch scattered entries rather than a contiguous array. Window-function matching in the planner hook is not worked out.

Rival accounts include trigger-maintained summary tables, materialized views, BRIN indexes, columnar rollup stores, and continuous-aggregate features in time-series extensions. Each may be preferable when writes are not append-only or when exact snapshot isolation on recent data matters more than historical range queries.

---

## Claim Ledger

| ID | Claim | Status | Basis | Check |
|---|---|---|---|---|
| C1 | In a standard B-tree index, internal pages only route traversal and leaf tuples hold index keys with heap TIDs | fact | nbtree README [@pgdg2025b] | Read the nbtree README and page layout |
| C2 | The index versus executor divide is historical rather than algorithmic, since a B-tree is an augmented interval tree | interpretation | Structural analogy | Compare with augmented-tree literature |
| C3 | An index holding monoidal partial aggregates can answer range aggregates in O(log N) when the aggregates consulted are visible to the snapshot | derived; assumes CLEAN downlinks | Sections 1.1 and 3.2 | Count pages touched in a prototype |
| C4 | For an invertible monoid, a range aggregate equals the upper prefix aggregate minus the prefix just below the lower bound | derived | Group inverse property | Compare against a brute-force scan |
| C5 | A range query over a non-invertible monoid combines at most 2(h-1)(B-1) sub-aggregates | derived | At most B-1 whole siblings per non-leaf level on each of two boundary paths | Instrument the sub-aggregate count |
| C6 | IEEE-754 floating-point addition is not associative in general | fact | [@goldberg1991] | Evaluate both groupings on chosen values |
| C7 | Growth of a variable-length numeric accumulator would cause relocations and page splits during routine leaf inserts | hypothesis; untested | Page storage mechanics | Prototype a numeric payload and measure split rate |
| C8 | `abtree` supports only fixed-width monoid types | definition | Design constraint of this piece | Inspect the operator class definitions |
| C9 | `nbtree` implements Lehman-Yao with high keys and right-links | fact | [@lehman1981]; [@pgdg2025b] | Read the nbtree README |
| C10 | A downlink aggregate must equal the combination of the tuples directly beneath it | definition | Design requirement | Verify with an amcheck-style consistency checker |
| C11 | PostgreSQL pages are 8 KB by default, with line pointers growing forward and tuple data growing backward | fact | [@pgdg2025c] | Inspect a page with `pageinspect` |
| C12 | A leaf page holds roughly 200 to 400 tuples | estimate | 8 KB page divided by roughly 20 to 40 bytes per tuple | Compute from the actual tuple size |
| C13 | An in-page Fenwick structure with SIMD gives O(log K) page-local prefix sums | hypothesis; untested | [@fenwick1994]; design reasoning | Microbenchmark against a linear scan |
| C14 | Heap tuples carry `xmin` and `xmax` while index tuples do not | fact | [@pgdg2025c] | Inspect heap and index tuples with `pageinspect` |
| C15 | A Visibility Map check of a subtree cannot be O(1) without descending to leaf TIDs | derived | Heap placement is independent of index key order | Count VM lookups on an unclustered table |
| C16 | Under the append-only invariant, a CLEAN downlink never exposes an uncommitted or invisible row | derived | Frozen tuples are visible to all; CLEAN is set only after the freeze check | Test concurrent snapshots during `VACUUM FREEZE` |
| C17 | `abtree` enforces a strict append-only invariant | definition | Design constraint of this piece | Check that updates and deletes are rejected |
| C18 | A height-three tree with 200 to 400 entries per page holds about 8 million to 60 million tuples | estimate | 200 to 400 entries per page, cubed | Recompute with measured fan-outs |
| C19 | In standard `nbtree`, an insert modifies one leaf and parents change only on splits | fact | [@pgdg2025b] | Trace WAL records for inserts |
| C20 | Synchronous bottom-up delta locking can create ABBA buffer deadlocks | interpretation | Lock-order inversion argument | Stress a prototype with deadlock logging |
| C21 | An asynchronous delta queue breaks `READ COMMITTED` visibility of committed deltas | interpretation | Staleness argument | Run a commit-then-read test |
| C22 | Top-down DIRTY marking during descent avoids lock inversions | hypothesis; untested | Strict top-down lock order | Stress concurrent inserts, splits, and vacuum |
| C23 | Posting a split downlink leaves the net parent aggregate unchanged for invertible monoids | derived | Algebra in section 4.3 | Check invariants after concurrent splits |
| C24 | A missing custom resource manager prevents WAL replay and breaks recovery | fact | [@pgdg2025g] | Start recovery without the extension loaded |
| C25 | Core PostgreSQL replays Generic WAL records without extension code | fact | [@pgdg2025a] | Replay on a standby without the extension |
| C26 | With `full_page_writes` on, the first modification after a checkpoint emits a full page image | fact | [@pgdg2025e] | Inspect WAL with `pg_waldump` |
| C27 | Modifying internal pages on every insert could raise WAL volume by 3x to 8x | guess | No measurement | Compare WAL bytes with `nbtree` in a prototype |
| C28 | For multi-million-row ranges with mostly CLEAN downlinks, query cost drops by several orders of magnitude | hypothesis; untested | Cost model in section 7.2 | Benchmark against `nbtree` plus aggregation |
| C29 | The timings in Table 1 are achievable design targets | guess | No measurement | Benchmark each scan pattern |
| C30 | Concurrent updates to the same summary row serialize on its row lock | fact | [@pgdg2025d] | Run concurrent updates and inspect `pg_locks` |
| C31 | Replacing summary tables with an append-only `abtree` lowers write contention on hot accounts | hypothesis; untested | Removal of row-level serialization | Compare throughput on a hot-account workload |
| C32 | DIRTY downlinks force leaf traversal with snapshot checks, so uncommitted data is not returned | derived | Protocol in section 3.2 | Test with open transactions during scans |
| C33 | Scan cost under DIRTY downlinks approaches an index-only scan plus fan-out overhead | hypothesis; untested | Fallback path is a leaf scan | Benchmark a fully DIRTY tree |
| C34 | Recovery time with Generic WAL stays close to vanilla PostgreSQL | hypothesis; untested | No custom replay logic | Measure crash recovery time on equal workloads |

---

## Unnumbered Inline Annotations

| Status | Section | Excerpt |
|---|---|---|
| `derived` | 1. Mathematical and Algorithmic Foundations | Evaluating floating-point aggregates across differing internal node partitionings can therefore produce different results for identical ranges. |
| `derived` | 1. Mathematical and Algorithmic Foundations | With this restriction, aggregate updates never change the byte footprint of internal routing tuples. |
| `derived` | 1. Mathematical and Algorithmic Foundations | This follows from the conservation invariant and associativity. |
| `fact` | 3. Transaction Isolation, MVCC, and Visibility | In early conceptual models of aggregated indexes, it was proposed that a subtree could be evaluated in $O(1)$ by consulting the relation's **Visibility Map** (VM) to check whether all tuples in the subtree are visible. |
| `derived` | 3. Transaction Isolation, MVCC, and Visibility | Closed historical partitions undergo `VACUUM FREEZE`, which makes all internal downlinks `CLEAN`. Queries spanning millions of historical rows then evaluate in $O(\log N)$ time, bypassing millions of index and heap reads. |
| `derived` | 4. Concurrency Control and Write Propagation | In an aggregated B-tree, inserting a value $v$ into a leaf conceptually requires updating the aggregates along the ancestor spine up to the root. |
| `interpretation` | 4. Concurrency Control and Write Propagation | 1. **Synchronous bottom-up locking.** Pushing deltas synchronously from leaf to root inverts the Lehman-Yao top-down lock ordering. |
| `hypothesis` | 4. Concurrency Control and Write Propagation | 2. **Deferred aggregation queues (DAQ).** Offloading updates to an asynchronous shared-memory ring buffer processed by background workers fails to preserve ACID guarantees, because the deltas of a committed transaction must be visible to subsequent `READ COMMI... |
| `fact` | 5. Crash Recovery and Generic WAL Logging | In standard `nbtree`, internal pages are modified rarely (only on splits), which keeps full page image emission minimal. |
| `derived` | 5. Crash Recovery and Generic WAL Logging | 1. **Append-only leaf clustering.** In append-mostly workloads, inserts concentrate on the rightmost leaf page, so only the rightmost ancestor spine is touched and post-checkpoint full page images on that spine are limited to about $h$ pages. |

---

## References

- [@pgdg2025b] PostgreSQL Global Development Group. *nbtree README*, `src/backend/access/nbtree/README`. https://github.com/postgres/postgres/blob/master/src/backend/access/nbtree/README. Accessed 2025-01-01.
- [@goldberg1991] Goldberg, David. *What Every Computer Scientist Should Know About Floating-Point Arithmetic*. ACM Computing Surveys 23(1), 1991.
- [@lehman1981] Lehman, Philip L., and S. Bing Yao. *Efficient Locking for Concurrent Operations on B-Trees*. ACM Transactions on Database Systems 6(4), 1981.
- [@pgdg2025c] PostgreSQL Global Development Group. *PostgreSQL Documentation: Database Page Layout*. https://www.postgresql.org/docs/current/storage-page-layout.html. Accessed 2025-01-01.
- [@fenwick1994] Fenwick, Peter M. *A New Data Structure for Cumulative Frequency Tables*. Software: Practice and Experience 24(3), 1994.
- [@pgdg2025g] PostgreSQL Global Development Group. *PostgreSQL Documentation: Custom WAL Resource Managers*. https://www.postgresql.org/docs/current/custom-rmgr.html. Accessed 2025-01-01.
- [@pgdg2025a] PostgreSQL Global Development Group. *PostgreSQL Documentation: Generic WAL Records*. https://www.postgresql.org/docs/current/generic-wal.html. Accessed 2025-01-01.
- [@pgdg2025e] PostgreSQL Global Development Group. *PostgreSQL Documentation: Write Ahead Log Configuration*. https://www.postgresql.org/docs/current/runtime-config-wal.html. Accessed 2025-01-01.
- [@pgdg2025d] PostgreSQL Global Development Group. *PostgreSQL Documentation: Explicit Locking*. https://www.postgresql.org/docs/current/explicit-locking.html. Accessed 2025-01-01.
