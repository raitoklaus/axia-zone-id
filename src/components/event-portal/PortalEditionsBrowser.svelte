<script lang="ts">
import type { PortalEditionCardItem } from "@/types/eventPortal";
import { resolveUploadThumbUrl } from "@/utils/url-utils";

export let editions: PortalEditionCardItem[] = [];

type FilterMode = "all" | "upcoming" | "past";
type SortMode = "newest" | "oldest" | "az";

let filterMode: FilterMode = "all";
let sortMode: SortMode = "newest";

$: upcomingCount = editions.filter((e) => e.isUpcoming).length;
$: pastCount = editions.filter((e) => !e.isUpcoming).length;

$: filtered = editions.filter((e) => {
	if (filterMode === "upcoming") return e.isUpcoming;
	if (filterMode === "past") return !e.isUpcoming;
	return true;
});

$: sorted = [...filtered].sort((a, b) => {
	if (sortMode === "az") {
		return a.title.localeCompare(b.title);
	}
	if (sortMode === "oldest") {
		return a.startYmd.localeCompare(b.startYmd);
	}
	return b.startYmd.localeCompare(a.startYmd);
});

function resetFilters(): void {
	filterMode = "all";
	sortMode = "newest";
}
</script>

<div class="flex flex-col gap-6">
	<!-- Chibicon /events-inspired Filter & Sort Pill Bar dressed in Axia Style -->
	<div class="axia-sekai-card p-3.5 md:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
		<div class="flex flex-wrap items-center gap-2" role="group" aria-label="Filter editions">
			<button
				type="button"
				aria-pressed={filterMode === "all"}
				on:click={() => (filterMode = "all")}
				class="min-h-[44px] sm:min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors ep-heading-font"
				class:ep-pill-active={filterMode === "all"}
				class:ep-pill-idle={filterMode !== "all"}
			>
				All Editions ({editions.length})
			</button>
			<button
				type="button"
				aria-pressed={filterMode === "upcoming"}
				on:click={() => (filterMode = "upcoming")}
				class="min-h-[44px] sm:min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors ep-heading-font"
				class:ep-pill-active={filterMode === "upcoming"}
				class:ep-pill-idle={filterMode !== "upcoming"}
			>
				Upcoming ({upcomingCount})
			</button>
			<button
				type="button"
				aria-pressed={filterMode === "past"}
				on:click={() => (filterMode = "past")}
				class="min-h-[44px] sm:min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors ep-heading-font"
				class:ep-pill-active={filterMode === "past"}
				class:ep-pill-idle={filterMode !== "past"}
			>
				Past Editions ({pastCount})
			</button>
		</div>

		<div class="flex items-center gap-2 shrink-0">
			<label for="ep-portal-sort" class="text-xs font-bold uppercase tracking-wider text-(--ep-muted) ep-heading-font">
				Sort by:
			</label>
			<select
				id="ep-portal-sort"
				bind:value={sortMode}
				class="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold border border-(--ep-border) bg-(--ep-surface-alt) text-(--ep-ink)"
			>
				<option value="newest">Newest</option>
				<option value="oldest">Oldest</option>
				<option value="az">A - Z</option>
			</select>
		</div>
	</div>

	{#if sorted.length > 0}
		<div class="grid gap-5 md:grid-cols-2">
			{#each sorted as ed}
				<article class="axia-sekai-card flex flex-col min-w-0">
					<div class="axia-split-bar">
						<span class="axia-split-date">{ed.editionCode || "Edition"}</span>
						<span class="axia-split-type" data-cat-tone={ed.isUpcoming ? "expo" : "past"}>
							<span class="truncate">{ed.dateRange}</span>
							<span class="shrink-0 opacity-95">{ed.statusLabel}</span>
						</span>
					</div>

					<a href={ed.href} class="block relative aspect-16/9 bg-(--ep-surface-alt) overflow-hidden group">
						<img
							src={resolveUploadThumbUrl(ed.poster)}
							alt={ed.title}
							width="960"
							height="540"
							loading="lazy"
							decoding="async"
							class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 block"
						/>
					</a>

					<div class="p-5 flex-1 flex flex-col gap-3">
						<div class="flex flex-wrap items-center gap-2">
							<span class={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${ed.statusClass}`}>
								{ed.statusLabel}
							</span>
							<span class={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${ed.admissionClass}`}>
								{ed.admissionLabel}
							</span>
						</div>

						<h3 class="text-xl font-extrabold m-0 ep-heading-font">
							<a href={ed.href} class="text-(--ep-ink) hover:text-(--ep-accent-text) no-underline transition-colors">
								{ed.title}
							</a>
						</h3>

						<p class="text-sm text-(--ep-muted) m-0">
							{ed.subtitle || ed.description}
						</p>

						<div class="text-xs sm:text-sm text-(--ep-muted) flex flex-col gap-1">
							<span>{ed.dateRange}{ed.timeLabel ? ` (${ed.timeLabel})` : ""}</span>
							<span>{ed.venue}, {ed.city}</span>
						</div>

						<div class="mt-auto pt-3 border-t border-(--ep-border) flex flex-wrap items-center justify-between gap-3">
							<a href={ed.href} class="axia-stage-btn axia-stage-btn-cyan text-xs">
								<span>Open Edition Site</span>
							</a>
							{#if ed.ticketUrl}
								<a
									href={ed.ticketUrl}
									target="_blank"
									rel="noopener noreferrer"
									class="ep-btn-outline text-xs py-2 px-4"
								>
									<span>Tickets</span>
								</a>
							{/if}
						</div>
					</div>
				</article>
			{/each}
		</div>
	{:else}
		<div class="axia-sekai-card p-8 text-center">
			<p class="text-sm text-(--ep-muted) m-0">
				Tidak ada edisi yang cocok dengan filter ini.
			</p>
			<button
				type="button"
				on:click={resetFilters}
				class="ep-btn-outline text-xs mt-3 py-2 px-4"
			>
				Show All Editions
			</button>
		</div>
	{/if}
</div>

<style>
	.ep-pill-active {
		background-color: var(--axia-slate, #2f3550);
		color: #ffffff;
		border-color: var(--axia-slate, #2f3550);
	}
	:global(:root.dark) .ep-pill-active {
		background-color: var(--ep-accent);
		color: var(--ep-on-accent);
		border-color: var(--ep-accent);
	}
	.ep-pill-idle {
		background-color: var(--ep-surface);
		color: var(--ep-ink);
		border-color: var(--ep-border);
	}
	.ep-pill-idle:hover {
		border-color: var(--ep-accent-text);
		color: var(--ep-accent-text);
	}
</style>
