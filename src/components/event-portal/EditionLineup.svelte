<script lang="ts">
import type { ResolvedEditionLineupMember } from "@/utils/event-portal-utils";

export let members: ResolvedEditionLineupMember[] = [];

let selectedTier = "All";
let selectedMember: ResolvedEditionLineupMember | null = null;
let dialogEl: HTMLDialogElement | undefined;
let pressedOutside = false;

$: tiers = [
	"All",
	...Array.from(new Set(members.map((m) => m.tier).filter(Boolean))),
];

$: filteredMembers =
	selectedTier === "All"
		? members
		: members.filter((m) => m.tier === selectedTier);

function getInitials(name: string): string {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "?";
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function openGuestModal(member: ResolvedEditionLineupMember): void {
	selectedMember = member;
	if (dialogEl && !dialogEl.open) {
		dialogEl.showModal();
	}
}

function closeGuestModal(): void {
	if (dialogEl?.open) {
		dialogEl.close();
	}
}

function handlePointerDown(e: PointerEvent): void {
	if (!dialogEl) return;
	const r = dialogEl.getBoundingClientRect();
	pressedOutside =
		e.clientX < r.left ||
		e.clientX > r.right ||
		e.clientY < r.top ||
		e.clientY > r.bottom;
}

function handlePointerUp(e: PointerEvent): void {
	if (!dialogEl || !pressedOutside) return;
	const r = dialogEl.getBoundingClientRect();
	const isOutside =
		e.clientX < r.left ||
		e.clientX > r.right ||
		e.clientY < r.top ||
		e.clientY > r.bottom;
	pressedOutside = false;
	if (isOutside) {
		closeGuestModal();
	}
}
</script>

<div class="flex flex-col gap-5">
	{#if tiers.length > 2}
		<div class="flex flex-wrap gap-2" role="group" aria-label="Filter lineup by tier">
			{#each tiers as tier}
				<button
					type="button"
					on:click={() => (selectedTier = tier)}
					aria-pressed={selectedTier === tier}
					class="min-h-[44px] sm:min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors ep-heading-font"
					class:ep-filter-active={selectedTier === tier}
					class:ep-filter-idle={selectedTier !== tier}
				>
					{tier}
				</button>
			{/each}
		</div>
	{/if}

	<!-- 4-Column Vertical Poster Grid (Chibicon UX x Axia SEKAI Card) -->
	<div class="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
		{#each filteredMembers as member}
			<article class="axia-sekai-card flex flex-col min-w-0">
				<div class="axia-split-bar">
					<span class="axia-split-date truncate">{member.tier}</span>
					<span class="axia-split-type" data-cat-tone={member.isHeadliner ? "expo" : "blog"}>
						<span class="truncate">{member.day || "Lineup"}</span>
					</span>
				</div>

				<div class="relative aspect-3/4 bg-(--ep-surface-alt) overflow-hidden">
					{#if member.photo}
						<img
							src={member.photo}
							alt={member.name}
							width="450"
							height="600"
							loading="lazy"
							decoding="async"
							class="w-full h-full object-cover block"
						/>
					{:else}
						<div class="axia-event-stage is-editorial h-full w-full flex flex-col items-center justify-center p-6 text-center">
							<span class="w-20 h-20 rounded-2xl bg-(--axia-slate) text-white flex items-center justify-center text-2xl font-extrabold ep-heading-font shadow-md">
								{getInitials(member.name)}
							</span>
							<span class="mt-3 text-xs font-bold uppercase tracking-widest text-(--ep-muted) ep-heading-font">
								{member.tier}
							</span>
						</div>
					{/if}
				</div>

				<div class="p-4 flex-1 flex flex-col gap-2 min-w-0">
					<h3 class="text-base md:text-lg font-extrabold text-(--ep-ink) m-0 leading-snug ep-heading-font">
						{member.name}
					</h3>
					<p class="text-xs font-bold text-(--ep-accent) m-0">
						{member.role}
					</p>
					{#if member.bio}
						<p class="text-xs sm:text-sm text-(--ep-muted) m-0 line-clamp-2">
							{member.bio}
						</p>
					{/if}

					<div class="mt-auto pt-3 border-t border-(--ep-border)">
						<button
							type="button"
							on:click={() => openGuestModal(member)}
							class="axia-stage-btn axia-stage-btn-cyan w-full justify-center text-xs"
						>
							<span>Read More</span>
						</button>
					</div>
				</div>
			</article>
		{/each}
	</div>
</div>

<!-- Split-Pane Guest Detail Modal (<dialog closedby="any">) -->
<dialog
	bind:this={dialogEl}
	closedby="any"
	aria-labelledby="ep-guest-modal-title"
	on:pointerdown={handlePointerDown}
	on:pointerup={handlePointerUp}
	on:close={() => (selectedMember = null)}
	class="ep-dialog ep-guest-dialog"
>
	{#if selectedMember}
		<div class="grid md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)] max-h-[88dvh]">
			<div class="axia-event-stage is-editorial relative flex items-center justify-center p-4 md:p-6 bg-(--ep-surface-alt)">
				{#if selectedMember.photo}
					<img
						src={selectedMember.photo}
						alt={selectedMember.name}
						width="450"
						height="600"
						class="w-full max-w-[280px] aspect-3/4 object-cover rounded-xl shadow-lg block"
					/>
				{:else}
					<div class="w-44 h-56 rounded-2xl bg-(--axia-slate) text-white flex flex-col items-center justify-center gap-2 shadow-lg">
						<span class="text-4xl font-extrabold ep-heading-font">{getInitials(selectedMember.name)}</span>
						<span class="text-xs font-bold uppercase tracking-wider text-(--axia-mint)">{selectedMember.tier}</span>
					</div>
				{/if}
			</div>

			<div class="p-5 md:p-7 flex flex-col gap-4 overflow-y-auto bg-(--ep-surface)">
				<div class="flex items-start justify-between gap-3">
					<div class="flex flex-wrap items-center gap-2">
						<span class="px-2.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-(--ep-accent) text-(--ep-on-accent) ep-heading-font">
							{selectedMember.tier}
						</span>
						{#if selectedMember.day}
							<span class="px-2.5 py-1 rounded-full text-xs font-bold border border-(--ep-border) text-(--ep-muted)">
								{selectedMember.day}
							</span>
						{/if}
					</div>
					<button
						type="button"
						on:click={closeGuestModal}
						aria-label="Close guest details"
						class="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border border-(--ep-border) bg-(--ep-surface-alt) text-(--ep-ink) hover:border-(--ep-accent) shrink-0 font-bold text-base"
					>
						X
					</button>
				</div>

				<div>
					<h1 id="ep-guest-modal-title" class="ep-heading-font text-2xl font-extrabold text-(--ep-ink) m-0">
						{selectedMember.name}
					</h1>
					<p class="text-sm font-bold text-(--ep-accent) mt-1 mb-0">
						{selectedMember.role}
					</p>
				</div>

				{#if selectedMember.bio}
					<p class="text-sm md:text-base text-(--ep-muted) leading-relaxed m-0">
						{selectedMember.bio}
					</p>
				{:else}
					<p class="text-sm text-(--ep-muted) m-0">
						Profil lengkap dan jadwal tampil akan diumumkan lebih lanjut.
					</p>
				{/if}

				{#if selectedMember.wikiUrl || selectedMember.socialUrl}
					<div class="mt-auto pt-4 border-t border-(--ep-border) flex flex-wrap items-center gap-2.5">
						{#if selectedMember.wikiUrl}
							<a
								href={selectedMember.wikiUrl}
								class="ep-btn-primary text-xs"
							>
								<span>View Wiki Profile</span>
							</a>
						{/if}
						{#if selectedMember.socialUrl}
							<a
								href={selectedMember.socialUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="ep-btn-outline text-xs"
							>
								<span>{selectedMember.socialLabel || "Official Link"}</span>
							</a>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	{/if}
</dialog>

<style>
	.ep-filter-active {
		background-color: var(--axia-slate, #2f3550);
		color: #ffffff;
		border-color: var(--axia-slate, #2f3550);
	}
	:global(:root.dark) .ep-filter-active {
		background-color: var(--ep-accent);
		color: var(--ep-on-accent);
		border-color: var(--ep-accent);
	}
	.ep-filter-idle {
		background-color: var(--ep-surface);
		color: var(--ep-ink);
		border-color: var(--ep-border);
	}
	.ep-filter-idle:hover {
		border-color: var(--ep-accent);
		color: var(--ep-accent);
	}
</style>
