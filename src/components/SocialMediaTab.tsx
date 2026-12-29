import React, { useState } from 'react';
import { Flame, Hash, Heart, Megaphone, Users, Zap } from 'lucide-react';
import type { GameState } from '../types';
import { PR_CAMPAIGNS } from '../data/industry';
import { formatCount, formatMoney, getSocialOpeningMultiplier } from '../engine/gameEngine';

interface SocialMediaTabProps {
  state: GameState;
  onRunCampaign: (campaignId: string, selectedTag?: string) => void;
  onBoostHashtag: (tagId: string) => void;
}

export const SocialMediaTab: React.FC<SocialMediaTabProps> = ({
  state,
  onRunCampaign,
  onBoostHashtag,
}) => {
  const { social, character, studio, currentWeek } = state;
  const [selectedTag, setSelectedTag] = useState<string>(social.hashtags[0]?.tag || '#PanIndia2026');
  const openMult = getSocialOpeningMultiplier(character.skills.socialMedia, social.hype);
  const mktLvl = studio.owned ? studio.departments.marketing.level : 1;

  return (
    <div className="space-y-6">
      {/* Follower & Hype Overview */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#282D36] bg-[#121417] p-4">
          <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#8D95A5]">
            <Users className="h-3.5 w-3.5 text-[#D4A853]" /> Total Reach
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#F2EFE9]">
            {formatCount(social.followers)}
          </div>
          <div className="mt-1 text-[11px] text-[#8D95A5]">
            IG {formatCount(social.instagramFollowers)} · YT {formatCount(social.youtubeSubscribers)}
          </div>
        </div>
        <div className="rounded-xl border border-[#282D36] bg-[#121417] p-4">
          <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#8D95A5]">
            <Flame className="h-3.5 w-3.5 text-[#E09F3E]" /> Global Fan Hype
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#E09F3E]">
            {social.hype}%
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#1F232A]">
            <div className="h-full bg-[#E09F3E]" style={{ width: `${social.hype}%` }} />
          </div>
        </div>
        <div className="rounded-xl border border-[#282D36] bg-[#121417] p-4">
          <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#8D95A5]">
            <Zap className="h-3.5 w-3.5 text-[#36B37E]" /> Opening Box Office Boost
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#36B37E]">
            {openMult.toFixed(2)}×
          </div>
          <div className="mt-1 text-[11px] text-[#8D95A5]">
            Clout {character.skills.socialMedia}/100 + Hype {social.hype}%
          </div>
        </div>
        <div className="rounded-xl border border-[#282D36] bg-[#121417] p-4">
          <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#8D95A5]">
            <Heart className="h-3.5 w-3.5 text-[#D4A853]" /> Sentiment &amp; Viral Hits
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#F2EFE9]">
            {social.sentiment}%
          </div>
          <div className="mt-1 text-[11px] text-[#8D95A5]">
            {social.lifetimeViralHits} viral moments · X {formatCount(social.xFollowers)}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        {/* PR Campaigns */}
        <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F2EFE9]">
                PR Campaigns &amp; Viral Blitzes
              </h2>
              <p className="text-xs text-[#8D95A5]">
                Anchor campaigns to trending hashtag:{' '}
                <strong className="font-mono text-[#D4A853]">{selectedTag}</strong> (+20% follower reach)
              </p>
            </div>
            <span className="rounded border border-[#282D36] bg-[#0F1115] px-2.5 py-1 font-mono text-[11px] text-[#8D95A5]">
              Marketing Dept Lv {mktLvl}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {PR_CAMPAIGNS.map((c) => {
              const readyWeek = social.cooldowns[c.id] ?? 0;
              const onCd = currentWeek < readyWeek;
              const cost = Math.round(c.cost * (1 - (mktLvl - 1) * 0.05));
              return (
                <div
                  key={c.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-[#22262E] bg-[#0F1115] p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-[#F2EFE9]">{c.name}</span>
                      <span className="rounded bg-[#1F232A] px-1.5 py-0.5 font-mono text-[10px] text-[#D4A853]">
                        {c.platform}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#8D95A5]">{c.description}</p>
                    <div className="mt-2 flex gap-3 font-mono text-[11px] text-[#36B37E]">
                      <span>+{c.hypeGainBase}% hype base</span>
                      <span>+{c.reputationGain} rep</span>
                    </div>
                  </div>

                  <button
                    disabled={onCd || state.balance < cost}
                    onClick={() => onRunCampaign(c.id, selectedTag)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-md bg-[#D4A853] py-2 font-mono text-xs font-semibold text-[#0B0C0E] hover:bg-[#E3BE73] disabled:opacity-40"
                  >
                    <Megaphone className="h-3.5 w-3.5" />
                    {onCd ? `Cooldown (${readyWeek - currentWeek}w)` : `Launch · ${formatMoney(cost, state.currencyMode ?? 'USD')}`}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Trending Hashtags */}
        <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
          <div className="mb-3 flex items-center gap-2">
            <Hash className="h-4 w-4 text-[#D4A853]" />
            <h3 className="font-display text-lg font-semibold text-[#F2EFE9]">Trending Hashtags</h3>
          </div>
          <p className="mb-3 text-xs text-[#8D95A5]">
            Click a hashtag to attach it to PR campaigns, or boost it ($750K) to hijack the conversation.
          </p>
          <div className="space-y-2">
            {social.hashtags.map((t) => {
              const selected = selectedTag === t.tag;
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTag(t.tag)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border p-3 transition-colors ${
                    selected
                      ? 'border-[#D4A853] bg-[#D4A853]/10'
                      : 'border-[#22262E] bg-[#0F1115] hover:border-[#3A414E]'
                  }`}
                >
                  <div>
                    <div className="font-mono text-xs font-semibold text-[#F2EFE9]">{t.tag}</div>
                    <div className="text-[11px] text-[#8D95A5]">
                      {t.category} · Heat {t.heat}/100
                    </div>
                  </div>
                  {t.boostedByPlayer ? (
                    <span className="rounded bg-[#36B37E]/15 px-2 py-1 font-mono text-[10px] text-[#36B37E]">
                      Hijacked
                    </span>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onBoostHashtag(t.id);
                      }}
                      disabled={state.balance < 750_000}
                      className="rounded border border-[#282D36] bg-[#181B20] px-2.5 py-1 font-mono text-[11px] text-[#D4A853] hover:bg-[#D4A853] hover:text-[#0B0C0E] disabled:opacity-40"
                    >
                      Boost $750K
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Social Feed */}
      <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
        <h3 className="mb-3 font-display text-lg font-semibold text-[#F2EFE9]">Recent Viral &amp; PR Feed</h3>
        <div className="space-y-2.5">
          {social.posts.slice(0, 8).map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-[#22262E] bg-[#0F1115] p-3.5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[#F2EFE9]">{p.title}</span>
                  <span className="rounded bg-[#1F232A] px-1.5 py-0.5 font-mono text-[10px] text-[#8D95A5]">
                    {p.platform}
                  </span>
                  {p.isViral && (
                    <span className="rounded bg-[#E09F3E]/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#E09F3E]">
                      VIRAL
                    </span>
                  )}
                  <span className="font-mono text-[11px] text-[#8D95A5]">{p.dateLabel}</span>
                </div>
                <p className="mt-1 text-xs text-[#B8BEC9]">{p.body}</p>
              </div>
              <div className="shrink-0 text-right font-mono text-xs">
                <div className="text-[#36B37E]">+{formatCount(p.followerDelta)} fans</div>
                <div className="text-[11px] text-[#8D95A5]">
                  {formatCount(p.likes)} likes · +{p.hypeDelta}% hype
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
