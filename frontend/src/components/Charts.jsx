import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from "recharts";
import { Card } from "./ui";
import { useTheme } from "../context/ThemeContext";

const COLORS = ["#cac5fe", "#60a5fa", "#34d399", "#fbbf24", "#f87171", "#a78bfa"];
const COLORS_LIGHT = ["#5b4fd6", "#2563eb", "#059669", "#d97706", "#dc2626", "#7c3aed"];
const palette = (isDark) => ({
  axis: isDark ? "#9ca3af" : "#5a6180",
  grid: isDark ? "#2a2a2e" : "#dfe2ec",
  brand: isDark ? "#cac5fe" : "#5b4fd6",
  cursor: isDark ? "#ffffff10" : "#00000008",
  tooltip: {
    contentStyle: {
      background: isDark ? "#1A1C20" : "#ffffff",
      border: `1px solid ${isDark ? "#2a2a2e" : "#dfe2ec"}`,
      borderRadius: 12,
      color: isDark ? "#fff" : "#111322",
    },
    itemStyle: { color: isDark ? "#fff" : "#111322" },
    labelStyle: { color: isDark ? "#9ca3af" : "#5a6180" },
  },
});

const ChartShell = ({ title, empty, children }) => (
  <Card>
    <h3 className="text-lg font-semibold text-fg mb-4">{title}</h3>
    {empty ? (
      <p className="text-muted text-sm h-[240px] flex items-center justify-center">No data yet.</p>
    ) : (
      <div className="h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    )}
  </Card>
);

const isEmpty = (data) => !data || data.length === 0 || data.every((d) => !d.value);

export const BarCard = ({ title, data }) => {
  const { isDark } = useTheme();
  const c = palette(isDark);
  return (
    <ChartShell title={title} empty={isEmpty(data)}>
      <BarChart data={data}>
        <CartesianGrid stroke={c.grid} vertical={false} />
        <XAxis dataKey="name" stroke={c.axis} fontSize={12} />
        <YAxis stroke={c.axis} fontSize={12} allowDecimals={false} width={32} />
        <Tooltip {...c.tooltip} cursor={{ fill: c.cursor }} />
        <Bar dataKey="value" fill={c.brand} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ChartShell>
  );
};

export const PieCard = ({ title, data }) => {
  const { isDark } = useTheme();
  const c = palette(isDark);
  return (
    <ChartShell title={title} empty={isEmpty(data)}>
      <PieChart>
        <Pie data={data.filter((d) => d.value)} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
          {data.filter((d) => d.value).map((_, i) => (
            <Cell key={i} fill={(isDark ? COLORS : COLORS_LIGHT)[i % COLORS.length]} stroke="none" />
          ))}
        </Pie>
        <Tooltip {...c.tooltip} />
        <Legend wrapperStyle={{ color: c.axis, fontSize: 12 }} />
      </PieChart>
    </ChartShell>
  );
};

export const LineCard = ({ title, data }) => {
  const { isDark } = useTheme();
  const c = palette(isDark);
  return (
    <ChartShell title={title} empty={isEmpty(data)}>
      <LineChart data={data}>
        <CartesianGrid stroke={c.grid} vertical={false} />
        <XAxis dataKey="name" stroke={c.axis} fontSize={12} />
        <YAxis stroke={c.axis} fontSize={12} allowDecimals={false} width={32} />
        <Tooltip {...c.tooltip} />
        <Line type="monotone" dataKey="value" stroke={c.brand} strokeWidth={3} dot={{ fill: c.brand }} />
      </LineChart>
    </ChartShell>
  );
};
