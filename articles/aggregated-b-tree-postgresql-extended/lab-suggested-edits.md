# Suggested Edits from Interactive Lab Formalization

> **Source Essay:** [essay.md](./essay.md)  
> **Companion Lab:** [lab.html](./lab.html)  
> **Note:** These proposals are non-destructive suggestions surfaced by formalizing the `abtree` mechanism and auditing it with a siloed Pedagogical Critic. `essay.md` was not modified.

---

## 1. Clarify Interval-Containment Check in §6.1 (`abtree_eval_range_aggregate`)

- **Location:** §2.4 (`ABTreeInternalTupleData`) and §6.1 (`abtree_eval_range_aggregate`, lines 495–508)
- **Gap Exposed:** Each internal downlink tuple stores only a single routing high key (`itup->keys`). Comparing only `itup->keys` against `key_low` and `key_high` (`cmp_low >= 0 && cmp_high <= 0`) proves only that the child's *upper* bound falls inside `[key_low, key_high]`—not its *lower* bound (the first child with `high_key >= key_low` can straddle `key_low`).
- **Suggested Edit:** Note explicitly in §6.1 that strict subtree containment requires tracking the previous sibling's routing high key as the child's lower bound (`prev_high_key >= key_low && cur_high_key <= key_high`), or storing explicit `[low, high]` separator bounds during traversal.

## 2. Align §7.2 Cost Model with `DIRTY` Fallbacks and Fan-Out Overhead

- **Location:** §7.2 (*Cost Model: Aggregated Scan vs. Table Scan*, lines 619–625)
- **Gap Exposed:** `Cost_abtree` models only the 100% `CLEAN` fast-path and reuses a single $B$ and $h$, omitting:
  1. The `DIRTY` fallback term described qualitatively in §9.2.
  2. The reduced fan-out $B_{\text{ab}} < B_{\text{std}}$ (and potentially higher $h_{\text{ab}}$) caused by embedding `subtree_count`, `subtree_agg`, and `downlink_flags` in internal tuples (§2.4, §9.1).
  3. The `cpu_operator_cost` term on `K_boundary` (present in `Cost_standard` but omitted from `Cost_abtree`).
- **Suggested Edit:** Add a brief qualifier after the §7.2 equation noting that it represents the fully `CLEAN` lower bound, and that `DIRTY` subtrees add a fallback scan term proportional to the dirty interior fraction plus the fan-out ratio $B_{\text{std}} / B_{\text{ab}}$.

## 3. Specify Aborted-Transaction Delta Cleanup During `VACUUM FREEZE`

- **Location:** §3.2 (*Transition to CLEAN via freezing*) and §4.2 (*Local accumulation and batched bubbling*)
- **Gap Exposed:** §4.2 allows deltas to bubble to parent pages on buffer unpin or page split before transaction commit. If a transaction subsequently **aborts**, its delta remains folded into ancestor `subtree_agg`—and for non-invertible monoids (`MIN`, `MAX`), an aborted write cannot be undone by subtraction.
- **Suggested Edit:** Clarify in §3.2 that before transitioning a `DIRTY` downlink to `CLEAN`, `VACUUM FREEZE` recomputes `subtree_agg` bottom-up from live frozen leaf tuples rather than trusting accumulated pre-freeze deltas.

## 4. Highlight Subtree-Granularity Benefit of Rightmost-Spine `DIRTY` Flagging

- **Location:** §3.3 (*Target Operational Profile*) and §5.2 (*Mitigating Full Page Writes Amplification*)
- **Observation:** Formalizing the height-3 tree shows a useful property worth stating explicitly: even in an active append-only partition where the rightmost spine (`R0 → I_right → L_right`) is `DIRTY`, all historical left sibling leaves under `I_right` remain `CLEAN` and fast-path eligible. The active-partition read penalty is therefore bounded to a single internal page and the rightmost leaf rather than the entire right subtree.
