import React, { useState } from 'react';
import { Award, Check, Lock, Sparkles, TrendingUp } from 'lucide-react';
import type { GameState, RoleId, SkillId } from '../types';
import { ROLES, SKILLS } from '../data/industry';
import { formatCount, formatMoney, getSocialOpeningMultiplier } from '../engine/gameEngine';

interface ProfileSkillsTabProps {
  state: GameState;
  onUpgradeSkill: (skillId: SkillId, points: number) => void;
  onUnlockOrUpgradeRole: (roleId: RoleId) => void;
  onSwitchRole: (roleId: RoleId) => void;
  onUpdateCharacter: (patch: { name?: string; homeCity?: string; avatarGender?: 'male' | 'female' }) => void;
}

export const ProfileSkillsTab: React.FC<ProfileSkillsTabProps> = ({
  state,
  onUpgradeSkill,
  onUnlockOrUpgradeRole,
  onSwitchRole,
  onUpdateCharacter,
}) => {
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(state.character.name);
  const [cityInput, setCityInput] = useState(state.character.homeCity);

  const { character, social } = state;
  const openMult = getSocialOpeningMultiplier(character.skills.socialMedia, social.hype);
  const avatarSrc =
    character.avatarGender === 'female' ? './assets/mogul_avatar_f.jpg' : './assets/mogul_avatar.jpg';

  const saveEdit = () => {
    onUpdateCharacter({
      name: nameInput.trim() || character.name,
      homeCity: cityInput.trim() || character.homeCity,
    });
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Unified Avatar Hero Card */}
      <section className="grid gap-6 rounded-xl border border-[#282D36] bg-[#121417] p-5 lg:grid-cols-[220px_1fr]">
        <div className="flex flex-col items-center gap-3">
          <div className="relative h-48 w-48 overflow-hidden rounded-lg border border-[#D4A853]/30 bg-[#181B20]">
            <img src={avatarSrc} alt={character.name} className="h-full w-full object-cover" />
          </div>
          <div className="flex w-full gap-1.5">
            <button
              onClick={() => onUpdateCharacter({ avatarGender: 'male' })}
              className={`flex-1 rounded border py-1 text-xs font-medium transition-colors ${
                character.avatarGender === 'male'
                  ? 'border-[#D4A853] bg-[#D4A853]/15 text-[#D4A853]'
                  : 'border-[#282D36] bg-[#181B20] text-[#8D95A5]'
              }`}
            >
              Portrait A
            </button>
            <button
              onClick={() => onUpdateCharacter({ avatarGender: 'female' })}
              className={`flex-1 rounded border py-1 text-xs font-medium transition-colors ${
                character.avatarGender === 'female'
                  ? 'border-[#D4A853] bg-[#D4A853]/15 text-[#D4A853]'
                  : 'border-[#282D36] bg-[#181B20] text-[#8D95A5]'
              }`}
            >
              Portrait B
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              {!editing ? (
                <>
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-display text-2xl font-semibold text-[#F2EFE9]">
                      {character.name}
                    </h2>
                    <span className="rounded border border-[#D4A853]/40 bg-[#D4A853]/10 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide text-[#D4A853]">
                      {ROLES.find((r) => r.id === character.activeRole)?.name}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#8D95A5]">
                    {character.homeCity} · {character.tagline}
                  </p>
                </>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Character name"
                    className="rounded border border-[#282D36] bg-[#0B0C0E] px-3 py-1.5 text-sm text-[#F2EFE9] focus:border-[#D4A853] focus:outline-none"
                  />
                  <input
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    placeholder="Base city"
                    className="rounded border border-[#282D36] bg-[#0B0C0E] px-3 py-1.5 text-sm text-[#F2EFE9] focus:border-[#D4A853] focus:outline-none"
                  />
                  <button
                    onClick={saveEdit}
                    className="rounded bg-[#D4A853] px-3 py-1.5 text-xs font-semibold text-[#0B0C0E]"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditing(false)}
                    className="rounded border border-[#282D36] px-3 py-1.5 text-xs text-[#8D95A5]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="rounded-md border border-[#282D36] bg-[#181B20] px-3 py-1.5 text-xs font-medium text-[#F2EFE9] hover:border-[#D4A853]/50"
              >
                Edit Profile
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
              <div className="text-[11px] uppercase tracking-wider text-[#8D95A5]">Reputation</div>
              <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#F2EFE9]">
                {character.reputation}
                <span className="text-xs text-[#8D95A5]">/100</span>
              </div>
            </div>
            <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
              <div className="text-[11px] uppercase tracking-wider text-[#8D95A5]">Followers</div>
              <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#F2EFE9]">
                {formatCount(social.followers)}
              </div>
            </div>
            <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
              <div className="text-[11px] uppercase tracking-wider text-[#8D95A5]">Opening Boost</div>
              <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#D4A853]">
                {openMult.toFixed(2)}×
              </div>
            </div>
            <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
              <div className="text-[11px] uppercase tracking-wider text-[#8D95A5]">Awards Won</div>
              <div className="mt-1 flex items-center gap-1.5 font-mono text-xl font-semibold tabular-nums text-[#F2EFE9]">
                <Award className="h-4 w-4 text-[#D4A853]" />
                {character.awardsCount}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#22262E] pt-3 text-xs text-[#8D95A5]">
            <span>
              Career Gross Earnings:{' '}
              <strong className="font-mono text-[#36B37E]">{formatMoney(character.careerEarnings, state.currencyMode ?? 'USD')}</strong>
            </span>
            <span>
              Skill Points Purchased:{' '}
              <strong className="font-mono text-[#F2EFE9]">${character.totalSkillSpent}</strong>{' '}
              <span className="text-[#6F7785]">($1 / pt)</span>
            </span>
          </div>
        </div>
      </section>

      {/* Skill Training ($1 per Point) */}
      <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#F2EFE9]">
              Core Skills &amp; Craft Mastery
            </h3>
            <p className="text-xs text-[#8D95A5]">
              Rated 0–100. Every skill point costs exactly{' '}
              <span className="font-mono font-semibold text-[#36B37E]">$1</span> ($100 maxes any skill).
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#36B37E]/30 bg-[#36B37E]/10 px-3 py-1 font-mono text-xs text-[#36B37E]">
            <Sparkles className="h-3.5 w-3.5" /> $1 per Point
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {SKILLS.map((skill) => {
            const val = character.skills[skill.id];
            const remaining = 100 - val;
            return (
              <div
                key={skill.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-[#22262E] bg-[#0F1115] p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#F2EFE9]">{skill.name}</span>
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#D4A853]">
                      {val}
                      <span className="text-[#6F7785]">/100</span>
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#8D95A5]">{skill.description}</p>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#1F232A]">
                    <div
                      className="h-full rounded-full bg-[#D4A853] transition-all duration-300"
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="flex items-center gap-1 text-[11px] text-[#36B37E]">
                    <TrendingUp className="h-3 w-3" /> {skill.impactLabel}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {remaining === 0 ? (
                      <span className="inline-flex items-center gap-1 rounded bg-[#36B37E]/15 px-2.5 py-1 font-mono text-[11px] text-[#36B37E]">
                        <Check className="h-3 w-3" /> MAXED
                      </span>
                    ) : (
                      <>
                        {[1, 5, 10].map((amt) => (
                          <button
                            key={amt}
                            disabled={remaining < amt && amt > 1}
                            onClick={() => onUpgradeSkill(skill.id, Math.min(amt, remaining))}
                            className="rounded border border-[#282D36] bg-[#181B20] px-2 py-1 font-mono text-[11px] text-[#F2EFE9] transition-colors hover:border-[#D4A853] hover:text-[#D4A853] disabled:opacity-35"
                          >
                            +{amt} (${amt})
                          </button>
                        ))}
                        <button
                          onClick={() => onUpgradeSkill(skill.id, remaining)}
                          className="rounded bg-[#D4A853] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0B0C0E] hover:bg-[#E3BE73]"
                        >
                          MAX (${remaining})
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Role Switching & Career Progression */}
      <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
        <div className="mb-4">
          <h3 className="font-display text-lg font-semibold text-[#F2EFE9]">
            Role Switching &amp; Multi-Hyphenate Progression
          </h3>
          <p className="text-xs text-[#8D95A5]">
            Unlock and upgrade all five industry hats simultaneously. Perks stack permanently across your empire.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {ROLES.map((role) => {
            const prog = character.roles[role.id];
            const isActive = character.activeRole === role.id;
            const nextCost = !prog.unlocked
              ? role.unlockCost
              : prog.tier < 5
              ? role.upgradeCosts[prog.tier - 1]
              : 0;
            return (
              <div
                key={role.id}
                className={`flex flex-col justify-between gap-3 rounded-lg border p-4 transition-colors ${
                  isActive
                    ? 'border-[#D4A853]/60 bg-[#181B20]'
                    : 'border-[#22262E] bg-[#0F1115]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#F2EFE9]">{role.name}</span>
                    {prog.unlocked ? (
                      <span className="rounded bg-[#D4A853]/15 px-2 py-0.5 font-mono text-[11px] text-[#D4A853]">
                        Tier {prog.tier}/5
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded bg-[#1F232A] px-2 py-0.5 font-mono text-[11px] text-[#8D95A5]">
                        <Lock className="h-3 w-3" /> Locked
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-[#8D95A5]">{role.description}</p>
                  <div className="mt-2 text-[11px] font-medium text-[#36B37E]">{role.perkSummary}</div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  {prog.unlocked && !isActive && (
                    <button
                      onClick={() => onSwitchRole(role.id)}
                      className="rounded border border-[#282D36] bg-[#121417] px-2.5 py-1.5 text-xs font-medium text-[#F2EFE9] hover:border-[#D4A853]/50"
                    >
                      Set Active
                    </button>
                  )}
                  {isActive && (
                    <span className="rounded border border-[#D4A853]/40 bg-[#D4A853]/10 px-2.5 py-1.5 text-xs font-medium text-[#D4A853]">
                      Active Hat
                    </span>
                  )}
                  {!prog.unlocked ? (
                    <button
                      onClick={() => onUnlockOrUpgradeRole(role.id)}
                      disabled={state.balance < nextCost}
                      className="ml-auto rounded bg-[#D4A853] px-3 py-1.5 font-mono text-xs font-semibold text-[#0B0C0E] hover:bg-[#E3BE73] disabled:opacity-40"
                    >
                      Unlock · {formatMoney(nextCost, state.currencyMode ?? 'USD')}
                    </button>
                  ) : prog.tier < 5 ? (
                    <button
                      onClick={() => onUnlockOrUpgradeRole(role.id)}
                      disabled={state.balance < nextCost}
                      className="ml-auto rounded border border-[#D4A853]/50 bg-[#D4A853]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[#D4A853] hover:bg-[#D4A853] hover:text-[#0B0C0E] disabled:opacity-40"
                    >
                      Upgrade · {formatMoney(nextCost, state.currencyMode ?? 'USD')}
                    </button>
                  ) : (
                    <span className="ml-auto font-mono text-xs text-[#36B37E]">Mastered</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
