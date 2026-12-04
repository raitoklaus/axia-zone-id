<script lang="ts">
import type { ResolvedEditionLineupMember } from "@/utils/event-portal-utils";

export let members: ResolvedEditionLineupMember[] = [];

let selectedTier = "All";

$: tiers = [
	"All",
	...Array.from(new Set(members.map((m) => m.tier).filter(Boolean))),
];

$: filteredMembers =
	selectedTier === "All"
		? members
		: members.filter((m) => m.tier === selectedTier);

$: headliners = filteredMembers.filter((m) => m.isHeadliner);
$: supporting = filteredMembers.filter((m) => !m.isHeadliner);

function getInitials(name: string): string {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "?";
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}
</script>

<div class="flex flex-col gap-6">
	{#if tiers.length > 2}
		<div class="flex flex-wrap gap-2" role="group" aria-label="Filter lineup by tier">
			{#each tiers as tier}
				<button
					type="button"
					on:click={() => (selectedTier = tier)}
					aria-pressed={selectedTier === tier}
					class="min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider border transition-colors"
					class:ep-filter-active={selectedTier === tier}
					class:ep-filter-idle={selectedTier !== tier}
				>
					{tier}
				</button>
			{/each}
		</div>
	{/if}

	{#if headliners.length > 0}
		<div class="grid gap-4 md:grid-cols-2">
			{#each headliners as member}
				<article class="ep-surface-card overflow-hidden flex flex-col sm:flex-row">
					<div class="sm:w-44 shrink-0 bg-(--ep-surface-alt) relative aspect-4/3 sm:aspect-auto">
						{#if member.photo}
							<img
								src={member.photo}
								alt={member.name}
								width="320"
								height="320"
								loading="lazy"
								decoding="async"
								class="w-full h-full object-cover block"
							/>
						{:else}
							<div class="w-full h-full min-h-[160px] flex items-center justify-center text-2xl font-extrabold text-(--ep-accent) ep-heading-font">
								{getInitials(member.name)}
							</div>
						{/if}
					</div>
					<div class="p-4 md:p-5 flex-1 flex flex-col justify-between gap-3 min-w-0">
						<div>
							<div class="flex flex-wrap items-center gap-2">
								<span class="px-2 py-0.5 rounded text-[0.7rem] font-extrabold uppercase tracking-wider bg-(--ep-accent) text-(--ep-on-accent)">
									{member.tier}
								</span>
								{#if member.day}
									<span class="px-2 py-0.5 rounded text-[0.7rem] font-semibold border border-(--ep-border) text-(--ep-muted)">
										{member.day}
									</span>
								{/if}
							</div>
							<h3 class="text-lg font-bold text-(--ep-text) mt-2 mb-0.5">
								{member.name}
							</h3>
							<p class="text-xs font-semibold text-(--ep-accent) m-0">
								{member.role}
							</p>
							{#if member.bio}
								<p class="text-sm text-(--ep-muted) mt-2 mb-0 line-clamp-3">
									{member.bio}
								</p>
							{/if}
						</div>

						<div class="flex flex-wrap items-center gap-2 pt-2 border-t border-(--ep-border)">
							{#if member.wikiUrl}
								<a
									href={member.wikiUrl}
									class="inline-flex items-center min-h-[44px] sm:min-h-[34px] px-3 rounded-lg text-xs font-bold bg-(--ep-surface-alt) text-(--ep-text) border border-(--ep-border) hover:border-(--ep-accent) no-underline"
								>
									Wiki Profile
								</a>
							{/if}
							{#if member.socialUrl}
								<a
									href={member.socialUrl}
									target="_blank"
									rel="noopener noreferrer"
									class="inline-flex items-center min-h-[44px] sm:min-h-[34px] px-3 rounded-lg text-xs font-semibold text-(--ep-muted) hover:text-(--ep-text) no-underline"
								>
									{member.socialLabel || "Official Link"}
								</a>
							{/if}
						</div>
					</div>
				</article>
			{/each}
		</div>
	{/if}

	{#if supporting.length > 0}
		<div class="grid gap-3.5" style="grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));">
			{#each supporting as member}
				<article class="ep-surface-card p-4 flex flex-col gap-3 min-w-0">
					<div class="flex items-center gap-3 min-w-0">
						{#if member.photo}
							<img
								src={member.photo}
								alt={member.name}
								width="56"
								height="56"
								loading="lazy"
								decoding="async"
								class="w-14 h-14 rounded-xl object-cover shrink-0 bg-(--ep-surface-alt)"
							/>
						{:else}
							<div class="w-14 h-14 rounded-xl bg-(--ep-surface-alt) border border-(--ep-border) text-(--ep-accent) flex items-center justify-center font-extrabold text-base shrink-0 ep-heading-font">
								{getInitials(member.name)}
							</div>
						{/if}
						<div class="min-w-0">
							<div class="text-[0.6875rem] font-bold uppercase tracking-wider text-(--ep-accent)">
								{member.tier}{member.day ? ` · ${member.day}` : ""}
							</div>
							<h3 class="text-base font-bold text-(--ep-text) m-0 truncate">
								{member.name}
							</h3>
							<p class="text-xs text-(--ep-muted) m-0 truncate">
								{member.role}
							</p>
						</div>
					</div>

					{#if member.bio}
						<p class="text-xs text-(--ep-muted) m-0 line-clamp-2">
							{member.bio}
						</p>
					{/if}

					{#if member.wikiUrl || member.socialUrl}
						<div class="mt-auto pt-2.5 border-t border-(--ep-border) flex flex-wrap items-center gap-2">
							{#if member.wikiUrl}
								<a
									href={member.wikiUrl}
									class="inline-flex items-center min-h-[44px] sm:min-h-[32px] px-2.5 rounded-lg text-xs font-bold bg-(--ep-surface-alt) text-(--ep-text) border border-(--ep-border) hover:border-(--ep-accent) no-underline"
								>
									Wiki Profile
								</a>
							{/if}
							{#if member.socialUrl}
								<a
									href={member.socialUrl}
									target="_blank"
									rel="noopener noreferrer"
									class="inline-flex items-center min-h-[44px] sm:min-h-[32px] px-2 text-xs font-semibold text-(--ep-muted) hover:text-(--ep-text) no-underline"
								>
									{member.socialLabel || "Link"}
								</a>
							{/if}
						</div>
					{/if}
				</article>
			{/each}
		</div>
	{/if}
</div>

<style>
	.ep-filter-active {
		background-color: var(--ep-accent);
		color: var(--ep-on-accent);
		border-color: var(--ep-accent);
	}
	.ep-filter-idle {
		background-color: var(--ep-surface);
		color: var(--ep-text);
		border-color: var(--ep-border);
	}
	.ep-filter-idle:hover {
		border-color: var(--ep-accent);
	}
</style>
