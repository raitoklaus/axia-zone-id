<script lang="ts">
import type { ResolvedEditionLineupMember } from "@/utils/event-portal-utils";
import { resolveUploadThumbUrl } from "@/utils/url-utils";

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

	<!-- 4-Column Vertical Poster Grid (1-Column on Mobile) -->
	<div class="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
		{#each filteredMembers as member}
			<article class="axia-sekai-card ep-guest-card flex flex-col min-w-0">
				<div class="axia-split-bar text-[0.65rem] sm:text-xs">
					<span class="axia-split-date truncate">{member.tier}</span>
					<span class="axia-split-type" data-cat-tone={member.isHeadliner ? "expo" : "blog"}>
						<span class="truncate">{member.day || "Lineup"}</span>
					</span>
				</div>

				<div class="ep-guest-media relative aspect-3/4 bg-(--ep-surface-alt) overflow-hidden">
					{#if member.photo}
						<img
							src={resolveUploadThumbUrl(member.photo)}
							alt={member.name}
							width="450"
							height="600"
							loading="lazy"
							decoding="async"
							class="ep-guest-photo w-full h-full object-cover block"
						/>
					{:else if member.logo}
						<div class="axia-event-stage is-editorial h-full w-full flex items-center justify-center p-5">
							<img
								src={resolveUploadThumbUrl(member.logo)}
								alt={member.name}
								width="160"
								height="80"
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
				</div>

				<!-- Floating Seam Emblem: Performer Logo (only when photo + logo + nameDisplay === "both") -->
				{#if member.photo && member.logo && member.nameDisplay === "both"}
					<div class="ep-guest-badge-row" aria-hidden="true">
						<span class="ep-guest-logo-badge">
							<img
								src={resolveUploadThumbUrl(member.logo)}
								alt=""
								width="240"
								height="120"
								loading="lazy"
								decoding="async"
								class="h-full w-auto max-w-full object-contain block"
							/>
						</span>
					</div>
				{/if}

				<div
					class="ep-guest-body flex-1 flex flex-col gap-1.5 sm:gap-2 min-w-0"
					class:has-logo-badge={Boolean(member.photo && member.logo && member.nameDisplay === "both")}
				>
					{#if member.photo && member.logo && member.nameDisplay === "logo"}
						<div class="ep-guest-logo-wrap">
							<img
								src={resolveUploadThumbUrl(member.logo)}
								alt={member.name}
								width="160"
								height="80"
								loading="lazy"
								decoding="async"
								class="ep-guest-logo-img"
							/>
						</div>
						<h3 class="sr-only">{member.name}</h3>
					{:else}
						<h3 class="ep-guest-title text-sm sm:text-base md:text-lg font-extrabold text-(--ep-ink) m-0 leading-snug ep-heading-font">
							{member.name}
						</h3>
					{/if}

					{#if member.role}
						<p class="text-xs font-bold text-(--ep-accent-text) m-0">
							{member.role}
						</p>
					{/if}
					{#if member.bio}
						<p class="text-xs sm:text-sm text-(--ep-muted) m-0 line-clamp-2">
							{member.bio}
						</p>
					{/if}

					<div class="mt-auto pt-3 border-t border-(--ep-border)">
						<button
							type="button"
							on:click={() => openGuestModal(member)}
							class="ep-btn-primary w-full justify-center text-xs"
						>
							<span>Read More</span>
							<span class="sr-only"> about {member.name}</span>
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
						class="w-full max-w-[320px] max-h-[74dvh] h-auto object-contain rounded-xl shadow-lg block"
					/>
				{:else if selectedMember.logo}
					<div class="w-full max-w-[300px] aspect-3/4 rounded-xl bg-(--ep-surface) border border-(--ep-border) flex items-center justify-center p-8 shadow-lg">
						<img
							src={selectedMember.logo}
							alt={selectedMember.name}
							width="220"
							height="140"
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
						class="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border border-(--ep-border) bg-(--ep-surface-alt) text-(--ep-ink) hover:border-(--ep-accent) shrink-0"
					>
						<svg
							width="20"
							height="20"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2.2"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d="M18 6 6 18" />
							<path d="m6 6 12 12" />
						</svg>
					</button>
				</div>

				<div>
					{#if selectedMember.logo && (selectedMember.nameDisplay === "logo" || selectedMember.nameDisplay === "both")}
						<div class="mb-2">
							<img
								src={selectedMember.logo}
								alt={selectedMember.name}
								width="160"
								height="64"
								loading="lazy"
								decoding="async"
								class="max-h-20 sm:max-h-24 w-auto max-w-full object-contain block"
							/>
						</div>
					{/if}
					{#if !selectedMember.logo || selectedMember.nameDisplay !== "logo"}
						<h2 id="ep-guest-modal-title" class="ep-heading-font text-2xl font-extrabold text-(--ep-ink) m-0">
							{selectedMember.name}
						</h2>
					{:else}
						<h2 id="ep-guest-modal-title" class="sr-only">
							{selectedMember.name}
						</h2>
					{/if}
					{#if selectedMember.role}
						<p class="text-sm font-bold text-(--ep-accent-text) mt-1 mb-0">
							{selectedMember.role}
						</p>
					{/if}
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

				{#if selectedMember.wikiUrl || selectedMember.socials.length > 0 || selectedMember.memberSocials.length > 0}
					<div class="mt-auto pt-4 border-t border-(--ep-border) flex flex-col gap-3">
						{#if selectedMember.wikiUrl || selectedMember.socials.length > 0}
							<div class="flex flex-col gap-2">
								{#if selectedMember.memberSocials.length > 0}
									<p class="text-[0.6875rem] font-extrabold uppercase tracking-wider text-(--ep-muted) m-0 ep-heading-font">
										Official / Group SNS
									</p>
								{/if}
								<div class="flex flex-wrap items-center gap-2">
									{#if selectedMember.wikiUrl}
										<a
											href={selectedMember.wikiUrl}
											class="ep-btn-primary text-xs"
										>
											<span>View Wiki Profile</span>
										</a>
									{/if}
									{#each selectedMember.socials as soc}
										<a
											href={soc.url}
											target="_blank"
											rel="noopener noreferrer"
											class="ep-btn-outline text-xs gap-1.5"
										>
											{#if soc.platform === "instagram"}
												<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
											{:else if soc.platform === "x"}
												<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" class="shrink-0" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
											{:else if soc.platform === "tiktok"}
												<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" class="shrink-0" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.24 8.24 0 0 0 4.76 1.5V6.86a4.84 4.84 0 0 1-1-.17Z" /></svg>
											{:else if soc.platform === "youtube"}
												<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" class="shrink-0" aria-hidden="true"><path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81ZM9.6 15.6V8.4l6.24 3.6-6.24 3.6Z" /></svg>
											{:else if soc.platform === "facebook"}
												<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" class="shrink-0" aria-hidden="true"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.19 2.24.19v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.89h-2.33v6.99C18.34 21.13 22 16.99 22 12Z" /></svg>
											{:else if soc.platform === "spotify"}
												<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" class="shrink-0" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.58 14.42a.62.62 0 0 1-.86.21c-2.35-1.44-5.31-1.76-8.8-.96a.62.62 0 1 1-.28-1.21c3.82-.87 7.1-.5 9.73 1.11.29.18.38.56.21.85Zm1.22-2.72a.78.78 0 0 1-1.07.26c-2.69-1.65-6.79-2.13-9.97-1.16a.78.78 0 0 1-.45-1.49c3.64-1.1 8.16-.57 11.24 1.32.36.22.48.7.25 1.07Zm.1-2.83C14.68 8.96 9.35 8.78 6.26 9.72a.94.94 0 1 1-.54-1.8c3.55-1.07 9.44-.86 13.15 1.34a.94.94 0 0 1-.97 1.65Z" /></svg>
											{:else}
												<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg>
											{/if}
											<span>{soc.label}</span>
										</a>
									{/each}
								</div>
							</div>
						{/if}

						{#if selectedMember.memberSocials.length > 0}
							<div class="pt-3 border-t border-(--ep-border) flex flex-col gap-2">
								<p class="text-[0.6875rem] font-extrabold uppercase tracking-wider text-(--ep-muted) m-0 ep-heading-font">
									Members SNS
								</p>
								<div class="flex flex-wrap items-center gap-2">
									{#each selectedMember.memberSocials as mSoc}
										<a
											href={mSoc.url}
											target="_blank"
											rel="noopener noreferrer"
											class="ep-btn-outline text-xs gap-1.5 min-h-[36px] px-3 py-1.5"
										>
											{#if mSoc.platform === "instagram"}
												<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
											{:else if mSoc.platform === "x"}
												<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" class="shrink-0" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
											{:else if mSoc.platform === "tiktok"}
												<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" class="shrink-0" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.24 8.24 0 0 0 4.76 1.5V6.86a4.84 4.84 0 0 1-1-.17Z" /></svg>
											{:else if mSoc.platform === "youtube"}
												<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" class="shrink-0" aria-hidden="true"><path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81ZM9.6 15.6V8.4l6.24 3.6-6.24 3.6Z" /></svg>
											{:else if mSoc.platform === "facebook"}
												<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" class="shrink-0" aria-hidden="true"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.19 2.24.19v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.89h-2.33v6.99C18.34 21.13 22 16.99 22 12Z" /></svg>
											{:else if mSoc.platform === "spotify"}
												<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" class="shrink-0" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.58 14.42a.62.62 0 0 1-.86.21c-2.35-1.44-5.31-1.76-8.8-.96a.62.62 0 1 1-.28-1.21c3.82-.87 7.1-.5 9.73 1.11.29.18.38.56.21.85Zm1.22-2.72a.78.78 0 0 1-1.07.26c-2.69-1.65-6.79-2.13-9.97-1.16a.78.78 0 0 1-.45-1.49c3.64-1.1 8.16-.57 11.24 1.32.36.22.48.7.25 1.07Zm.1-2.83C14.68 8.96 9.35 8.78 6.26 9.72a.94.94 0 1 1-.54-1.8c3.55-1.07 9.44-.86 13.15 1.34a.94.94 0 0 1-.97 1.65Z" /></svg>
											{:else}
												<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg>
											{/if}
											<span>{mSoc.label}</span>
										</a>
									{/each}
								</div>
							</div>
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
		border-color: var(--ep-accent-text);
		color: var(--ep-accent-text);
	}

	/* Chibicon-inspired Hover Animation in Axia Project SEKAI Style */
	.ep-guest-card {
		position: relative;
		container-type: inline-size;
		--ep-badge-h: clamp(4.75rem, 28cqi, 6.25rem);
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

	.ep-guest-badge-row {
		position: relative;
		height: 0;
		z-index: 3;
		display: flex;
		justify-content: center;
		pointer-events: none;
	}

	.ep-guest-logo-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: fit-content;
		min-width: clamp(6rem, 42cqi, 8.75rem);
		max-width: min(86cqi, 14rem);
		height: var(--ep-badge-h);
		margin-top: calc(var(--ep-badge-h) * -0.56);
		padding: 0.35rem 0.65rem;
		border-radius: 0.9rem;
		background: var(--ep-surface, #ffffff);
		border: 2px solid var(--ep-accent, #0c6fc4);
		box-shadow: 0 4px 12px rgba(15, 23, 42, 0.14);
		transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
			box-shadow 0.3s ease;
	}

	.ep-guest-body {
		padding: 0.85rem 0.75rem;
	}

	.ep-guest-body.has-logo-badge {
		padding-top: calc(var(--ep-badge-h) * 0.48 + 0.9rem);
	}

	@media (min-width: 640px) {
		.ep-guest-body {
			padding: 1rem;
		}
	}

	.ep-guest-card:hover .ep-guest-logo-badge {
		transform: translateY(-5px) scale(1.08);
		box-shadow: 0 14px 26px rgba(12, 111, 196, 0.32);
	}

	.ep-guest-logo-wrap {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		padding-block: 0.15rem;
	}

	.ep-guest-logo-img {
		max-height: clamp(3.5rem, 18cqi, 4.75rem);
		width: auto;
		max-width: 100%;
		object-fit: contain;
		display: block;
	}

	.ep-guest-title {
		transition: color 0.2s ease;
	}

	.ep-guest-card:hover .ep-guest-title {
		color: var(--ep-accent-text);
	}

	@media (prefers-reduced-motion: reduce) {
		.ep-guest-card,
		.ep-guest-photo,
		.ep-guest-logo-badge {
			transition: none;
		}
		.ep-guest-card:hover,
		.ep-guest-card:hover .ep-guest-photo,
		.ep-guest-card:hover .ep-guest-logo-badge {
			transform: none;
		}
	}
</style>
