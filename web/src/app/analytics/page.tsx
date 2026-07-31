"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Page, PageBody, PageToolbar } from "@/components/shared/page";
import { ChartCard, ChartTooltip } from "@/components/analytics/chart-card";
import { Stat } from "@/components/ui/misc";
import { NativeSelect } from "@/components/ui/field";
import { PIPELINE_STAGES, STATUS_META } from "@/lib/constants";
import { fmtDuration, fmtMoney, fmtPercent } from "@/lib/format";
import { dashboardMetrics, sectorBreakdown, visitTrend } from "@/lib/selectors";
import { useCrm } from "@/lib/store";

const ORDINAL = ["var(--ordinal-1)", "var(--ordinal-2)", "var(--ordinal-3)", "var(--ordinal-4)", "var(--ordinal-5)"];

const axisProps = {
  tick: { fill: "var(--chart-axis)", fontSize: 11 },
  axisLine: false,
  tickLine: false,
} as const;

export default function AnalyticsPage() {
  const snapshot = useCrm();
  const [weeks, setWeeks] = React.useState(10);

  const m = React.useMemo(() => dashboardMetrics(snapshot), [snapshot]);
  const trend = React.useMemo(() => visitTrend(snapshot, weeks), [snapshot, weeks]);
  const sectors = React.useMemo(() => sectorBreakdown(snapshot).slice(0, 8), [snapshot]);

  const funnel = React.useMemo(
    () =>
      PIPELINE_STAGES.map((stage) => ({
        stage: STATUS_META[stage].label,
        count: snapshot.companies.filter((c) => c.status === stage).length,
      })),
    [snapshot.companies],
  );

  const scoreDist = React.useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        score: String(i + 1),
        count: snapshot.visits.filter((v) => v.score === i + 1).length,
      })),
    [snapshot.visits],
  );

  const avgScore = m.avgScore;
  const avgProbability = snapshot.visits.length
    ? snapshot.visits.reduce((s, v) => s + v.probability, 0) / snapshot.visits.length
    : 0;
  const avgDuration = snapshot.visits.length
    ? Math.round(snapshot.visits.reduce((s, v) => s + v.durationMinutes, 0) / snapshot.visits.length)
    : 0;
  const visitsPerCustomer = m.customers ? snapshot.visits.length / m.customers : 0;

  return (
    <Page>
      <PageToolbar>
        <p className="text-[12px] text-fg-muted">
          Neyin işe yaradığını ölçer — kaç kapı çaldığın değil, kaçının açıldığı.
        </p>
        <NativeSelect
          value={weeks}
          onChange={(e) => setWeeks(Number(e.target.value))}
          className="ml-auto w-36"
          aria-label="Dönem"
        >
          <option value={6}>Son 6 hafta</option>
          <option value={10}>Son 10 hafta</option>
          <option value={16}>Son 16 hafta</option>
        </NativeSelect>
      </PageToolbar>

      <PageBody className="flex flex-col gap-4">
        {/* ---- hero ---- */}
        <section className="rounded-card border border-border bg-bg-elevated p-5">
          <p className="text-[12px] font-medium tracking-wide text-fg-muted uppercase">
            Dönüşüm oranı
          </p>
          <p className="mt-1 text-[52px] leading-none font-semibold tracking-tight">
            {fmtPercent(m.conversionRate)}
          </p>
          <p className="mt-2 text-[13px] text-fg-muted">
            Karara bağlanan {m.customers + m.lost} firmanın {m.customers} tanesi müşteri oldu.
            Ortalama bir müşteri için {visitsPerCustomer.toFixed(1)} ziyaret gerekti.
          </p>
        </section>

        {/* ---- stat row ---- */}
        <div className="grid grid-cols-2 gap-3 rounded-card border border-border bg-bg-elevated p-4 sm:grid-cols-3 lg:grid-cols-6">
          <Stat label="Toplam ziyaret" value={snapshot.visits.length} />
          <Stat label="Bu hafta" value={m.visitsThisWeek} hint={`geçen hafta ${m.visitsLastWeek}`} />
          <Stat label="Ort. ziyaret puanı" value={avgScore.toFixed(1)} hint="10 üzerinden" />
          <Stat label="Ort. kapanma ihtimali" value={`%${Math.round(avgProbability)}`} />
          <Stat label="Ort. ziyaret süresi" value={fmtDuration(avgDuration)} />
          <Stat label="Kazanılan MRR" value={fmtMoney(m.wonValue, true)} />
        </div>

        {/* ---- charts ---- */}
        <div className="grid gap-4 xl:grid-cols-2">
          <ChartCard
            title="Haftalık ziyaret temposu"
            subtitle="Planladığın ile gerçekleştirdiğin"
            rowLabel="Hafta"
            labelKey="label"
            rows={trend}
            series={[
              { key: "planned", label: "Planlanan", color: "var(--chart-2)" },
              { key: "visits", label: "Yapılan", color: "var(--chart-1)" },
            ]}
            height={230}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend} margin={{ top: 8, right: 4, bottom: 0, left: -22 }} barGap={2}>
                <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
                <XAxis dataKey="label" {...axisProps} />
                <YAxis allowDecimals={false} {...axisProps} />
                <Tooltip cursor={{ fill: "var(--bg-hover)" }} content={<ChartTooltip />} />
                <Bar
                  dataKey="planned"
                  name="Planlanan"
                  fill="var(--chart-2)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                />
                <Bar
                  dataKey="visits"
                  name="Yapılan"
                  fill="var(--chart-1)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Ziyaret kalitesi"
            subtitle="Haftalık ortalama ziyaret puanı (10 üzerinden)"
            rowLabel="Hafta"
            labelKey="label"
            rows={trend}
            series={[{ key: "score", label: "Ortalama puan", color: "var(--chart-1)" }]}
            height={230}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 8, right: 12, bottom: 0, left: -22 }}>
                <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
                <XAxis dataKey="label" {...axisProps} />
                <YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} {...axisProps} />
                <Tooltip cursor={{ stroke: "var(--chart-grid)" }} content={<ChartTooltip />} />
                <Line
                  type="monotone"
                  dataKey="score"
                  name="Ortalama puan"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  dot={{ r: 4, fill: "var(--chart-1)", stroke: "var(--bg-elevated)", strokeWidth: 2 }}
                  activeDot={{ r: 5, stroke: "var(--bg-elevated)", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Satış hunisi"
            subtitle="Aşama başına firma sayısı — koyulaştıkça kapanmaya yakın"
            rowLabel="Aşama"
            labelKey="stage"
            rows={funnel}
            series={[{ key: "count", label: "Firma", color: "var(--ordinal-4)" }]}
            height={230}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={funnel}
                layout="vertical"
                margin={{ top: 4, right: 32, bottom: 0, left: 4 }}
              >
                <CartesianGrid horizontal={false} stroke="var(--chart-grid)" />
                <XAxis type="number" allowDecimals={false} hide />
                <YAxis type="category" dataKey="stage" width={104} {...axisProps} />
                <Tooltip cursor={{ fill: "var(--bg-hover)" }} content={<ChartTooltip />} />
                <Bar dataKey="count" name="Firma" radius={[0, 4, 4, 0]} maxBarSize={24}>
                  {funnel.map((_, i) => (
                    <Cell key={i} fill={ORDINAL[i]} />
                  ))}
                  <LabelList
                    dataKey="count"
                    position="right"
                    offset={8}
                    style={{ fill: "var(--fg-muted)", fontSize: 11 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Sektör dağılımı"
            subtitle="En çok firma bulunan 8 sektör"
            rowLabel="Sektör"
            labelKey="sector"
            rows={sectors}
            series={[
              { key: "total", label: "Firma", color: "var(--chart-1)" },
              { key: "customers", label: "Müşteri", color: "var(--chart-2)" },
            ]}
            height={260}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sectors}
                layout="vertical"
                margin={{ top: 4, right: 32, bottom: 0, left: 4 }}
                barGap={2}
              >
                <CartesianGrid horizontal={false} stroke="var(--chart-grid)" />
                <XAxis type="number" allowDecimals={false} hide />
                <YAxis type="category" dataKey="sector" width={80} {...axisProps} />
                <Tooltip cursor={{ fill: "var(--bg-hover)" }} content={<ChartTooltip />} />
                <Bar
                  dataKey="total"
                  name="Firma"
                  fill="var(--chart-1)"
                  radius={[0, 4, 4, 0]}
                  maxBarSize={14}
                >
                  <LabelList
                    dataKey="total"
                    position="right"
                    offset={8}
                    style={{ fill: "var(--fg-muted)", fontSize: 11 }}
                  />
                </Bar>
                <Bar
                  dataKey="customers"
                  name="Müşteri"
                  fill="var(--chart-2)"
                  radius={[0, 4, 4, 0]}
                  maxBarSize={14}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Ziyaret puanı dağılımı"
            subtitle="Ziyaretlerin nasıl geçtiğinin dürüst fotoğrafı"
            rowLabel="Puan"
            labelKey="score"
            rows={scoreDist}
            series={[{ key: "count", label: "Ziyaret", color: "var(--chart-1)" }]}
            height={200}
            className="xl:col-span-2"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreDist} margin={{ top: 16, right: 4, bottom: 0, left: -22 }}>
                <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
                <XAxis dataKey="score" {...axisProps} />
                <YAxis allowDecimals={false} {...axisProps} />
                <Tooltip cursor={{ fill: "var(--bg-hover)" }} content={<ChartTooltip />} />
                <Bar
                  dataKey="count"
                  name="Ziyaret"
                  fill="var(--chart-1)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                >
                  <LabelList
                    dataKey="count"
                    position="top"
                    offset={6}
                    style={{ fill: "var(--fg-muted)", fontSize: 11 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </PageBody>
    </Page>
  );
}
