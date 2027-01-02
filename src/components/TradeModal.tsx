import { useState } from 'react';
import { ArrowLeftRight, Crown, Gift, Send, X } from 'lucide-react';
import {
  ALL_RESOURCE_ORDER,
  RESOURCE_META,
  formatPrice,
  type GiftPayload,
  type PlayerProgress,
  type RemotePlayer,
  type ResourceId,
  type TradePayload,
} from '../game/types.ts';
import { ResourceIcon } from './ResourceIcon.tsx';

const MAX_TRADE_VALUE_DIFF = 20000;

interface TradeModalProps {
  progress: PlayerProgress;
  remotePlayers: RemotePlayer[];
  incomingTrades: TradePayload[];
  onClose: () => void;
  onSendTrade: (payload: Omit<TradePayload, 'id' | 'fromId' | 'fromName' | 'status' | 'ts'>) => void;
  onRespondTrade: (trade: TradePayload, accept: boolean) => void;
  onSendGift: (payload: Omit<GiftPayload, 'id' | 'fromId' | 'fromName' | 'ts'>) => void;
}

export function TradeModal({
  progress,
  remotePlayers,
  incomingTrades,
  onClose,
  onSendTrade,
  onRespondTrade,
  onSendGift,
}: TradeModalProps) {
  const [tab, setTab] = useState<'trade' | 'gift'>('trade');
  const [targetId, setTargetId] = useState<string>(remotePlayers[0]?.id || '');

  // Trade fields
  const [offerCoins, setOfferCoins] = useState(0);
  const [offerRes, setOfferRes] = useState<ResourceId | ''>('');
  const [offerQty, setOfferQty] = useState(0);
  const [reqCoins, setReqCoins] = useState(0);
  const [reqRes, setReqRes] = useState<ResourceId | ''>('');
  const [reqQty, setReqQty] = useState(0);

  // Gift fields
  const [giftCoins, setGiftCoins] = useState(0);
  const [giftRes, setGiftRes] = useState<ResourceId | ''>('');
  const [giftQty, setGiftQty] = useState(0);

  const offerValue =
    Math.max(0, offerCoins) +
    (offerRes ? Math.max(0, offerQty) * RESOURCE_META[offerRes].sellPrice : 0);
  const reqValue =
    Math.max(0, reqCoins) +
    (reqRes ? Math.max(0, reqQty) * RESOURCE_META[reqRes].sellPrice : 0);
  const valueDiff = Math.abs(offerValue - reqValue);
  const tradeFair = valueDiff <= MAX_TRADE_VALUE_DIFF;

  const canSendTrade =
    Boolean(targetId) &&
    tradeFair &&
    offerCoins <= progress.coins &&
    (!offerRes || offerQty <= (progress.inventory[offerRes] || 0)) &&
    (offerValue > 0 || reqValue > 0);

  const canSendGift =
    Boolean(targetId) &&
    giftCoins <= progress.coins &&
    (!giftRes || giftQty <= (progress.inventory[giftRes] || 0)) &&
    (giftCoins > 0 || (giftRes && giftQty > 0));

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-2xl bg-[#10202e]/96 border border-emerald-300/35 shadow-2xl text-amber-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-extrabold leading-tight">
                Winkel 3 · Ruilen &amp; Cadeaus
              </h2>
              <p className="text-xs text-slate-300">
                Max. {MAX_TRADE_VALUE_DIFF.toLocaleString('nl-NL')} munten waardeverschil bij ruilen
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Sluiten"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pending incoming trade offers */}
        {incomingTrades.length > 0 && (
          <div className="px-4 py-2.5 bg-amber-500/12 border-b border-amber-300/25 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
              Inkomende ruilverzoeken ({incomingTrades.length})
            </div>
            {incomingTrades.map((t) => (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-950/60 border border-amber-300/30 px-3 py-2 text-xs"
              >
                <div>
                  <strong className="text-amber-200">{t.fromName}</strong> biedt{' '}
                  <span className="text-emerald-300">
                    {t.offerCoins > 0 ? `${formatPrice(t.offerCoins)}` : ''}
                    {t.offerResource && t.offerQty ? ` ${t.offerQty}x ${RESOURCE_META[t.offerResource].label}` : ''}
                  </span>{' '}
                  voor{' '}
                  <span className="text-sky-300">
                    {t.requestCoins > 0 ? `${formatPrice(t.requestCoins)}` : ''}
                    {t.requestResource && t.requestQty ? ` ${t.requestQty}x ${RESOURCE_META[t.requestResource].label}` : ''}
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => onRespondTrade(t, true)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950 font-bold cursor-pointer"
                  >
                    Accepteer
                  </button>
                  <button
                    onClick={() => onRespondTrade(t, false)}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/80 text-white font-bold cursor-pointer"
                  >
                    Weiger
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="px-5 pt-3 flex gap-2">
          <button
            onClick={() => setTab('trade')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'trade' ? 'bg-emerald-400 text-slate-950' : 'bg-slate-900/70 text-slate-300'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Ruilen
          </button>
          <button
            onClick={() => setTab('gift')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'gift' ? 'bg-amber-400 text-slate-950' : 'bg-slate-900/70 text-slate-300'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            Cadeau sturen
          </button>
        </div>

        <div className="game-scroll overflow-y-auto p-5 space-y-4 flex-1">
          {remotePlayers.length === 0 ? (
            <div className="rounded-xl bg-slate-900/60 border border-white/10 p-5 text-center text-xs text-slate-300">
              Er zijn nu geen andere spelers online in jouw wereld. Deel de kamerlink om samen te ruilen en cadeaus te sturen!
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Kies speler
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {remotePlayers.map((rp) => (
                    <button
                      key={rp.id}
                      onClick={() => setTargetId(rp.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        targetId === rp.id
                          ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                          : 'bg-slate-900/65 border-white/10 text-slate-300'
                      }`}
                    >
                      {rp.isOwner && <Crown className="w-3 h-3 text-amber-300 fill-amber-400" />}
                      <span>{rp.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {tab === 'trade' ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-slate-900/60 border border-emerald-400/25 p-3 space-y-2">
                    <div className="text-xs font-bold text-emerald-300">Jouw bod (waarde: {formatPrice(offerValue)})</div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        min={0}
                        max={progress.coins}
                        value={offerCoins}
                        onChange={(e) => setOfferCoins(Math.max(0, Number(e.target.value) || 0))}
                        placeholder="Munten"
                        className="rounded-lg bg-slate-950/80 border border-slate-700 px-2.5 py-1.5 text-xs text-amber-100"
                      />
                      <select
                        value={offerRes}
                        onChange={(e) => setOfferRes(e.target.value as ResourceId | '')}
                        className="rounded-lg bg-slate-950/80 border border-slate-700 px-2 py-1.5 text-xs text-amber-100"
                      >
                        <option value="">Geen item</option>
                        {ALL_RESOURCE_ORDER.map((rid) => (
                          <option key={rid} value={rid}>
                            {RESOURCE_META[rid].label} ({progress.inventory[rid] || 0})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={offerRes ? progress.inventory[offerRes] || 0 : 0}
                        value={offerQty}
                        onChange={(e) => setOfferQty(Math.max(0, Number(e.target.value) || 0))}
                        placeholder="Aantal"
                        className="rounded-lg bg-slate-950/80 border border-slate-700 px-2.5 py-1.5 text-xs text-amber-100"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-900/60 border border-sky-400/25 p-3 space-y-2">
                    <div className="text-xs font-bold text-sky-300">Wat je vraagt (waarde: {formatPrice(reqValue)})</div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        min={0}
                        value={reqCoins}
                        onChange={(e) => setReqCoins(Math.max(0, Number(e.target.value) || 0))}
                        placeholder="Munten"
                        className="rounded-lg bg-slate-950/80 border border-slate-700 px-2.5 py-1.5 text-xs text-amber-100"
                      />
                      <select
                        value={reqRes}
                        onChange={(e) => setReqRes(e.target.value as ResourceId | '')}
                        className="rounded-lg bg-slate-950/80 border border-slate-700 px-2 py-1.5 text-xs text-amber-100"
                      >
                        <option value="">Geen item</option>
                        {ALL_RESOURCE_ORDER.map((rid) => (
                          <option key={rid} value={rid}>
                            {RESOURCE_META[rid].label} ({formatPrice(RESOURCE_META[rid].sellPrice)})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        value={reqQty}
                        onChange={(e) => setReqQty(Math.max(0, Number(e.target.value) || 0))}
                        placeholder="Aantal"
                        className="rounded-lg bg-slate-950/80 border border-slate-700 px-2.5 py-1.5 text-xs text-amber-100"
                      />
                    </div>
                  </div>

                  <div className={`text-xs font-bold px-3 py-2 rounded-xl border ${
                    tradeFair
                      ? 'bg-emerald-950/40 border-emerald-400/35 text-emerald-300'
                      : 'bg-rose-950/45 border-rose-400/45 text-rose-300'
                  }`}>
                    Waardeverschil: {valueDiff.toLocaleString('nl-NL')} / {MAX_TRADE_VALUE_DIFF.toLocaleString('nl-NL')} munten
                    {!tradeFair && ' — te groot verschil!'}
                  </div>

                  <button
                    disabled={!canSendTrade}
                    onClick={() => {
                      onSendTrade({
                        toId: targetId,
                        offerCoins,
                        offerResource: offerRes || undefined,
                        offerQty: offerRes ? offerQty : undefined,
                        requestCoins: reqCoins,
                        requestResource: reqRes || undefined,
                        requestQty: reqRes ? reqQty : undefined,
                      });
                      onClose();
                    }}
                    className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Verstuur ruilverzoek</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-xl bg-slate-900/60 border border-amber-400/25 p-3 space-y-2.5">
                    <div className="text-xs font-bold text-amber-200">
                      Jouw munten: {progress.coins.toLocaleString('nl-NL')}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        min={0}
                        max={progress.coins}
                        value={giftCoins}
                        onChange={(e) => setGiftCoins(Math.max(0, Number(e.target.value) || 0))}
                        placeholder="Munten"
                        className="rounded-lg bg-slate-950/80 border border-slate-700 px-2.5 py-1.5 text-xs text-amber-100"
                      />
                      <select
                        value={giftRes}
                        onChange={(e) => setGiftRes(e.target.value as ResourceId | '')}
                        className="rounded-lg bg-slate-950/80 border border-slate-700 px-2 py-1.5 text-xs text-amber-100"
                      >
                        <option value="">Geen item</option>
                        {ALL_RESOURCE_ORDER.map((rid) => (
                          <option key={rid} value={rid}>
                            {RESOURCE_META[rid].label} ({progress.inventory[rid] || 0})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={giftRes ? progress.inventory[giftRes] || 0 : 0}
                        value={giftQty}
                        onChange={(e) => setGiftQty(Math.max(0, Number(e.target.value) || 0))}
                        placeholder="Aantal"
                        className="rounded-lg bg-slate-950/80 border border-slate-700 px-2.5 py-1.5 text-xs text-amber-100"
                      />
                    </div>
                    {giftRes && (
                      <div className="flex items-center gap-2 text-xs text-slate-300">
                        <ResourceIcon id={giftRes} className="w-5 h-5" />
                        <span>Je geeft {giftQty}x {RESOURCE_META[giftRes].label}</span>
                      </div>
                    )}
                  </div>

                  <button
                    disabled={!canSendGift}
                    onClick={() => {
                      onSendGift({
                        toId: targetId,
                        coins: giftCoins,
                        resource: giftRes || undefined,
                        qty: giftRes ? giftQty : undefined,
                      });
                      onClose();
                    }}
                    className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>Verstuur cadeau</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
