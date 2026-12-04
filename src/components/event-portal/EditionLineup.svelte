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

	<!-- 4-Column Vertical Poster Grid (Chibicon Hover Animation x Axia SEKAI Card) -->
	<div class="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
		{#each filteredMembers as member}
			<article class="axia-sekai-card ep-guest-card flex flex-col min-w-0">
				<div class="axia-split-bar">
					<span class="axia-split-date truncate">{member.tier}</span>
					<span class="axia-split-type" data-cat-tone={member.isHeadliner ? "expo" : "blog"}>
						<span class="truncate">{member.day || "Lineup"}</span>
					</span>
				</div>

				<div class="ep-guest-media relative aspect-4/5 bg-(--ep-surface-alt) overflow-hidden">
					{#if member.photo}
						<img
							src={member.photo}
							alt={member.name}
							width="480"
							height="600"
							loading="lazy"
							decoding="async"
							class="ep-guest-photo w-full h-full object-cover block"
						/>
					{:else if member.logo}
						<div class="axia-event-stage is-editorial h-full w-full flex items-center justify-center p-8">
							<img
								src={member.logo}
								alt={member.name}
								loading="lazy"
								decoding="async"
								class="ep-guest-photo max-h-full max-w-full w-auto h-auto object-contain block drop-shadow-md"
							/>
						</div>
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

					<!-- Slide-up Hover Name Ribbon (Chibicon-style in Axia Cyan/Mint) -->
					<div
						class="ep-guest-hover-banner"
						class:has-seam-logo={Boolean(member.photo && member.logo && member.nameDisplay !== "logo")}
						aria-hidden="true"
					>
						<span class="truncate">{member.name}</span>
					</div>
				</div>

				<!-- Floating Seam Emblem: Performer Logo (when photo + logo + not logo-only) or Star Badge -->
				{#if member.photo && member.logo && member.nameDisplay !== "logo"}
					<div class="ep-guest-badge-row" aria-hidden="true">
						<span class="ep-guest-logo-badge">
							<img
								src={member.logo}
								alt=""
								loading="lazy"
								decoding="async"
								class="w-full h-full object-contain block"
							/>
						</span>
					</div>
				{:else if member.photo && !member.logo}
					<div class="ep-guest-badge-row" aria-hidden="true">
						<span class="ep-guest-star-badge">★</span>
					</div>
				{/if}

				<div class="p-4 pt-3 flex-1 flex flex-col gap-2 min-w-0" class:pt-8={Boolean(member.photo && member.logo && member.nameDisplay !== "logo")}>
					{#if member.photo && member.logo && member.nameDisplay === "logo"}
						<div class="ep-guest-logo-wrap">
							<img
								src={member.logo}
								alt={member.name}
								loading="lazy"
								decoding="async"
								class="ep-guest-logo-img"
							/>
						</div>
						<h3 class="sr-only">{member.name}</h3>
					{:else}
						<h3 class="ep-guest-title text-base md:text-lg font-extrabold text-(--ep-ink) m-0 leading-snug ep-heading-font">
							{member.name}
						</h3>
					{/if}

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
							class="axia-stage-btn axia-stage-btn-cyan ep-guest-cta w-full justify-center text-xs"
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
						width="480"
						height="600"
						class="w-full max-w-[280px] aspect-4/5 object-cover rounded-xl shadow-lg block"
					/>
				{:else if selectedMember.logo}
					<div class="w-full max-w-[280px] aspect-4/5 rounded-xl bg-(--ep-surface) border border-(--ep-border) flex items-center justify-center p-8 shadow-lg">
						<img
							src={selectedMember.logo}
							alt={selectedMember.name}
							class="max-h-full max-w-full w-auto h-auto object-contain block"
						/>
					</div>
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
					{#if selectedMember.logo && (selectedMember.nameDisplay === "logo" || selectedMember.nameDisplay === "both")}
						<div class="mb-2">
							<img
								src={selectedMember.logo}
								alt={selectedMember.name}
								class="max-h-16 w-auto max-w-full object-contain block"
							/>
						</div>
					{/if}
					{#if !selectedMember.logo || selectedMember.nameDisplay !== "logo"}
						<h1 id="ep-guest-modal-title" class="ep-heading-font text-2xl font-extrabold text-(--ep-ink) m-0">
							{selectedMember.name}
						</h1>
					{:else}
						<h1 id="ep-guest-modal-title" class="sr-only">
							{selectedMember.name}
						</h1>
					{/if}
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

	/* Chibicon-inspired Hover Animation in Axia Project SEKAI Style */
	.ep-guest-card {
		position: relative;
		transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
			box-shadow 0.28s ease,
			border-color 0.28s ease;
	}

	.ep-guest-card:hover {
		transform: translateY(-6px);
		border-color: var(--ep-accent);
		box-shadow:
			0 18px 34px -10px rgba(12, 111, 196, 0.26),
			0 0 0 1px rgba(62, 230, 208, 0.35);
	}

	.ep-guest-photo {
		transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.ep-guest-card:hover .ep-guest-photo {
		transform: scale(1.06);
	}

	.ep-guest-hover-banner {
		position: absolute;
		left: 0.75rem;
		right: 0.75rem;
		bottom: 0.85rem;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0.45rem 0.9rem;
		border-radius: 0.65rem;
		font-family: var(--font-montserrat, "Montserrat", sans-serif);
		font-size: 0.8rem;
		font-weight: 800;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #082f49;
		background: linear-gradient(135deg, #38bdf8 0%, #3ee6d0 100%);
		border: 2px solid #ffffff;
		box-shadow: 0 8px 18px rgba(8, 47, 73, 0.32);
		opacity: 0;
		transform: translateY(14px);
		transition: opacity 0.26s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
		pointer-events: none;
	}

	.ep-guest-hover-banner.has-seam-logo {
		right: 7.25rem;
	}

	.ep-guest-card:hover .ep-guest-hover-banner {
		opacity: 1;
		transform: translateY(0);
	}

	.ep-guest-badge-row {
		position: relative;
		height: 0;
		z-index: 3;
		display: flex;
		justify-content: flex-end;
		padding-right: 0.85rem;
		pointer-events: none;
	}

	.ep-guest-logo-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 5.75rem;
		height: 4.5rem;
		margin-top: -2.75rem;
		padding: 0.4rem;
		border-radius: 1rem;
		background: var(--ep-surface, #ffffff);
		border: 2px solid var(--ep-accent, #0c6fc4);
		box-shadow: 0 8px 18px rgba(15, 23, 42, 0.2);
		transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
			box-shadow 0.3s ease;
	}

	.ep-guest-card:hover .ep-guest-logo-badge {
		transform: translateY(-4px) scale(1.08) rotate(-3deg);
		box-shadow: 0 12px 24px rgba(12, 111, 196, 0.32);
	}

	.ep-guest-star-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.15rem;
		height: 2.15rem;
		margin-top: -1.075rem;
		border-radius: 9999px;
		font-size: 0.95rem;
		line-height: 1;
		color: #ffffff;
		background: linear-gradient(135deg, var(--ep-secondary, #c22774), #ff4499);
		border: 2.5px solid var(--ep-surface, #ffffff);
		box-shadow: 0 4px 12px rgba(194, 39, 116, 0.32);
		transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.ep-guest-card:hover .ep-guest-star-badge {
		transform: rotate(18deg) scale(1.12);
	}

	.ep-guest-logo-wrap {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		padding-block: 0.15rem;
	}

	.ep-guest-logo-img {
		max-height: 3.1rem;
		width: auto;
		max-width: 100%;
		object-fit: contain;
		display: block;
	}

	.ep-guest-title {
		transition: color 0.2s ease;
	}

	.ep-guest-card:hover .ep-guest-title {
		color: var(--ep-accent);
	}

	@media (prefers-reduced-motion: reduce) {
		.ep-guest-card,
		.ep-guest-photo,
		.ep-guest-hover-banner,
		.ep-guest-logo-badge,
		.ep-guest-star-badge {
			transition: none;
		}
		.ep-guest-card:hover,
		.ep-guest-card:hover .ep-guest-photo,
		.ep-guest-card:hover .ep-guest-logo-badge,
		.ep-guest-card:hover .ep-guest-star-badge {
			transform: none;
		}
	}
</style>
