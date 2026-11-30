import React, { useState } from 'react';
import { Loader2, Plus, Scale, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useFitness } from '@/context/FitnessContext';
import { useToast } from '@/context/ToastContext';

type MetricKey = 'bodyweight' | 'waist' | 'chest' | 'arms';

export function BodyTrackingSection() {
  const { measurements, analytics, addMeasurement, removeMeasurement } = useFitness();
  const { toast } = useToast();

  const [measuredDate, setMeasuredDate] = useState(analytics.todayStr);
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  const [bodyweight, setBodyweight] = useState('');
  const [waist, setWaist] = useState('');
  const [chest, setChest] = useState('');
  const [arms, setArms] = useState('');
  const [customLabel, setCustomLabel] = useState('');
  const [customValue, setCustomValue] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [activeChartMetric, setActiveChartMetric] = useState<MetricKey>('bodyweight');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parseOpt = (v: string) => (v.trim() === '' ? null : Number(v));

    const bw = parseOpt(bodyweight);
    const wa = parseOpt(waist);
    const ch = parseOpt(chest);
    const ar = parseOpt(arms);
    const cv = parseOpt(customValue);

    if (bw === null && wa === null && ch === null && ar === null && cv === null) {
      toast({
        title: 'Enter at least one measurement',
        variant: 'warning',
      });
      return;
    }

    setSubmitting(true);
    const { error } = await addMeasurement({
      measured_date: measuredDate,
      bodyweight: bw,
      waist: wa,
      chest: ch,
      arms: ar,
      custom_label: customLabel,
      custom_value: cv,
      unit_system: unitSystem,
      notes,
    });
    setSubmitting(false);

    if (error) {
      toast({ title: 'Could not save measurement', description: error, variant: 'warning' });
      return;
    }

    setBodyweight('');
    setWaist('');
    setChest('');
    setArms('');
    setCustomLabel('');
    setCustomValue('');
    setNotes('');
    toast({ title: 'Measurement logged', variant: 'success' });
  };

  const chartPoints = analytics.measurementTrends
    .map((m) => ({
      date: m.date,
      label: m.label,
      value: m[activeChartMetric],
    }))
    .filter((p): p is { date: string; label: string; value: number } => p.value !== null);

  const minVal = chartPoints.length > 0 ? Math.min(...chartPoints.map((p) => p.value)) : 0;
  const maxVal = chartPoints.length > 0 ? Math.max(...chartPoints.map((p) => p.value)) : 100;
  const span = Math.max(maxVal - minVal, 1);

  const svgW = 360;
  const svgH = 110;
  const padX = 12;
  const padY = 14;
  const pts = chartPoints.map((p, i) => {
    const x =
      chartPoints.length <= 1
        ? svgW / 2
        : padX + (i / (chartPoints.length - 1)) * (svgW - padX * 2);
    const y = svgH - padY - ((p.value - minVal) / span) * (svgH - padY * 2);
    return { x, y, ...p };
  });
  const polyline = pts.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Log Measurement Form */}
      <Card className="p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-[#FB7185]" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Log Body Measurements
            </h3>
          </div>
          <select
            aria-label="Unit system"
            value={unitSystem}
            onChange={(e) => setUnitSystem(e.target.value as 'metric' | 'imperial')}
            className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] text-[var(--text-secondary)]"
          >
            <option value="metric">kg / cm</option>
            <option value="imperial">lbs / in</option>
          </select>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
              Date
            </label>
            <input
              type="date"
              value={measuredDate}
              onChange={(e) => setMeasuredDate(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] text-[var(--text-muted)]">
                Bodyweight ({unitSystem === 'metric' ? 'kg' : 'lbs'})
              </label>
              <input
                type="number"
                step="0.1"
                value={bodyweight}
                onChange={(e) => setBodyweight(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[var(--text-muted)]">
                Waist ({unitSystem === 'metric' ? 'cm' : 'in'})
              </label>
              <input
                type="number"
                step="0.1"
                value={waist}
                onChange={(e) => setWaist(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[var(--text-muted)]">
                Chest ({unitSystem === 'metric' ? 'cm' : 'in'})
              </label>
              <input
                type="number"
                step="0.1"
                value={chest}
                onChange={(e) => setChest(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[var(--text-muted)]">
                Arms ({unitSystem === 'metric' ? 'cm' : 'in'})
              </label>
              <input
                type="number"
                step="0.1"
                value={arms}
                onChange={(e) => setArms(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder="Custom (e.g. Thighs)"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <input
              type="number"
              step="0.1"
              value={customValue}
              onChange={(e) => setCustomValue(e.target.value)}
              placeholder="Value"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
            />
          </div>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes (fasted morning, etc.)"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
          />

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#FB7185] px-4 py-2 text-xs font-semibold text-[#0B0D10] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            <span>Save Measurement</span>
          </button>
        </form>
      </Card>

      {/* Progression Graph & History */}
      <div className="space-y-4 lg:col-span-2">
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Body Progression Graph
            </h3>
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-[11px]">
              {(['bodyweight', 'waist', 'chest', 'arms'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setActiveChartMetric(m)}
                  className={`rounded-md px-2.5 py-1 capitalize font-medium ${
                    activeChartMetric === m
                      ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {pts.length === 0 ? (
            <p className="py-10 text-center text-xs text-[var(--text-muted)]">
              Log {activeChartMetric} entries to visualize your progression curve.
            </p>
          ) : (
            <div className="mt-4">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-32 w-full overflow-visible">
                {pts.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polyline}
                  />
                )}
                {pts.map((pt, idx) => (
                  <circle key={`${pt.date}-${idx}`} cx={pt.x} cy={pt.y} r="3" fill="#34D399">
                    <title>{`${pt.label}: ${pt.value}`}</title>
                  </circle>
                ))}
              </svg>
              <div className="mt-2 flex justify-between text-[11px] text-[var(--text-muted)]">
                <span>Start: {pts[0].value}</span>
                <span>Latest: {pts[pts.length - 1].value}</span>
              </div>
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-[var(--border-subtle)] px-4 py-3">
            <h3 className="text-xs font-semibold text-[var(--text-primary)]">
              Recent Measurement Entries ({measurements.length})
            </h3>
          </div>
          {measurements.length === 0 ? (
            <p className="p-6 text-center text-xs text-[var(--text-muted)]">
              No measurements logged yet.
            </p>
          ) : (
            <div className="max-h-56 divide-y divide-[var(--border-subtle)] overflow-y-auto">
              {measurements.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">
                      {m.measured_date}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {[
                        m.bodyweight !== null ? `BW: ${m.bodyweight}` : null,
                        m.waist !== null ? `Waist: ${m.waist}` : null,
                        m.chest !== null ? `Chest: ${m.chest}` : null,
                        m.arms !== null ? `Arms: ${m.arms}` : null,
                        m.custom_label && m.custom_value !== null
                          ? `${m.custom_label}: ${m.custom_value}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}{' '}
                      ({m.unit_system === 'metric' ? 'kg/cm' : 'lbs/in'})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const { error } = await removeMeasurement(m.id);
                      if (!error) toast({ title: 'Entry removed', variant: 'info' });
                    }}
                    className="rounded p-1 text-[var(--text-muted)] hover:bg-[#FB7185]/10 hover:text-[#FB7185]"
                    title="Delete entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
