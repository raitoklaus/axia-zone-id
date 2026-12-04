<script lang="ts">
import type { EditionRundownItem } from "@/types/eventPortal";

export let items: EditionRundownItem[] = [];

$: days = Array.from(new Set(items.map((item) => item.day || "Day 1")));

let selectedDay = "";
$: if (!selectedDay || !days.includes(selectedDay)) {
	selectedDay = days[0] ?? "";
}

let selectedStage = "All";
$: dayItems = items.filter((item) => (item.day || "Day 1") === selectedDay);
$: stages = [
	"All",
	...Array.from(
		new Set(dayItems.map((item) => item.stage || "Main Stage").filter(Boolean)),
	),
];
$: if (!stages.includes(selectedStage)) {
	selectedStage = "All";
}

$: visibleItems =
	selectedStage === "All"
		? dayItems
		: dayItems.filter((item) => (item.stage || "Main Stage") === selectedStage);
</script>

<div class="flex flex-col gap-4">
	<div class="flex flex-wrap items-center justify-between gap-3">
		{#if days.length > 1}
			<div class="flex flex-wrap gap-2" role="tablist" aria-label="Event rundown days">
				{#each days as day}
					<button
						type="button"
						role="tab"
						aria-selected={selectedDay === day}
						on:click={() => {
							selectedDay = day;
							selectedStage = "All";
						}}
						class="min-h-[44px] px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors ep-heading-font"
						class:ep-tab-active={selectedDay === day}
						class:ep-tab-idle={selectedDay !== day}
					>
						{day}
					</button>
				{/each}
			</div>
		{/if}

		{#if stages.length > 2}
			<div class="flex flex-wrap gap-2" role="group" aria-label="Filter rundown by stage">
				{#each stages as stage}
					<button
						type="button"
						aria-pressed={selectedStage === stage}
						on:click={() => (selectedStage = stage)}
						class="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors"
						class:ep-tab-active={selectedStage === stage}
						class:ep-tab-idle={selectedStage !== stage}
					>
						{stage}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<div class="axia-sekai-card overflow-hidden">
		<div class="axia-split-bar">
			<span class="axia-split-date">{selectedDay}</span>
			<span class="axia-split-type" data-cat-tone="live">
				<span>Stage Timetable</span>
				<span>{visibleItems.length} Segments</span>
			</span>
		</div>
		{#if visibleItems.length > 0}
			<ul role="list" class="divide-y divide-(--ep-border) list-none p-0 m-0">
				{#each visibleItems as item}
					<li class="p-4 md:px-6 md:py-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5">
						<div class="sm:w-36 shrink-0 flex items-center gap-2">
							<span class="ep-heading-font font-extrabold text-sm md:text-base text-(--ep-accent-text)">
								{item.time}
							</span>
						</div>
						<div class="flex-1 min-w-0">
							<div class="flex flex-wrap items-center gap-2">
								<h3 class="text-sm md:text-base font-bold text-(--ep-ink) m-0">
									{item.title}
								</h3>
								{#if item.stage}
									<span class="px-2 py-0.5 rounded text-[0.6875rem] font-semibold bg-(--ep-surface-alt) border border-(--ep-border) text-(--ep-muted)">
										{item.stage}
									</span>
								{/if}
							</div>
							{#if item.performer || item.note}
								<p class="text-xs md:text-sm text-(--ep-muted) mt-1 mb-0">
									{item.performer}{item.performer && item.note ? " · " : ""}{item.note}
								</p>
							{/if}
						</div>
					</li>
				{/each}
			</ul>
		{:else}
			<div class="p-6 text-center text-sm text-(--ep-muted)">
				Tidak ada jadwal untuk filter stage ini.
			</div>
		{/if}
	</div>
</div>

<style>
	.ep-tab-active {
		background-color: var(--axia-slate, #2f3550);
		color: #ffffff;
		border-color: var(--axia-slate, #2f3550);
	}
	:global(:root.dark) .ep-tab-active {
		background-color: var(--ep-accent);
		color: var(--ep-on-accent);
		border-color: var(--ep-accent);
	}
	.ep-tab-idle {
		background-color: var(--ep-surface);
		color: var(--ep-ink);
		border-color: var(--ep-border);
	}
	.ep-tab-idle:hover {
		border-color: var(--ep-accent-text);
		color: var(--ep-accent-text);
	}
</style>
