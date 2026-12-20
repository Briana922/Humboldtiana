"use client";

import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const INK = "#5b6260";
const GRID = "#e2ddd0";
const tooltip = { contentStyle: { borderRadius: 8, border: "1px solid #e2ddd0", fontSize: 12 } };

export function StatusChart({ data }: { data: { label: string; count: number; status: string }[] }) {
  const color = (s: string) => (s === "PUBLISHED" ? "#22482e" : s === "REJECTED" ? "#9b3326" : s.includes("REVISION") ? "#a8863a" : "#558a63");
  return (
    <ResponsiveContainer width="100%" height={Math.max(220, data.length * 34)}>
      <BarChart data={data} layout="vertical" margin={{ left: 10, right: 24 }}>
        <CartesianGrid stroke={GRID} horizontal={false} />
        <XAxis type="number" allowDecimals={false} tick={{ fill: INK, fontSize: 12 }} />
        <YAxis type="category" dataKey="label" width={150} tick={{ fill: INK, fontSize: 12 }} />
        <Tooltip {...tooltip} formatter={(v) => [v, "Manuscritos"]} />
        <Bar dataKey="count" radius={[0, 4, 4, 0]}>{data.map((d) => <Cell key={d.status} fill={color(d.status)} />)}</Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function MonthlyChart({ data }: { data: { month: string; envíos: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ left: -10, right: 16, top: 8 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="month" tick={{ fill: INK, fontSize: 11 }} />
        <YAxis allowDecimals={false} tick={{ fill: INK, fontSize: 12 }} />
        <Tooltip {...tooltip} />
        <Line type="monotone" dataKey="envíos" stroke="#22482e" strokeWidth={2.5} dot={{ r: 3, fill: "#a8863a" }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function DisciplineChart({ data }: { data: { discipline: string; artículos: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(220, data.length * 28)}>
      <BarChart data={data} layout="vertical" margin={{ left: 10, right: 24 }}>
        <CartesianGrid stroke={GRID} horizontal={false} />
        <XAxis type="number" allowDecimals={false} tick={{ fill: INK, fontSize: 12 }} />
        <YAxis type="category" dataKey="discipline" width={150} tick={{ fill: INK, fontSize: 12 }} />
        <Tooltip {...tooltip} />
        <Bar dataKey="artículos" fill="#558a63" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
