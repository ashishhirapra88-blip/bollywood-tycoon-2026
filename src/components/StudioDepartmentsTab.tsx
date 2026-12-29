import React, { useState } from 'react';
import { Award, Building2, Check, Layers, Music, Sparkles, Trophy, Users, Volume2 } from 'lucide-react';
import type { DepartmentId, GameState } from '../types';
import { ACHIEVEMENTS, STUDIO_ACQUISITIONS } from '../data/industry';
import { formatMoney, getDepartmentUpgradeCost } from '../engine/gameEngine';

interface StudioDepartmentsTabProps {
  state: GameState;
  onAcquireStudio: (
    optionId: string,
    custom?: { name: string; hqCity: string; monogram: string; tagline: string }
  ) => void;
  onUpgradeDepartment: (deptId: DepartmentId) => void;
}

const DEPT_ICONS: Record<DepartmentId, React.ComponentType<{ className?: string }>> = {
  vfx: Sparkles,
  sound: Volume2,
  marketing: Layers,
  casting: Users,
  sets: Building2,
};

export const StudioDepartmentsTab: React.FC<StudioDepartmentsTabProps> = ({
  state,
  onAcquireStudio,
  onUpgradeDepartment,
}) => {
  const [customName, setCustomName] = useState('Marquee Empire Studios');
  const [customCity, setCustomCity] = useState('Mumbai');
  const [customMono, setCustomMono] = useState('ME');
  const [customTag, setCustomTag] = useState('Stories Without Borders');

  const { studio } = state;

  return (
    <div className="space-y-6">
      {/* Cinematic Hero Banner */}
      <section className="relative overflow-hidden rounded-xl border border-[#282D36] bg-[#121417]">
        <img
          src="./assets/studio_hero.jpg"
          alt="Studio Soundstage"
          className="h-44 w-full object-cover opacity-55 sm:h-52"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/65 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#D4A853]">
              {studio.owned ? `HQ · ${studio.hqCity}` : 'Studio Acquisition Desk'}
            </div>
            <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#F2EFE9] sm:text-3xl">
              {studio.owned ? studio.name : 'Found or Acquire Your Studio Lot'}
            </h2>
            <p className="mt-1 text-xs text-[#C7CCD6]">
              {studio.owned
                ? studio.tagline
                : 'Launch a custom Mumbai/LA powerhouse or purchase an established lot with upgraded departments.'}
            </p>
          </div>
          {studio.owned && (
            <div className="flex gap-4 rounded-lg border border-[#282D36] bg-[#0B0C0E]/85 px-4 py-2.5 font-mono text-xs backdrop-blur">
              <div>
                <div className="text-[10px] uppercase text-[#8D95A5]">Valuation</div>
                <div className="text-sm font-semibold text-[#D4A853]">{formatMoney(studio.valuation, state.currencyMode ?? 'USD')}</div>
              </div>
              <div className="w-px bg-[#282D36]" />
              <div>
                <div className="text-[10px] uppercase text-[#8D95A5]">Prestige</div>
                <div className="text-sm font-semibold text-[#F2EFE9]">{studio.prestige}/100</div>
              </div>
              <div className="w-px bg-[#282D36]" />
              <div>
                <div className="text-[10px] uppercase text-[#8D95A5]">Music Label Rev</div>
                <div className="text-sm font-semibold text-[#36B37E]">
                  {formatMoney(studio.musicRevenueTotal, state.currencyMode ?? 'USD')}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Found / Acquire Studio Options */}
      {!studio.owned ? (
        <section className="grid gap-4 md:grid-cols-2">
          {STUDIO_ACQUISITIONS.map((opt) => (
            <div
              key={opt.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-[#282D36] bg-[#121417] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#D4A853]/40 bg-[#181B20] font-display text-sm font-semibold text-[#D4A853]">
                      {opt.id === 'found_custom' ? customMono.slice(0, 3) || 'ME' : opt.monogram}
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold text-[#F2EFE9]">{opt.name}</h3>
                      <div className="text-xs text-[#8D95A5]">
                        {opt.hqCity} · Prestige {opt.startPrestige}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono text-sm font-semibold text-[#D4A853]">
                    {formatMoney(opt.price, state.currencyMode ?? 'USD')}
                  </div>
                </div>
                <p className="mt-3 text-xs text-[#B8BEC9]">{opt.perk}</p>

                <div className="mt-3 grid grid-cols-5 gap-1.5 text-center font-mono text-[10px]">
                  {(Object.keys(opt.deptLevels) as DepartmentId[]).map((d) => (
                    <div key={d} className="rounded bg-[#0F1115] py-1.5 text-[#8D95A5]">
                      <div className="uppercase">{d}</div>
                      <div className="text-[#F2EFE9]">L{opt.deptLevels[d]}</div>
                    </div>
                  ))}
                </div>

                {opt.id === 'found_custom' && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    <input
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="Studio name"
                      className="rounded border border-[#282D36] bg-[#0B0C0E] px-2.5 py-1.5 text-xs text-[#F2EFE9]"
                    />
                    <input
                      value={customCity}
                      onChange={(e) => setCustomCity(e.target.value)}
                      placeholder="HQ City"
                      className="rounded border border-[#282D36] bg-[#0B0C0E] px-2.5 py-1.5 text-xs text-[#F2EFE9]"
                    />
                    <input
                      value={customMono}
                      onChange={(e) => setCustomMono(e.target.value.toUpperCase().slice(0, 3))}
                      placeholder="Monogram (e.g. ME)"
                      className="rounded border border-[#282D36] bg-[#0B0C0E] px-2.5 py-1.5 font-mono text-xs text-[#F2EFE9]"
                    />
                    <input
                      value={customTag}
                      onChange={(e) => setCustomTag(e.target.value)}
                      placeholder="Tagline"
                      className="rounded border border-[#282D36] bg-[#0B0C0E] px-2.5 py-1.5 text-xs text-[#F2EFE9]"
                    />
                  </div>
                )}
              </div>

              <button
                onClick={() =>
                  onAcquireStudio(
                    opt.id,
                    opt.id === 'found_custom'
                      ? { name: customName, hqCity: customCity, monogram: customMono, tagline: customTag }
                      : undefined
                  )
                }
                disabled={state.balance < opt.price}
                className="w-full rounded-lg bg-[#D4A853] py-2.5 text-xs font-semibold text-[#0B0C0E] transition-colors hover:bg-[#E3BE73] disabled:opacity-40"
              >
                {opt.id === 'found_custom'
                  ? `Found Studio · ${formatMoney(opt.price, state.currencyMode ?? 'USD')}`
                  : `Acquire Studio · ${formatMoney(opt.price, state.currencyMode ?? 'USD')}`}
              </button>
            </div>
          ))}
        </section>
      ) : (
        <>
          {/* Department Upgrades (Level 1 to 10) */}
          <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#F2EFE9]">
                  Internal Studio Departments (Level 1 – 10)
                </h3>
                <p className="text-xs text-[#8D95A5]">
                  Every upgrade compounds quality, shrinks schedules, and grows passive soundtrack royalties.
                </p>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-xs text-[#36B37E]">
                <Music className="h-3.5 w-3.5" />
                Catalog &amp; Music: {formatMoney(studio.musicRevenueTotal + studio.catalogRevenueTotal, state.currencyMode ?? 'USD')}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {(Object.keys(studio.departments) as DepartmentId[]).map((deptId) => {
                const dept = studio.departments[deptId];
                const Icon = DEPT_ICONS[deptId];
                const cost = getDepartmentUpgradeCost(state, deptId);
                const maxed = dept.level >= 10;
                return (
                  <div
                    key={deptId}
                    className="flex flex-col justify-between gap-3 rounded-lg border border-[#22262E] bg-[#0F1115] p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#282D36] bg-[#181B20] text-[#D4A853]">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-[#F2EFE9]">{dept.name}</h4>
                            <div className="font-mono text-[11px] text-[#D4A853]">
                              Level {dept.level} / 10
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="mt-2.5 text-xs text-[#8D95A5]">{dept.description}</p>
                      <div className="mt-2 flex gap-1">
                        {Array.from({ length: 10 }).map((_, i) => (
                          <div
                            key={i}
                            className={`h-1.5 flex-1 rounded-sm ${
                              i < dept.level ? 'bg-[#D4A853]' : 'bg-[#1F232A]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-[#36B37E]">{dept.bonusPerLevel}</span>
                      {maxed ? (
                        <span className="inline-flex items-center gap-1 rounded bg-[#36B37E]/15 px-2.5 py-1 font-mono text-[11px] text-[#36B37E]">
                          <Check className="h-3 w-3" /> MAX LEVEL
                        </span>
                      ) : (
                        <button
                          onClick={() => onUpgradeDepartment(deptId)}
                          disabled={state.balance < cost}
                          className="rounded-md bg-[#D4A853] px-3 py-1.5 font-mono text-xs font-semibold text-[#0B0C0E] hover:bg-[#E3BE73] disabled:opacity-40"
                        >
                          Lv {dept.level + 1} · {formatMoney(cost, state.currencyMode ?? 'USD')}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Awards Shelf */}
          <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
            <div className="mb-3 flex items-center gap-2">
              <Trophy className="h-4 w-4 text-[#D4A853]" />
              <h3 className="font-display text-base font-semibold text-[#F2EFE9]">
                Studio Awards Shelf ({studio.awards.length})
              </h3>
            </div>
            {studio.awards.length === 0 ? (
              <p className="text-xs text-[#8D95A5]">
                No trophies yet. High critic scores (80+) win National Awards, Filmfare, BAFTAs &amp; Oscars at the end of every year.
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {studio.awards.map((aw) => (
                  <div
                    key={aw.id}
                    className="flex items-start gap-2.5 rounded-lg border border-[#D4A853]/25 bg-[#0F1115] p-3"
                  >
                    <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#D4A853]" />
                    <div className="text-xs">
                      <div className="font-semibold text-[#F2EFE9]">
                        {aw.body} · {aw.year}
                      </div>
                      <div className="text-[#D4A853]">{aw.category}</div>
                      <div className="text-[#8D95A5]">
                        {aw.movieTitle} ({aw.recipient})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
      {/* Empire Revenue Breakdown */}
      {(() => {
        const rb = state.revenueBreakdown ?? { boxOffice: 0, exhibition: 0, music: 0, distribution: 0 };
        const total = Math.max(1, rb.boxOffice + rb.exhibition + rb.music + rb.distribution);
        const mode = state.currencyMode ?? 'USD';
        const rows = [
          { label: 'Box Office Net', val: rb.boxOffice, color: '#D4A853' },
          { label: 'Cinema Chains', val: rb.exhibition, color: '#36B37E' },
          { label: 'Music & Catalog', val: rb.music, color: '#E09F3E' },
          { label: 'Dist / OTT / M&A', val: rb.distribution, color: '#7AA2F7' },
        ];
        return (
          <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[#F2EFE9]">
                Cumulative Empire Revenue Mix
              </h3>
              <span className="font-mono text-xs text-[#36B37E]">
                Total: {formatMoney(rb.boxOffice + rb.exhibition + rb.music + rb.distribution, mode)}
              </span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#1F232A]">
              {rows.map((r) => (
                <div
                  key={r.label}
                  style={{ width: `${(r.val / total) * 100}%`, backgroundColor: r.color }}
                  title={`${r.label}: ${formatMoney(r.val, mode)}`}
                />
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 font-mono text-xs sm:grid-cols-4">
              {rows.map((r) => (
                <div key={r.label} className="rounded-lg border border-[#22262E] bg-[#0F1115] p-2.5">
                  <div className="flex items-center gap-1.5 font-sans text-[11px] text-[#8D95A5]">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: r.color }} />
                    {r.label}
                  </div>
                  <div className="mt-1 font-semibold text-[#F2EFE9]">{formatMoney(r.val, mode)}</div>
                </div>
              ))}
            </div>
          </section>
        );
      })()}

      {/* Career Milestones & Achievements */}
      <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
        <div className="mb-3 flex items-center gap-2">
          <Trophy className="h-4 w-4 text-[#D4A853]" />
          <h3 className="font-display text-base font-semibold text-[#F2EFE9]">
            Empire Milestones &amp; Achievements ({(state.unlockedAchievements ?? []).length}/{ACHIEVEMENTS.length})
          </h3>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {ACHIEVEMENTS.map((a) => {
            const done = (state.unlockedAchievements ?? []).includes(a.id);
            return (
              <div
                key={a.id}
                className={`rounded-lg border p-3 text-xs ${
                  done
                    ? 'border-[#D4A853]/50 bg-[#D4A853]/10'
                    : 'border-[#22262E] bg-[#0F1115] opacity-65'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`font-semibold ${done ? 'text-[#D4A853]' : 'text-[#F2EFE9]'}`}>
                    {a.title}
                  </span>
                  {done && <Check className="h-3.5 w-3.5 shrink-0 text-[#36B37E]" />}
                </div>
                <p className="mt-1 text-[11px] text-[#8D95A5]">{a.description}</p>
                <div className="mt-1.5 font-mono text-[10px] text-[#36B37E]">+{a.rewardPrestige} Prestige</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
