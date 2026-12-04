<script lang="ts">
import type { EditionTenantItem } from "@/types/eventPortal";

export let tenants: EditionTenantItem[] = [];

let searchQuery = "";
let selectedCategory = "All";

$: categories = [
	"All",
	...Array.from(
		new Set(tenants.map((t) => t.category || "Creator Booth").filter(Boolean)),
	),
];

$: normalizedQuery = searchQuery.trim().toLowerCase();

$: filteredTenants = tenants.filter((t) => {
	const catMatch =
		selectedCategory === "All" ||
		(t.category || "Creator Booth") === selectedCategory;
	if (!catMatch) return false;
	if (!normalizedQuery) return true;
	const haystack =
		`${t.boothCode} ${t.name} ${t.category} ${t.summary}`.toLowerCase();
	return haystack.includes(normalizedQuery);
});

function resetFilters(): void {
	searchQuery = "";
	selectedCategory = "All";
}
</script>

<div class="flex flex-col gap-4">
	<div class="axia-sekai-card p-4 flex flex-col md:flex-row md:items-end justify-between gap-3">
		<div class="flex-1 min-w-0">
			<label for="ep-tenant-search" class="block text-xs font-bold uppercase tracking-wider text-(--ep-muted) mb-1.5 ep-heading-font">
				Search Booth or Circle
			</label>
			<input
				id="ep-tenant-search"
				type="search"
				bind:value={searchQuery}
				placeholder="Booth code, circle name, or fandom..."
				class="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-(--ep-border) bg-(--ep-surface-alt) text-(--ep-ink) text-sm"
			/>
		</div>

		{#if categories.length > 2}
			<div class="flex flex-wrap gap-2" role="group" aria-label="Filter booths by category">
				{#each categories as cat}
					<button
						type="button"
						aria-pressed={selectedCategory === cat}
						on:click={() => (selectedCategory = cat)}
						class="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors"
						class:ep-tenant-active={selectedCategory === cat}
						class:ep-tenant-idle={selectedCategory !== cat}
					>
						{cat}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	{#if filteredTenants.length > 0}
		<div class="grid gap-3" style="grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));">
			{#each filteredTenants as tenant}
				<article class="axia-sekai-card p-4 flex flex-col gap-2 min-w-0">
					<div class="flex items-center justify-between gap-2">
						<span class="px-2.5 py-0.5 rounded-md text-xs font-extrabold bg-(--axia-slate) text-white ep-heading-font">
							{tenant.boothCode}
						</span>
						{#if tenant.day}
							<span class="text-xs font-medium text-(--ep-muted)">
								{tenant.day}
							</span>
						{/if}
					</div>
					<h3 class="text-base font-bold text-(--ep-ink) m-0">
						{tenant.name}
					</h3>
					{#if tenant.category}
						<p class="text-xs font-semibold text-(--ep-accent-text) m-0">
							{tenant.category}
						</p>
					{/if}
					{#if tenant.summary}
						<p class="text-xs text-(--ep-muted) m-0">
							{tenant.summary}
						</p>
					{/if}
					{#if tenant.link}
						<div class="mt-auto pt-2">
							<a
								href={tenant.link}
								target="_blank"
								rel="noopener noreferrer"
								class="inline-flex items-center min-h-[44px] sm:min-h-[32px] text-xs font-bold text-(--ep-accent-text) hover:underline no-underline"
							>
								View Catalog
							</a>
						</div>
					{/if}
				</article>
			{/each}
		</div>
	{:else}
		<div class="axia-sekai-card p-6 text-center">
			<p class="text-sm text-(--ep-muted) m-0">
				Tidak ada booth atau kreator yang cocok dengan pencarian tersebut.
			</p>
			<button
				type="button"
				on:click={resetFilters}
				class="ep-btn-outline text-xs mt-3 py-2 px-4"
			>
				Reset Filters
			</button>
		</div>
	{/if}
</div>

<style>
	.ep-tenant-active {
		background-color: var(--axia-slate, #2f3550);
		color: #ffffff;
		border-color: var(--axia-slate, #2f3550);
	}
	:global(:root.dark) .ep-tenant-active {
		background-color: var(--ep-accent);
		color: var(--ep-on-accent);
		border-color: var(--ep-accent);
	}
	.ep-tenant-idle {
		background-color: var(--ep-surface);
		color: var(--ep-ink);
		border-color: var(--ep-border);
	}
	.ep-tenant-idle:hover {
		border-color: var(--ep-accent-text);
		color: var(--ep-accent-text);
	}
</style>
