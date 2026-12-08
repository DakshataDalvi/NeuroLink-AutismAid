import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const chartColors = ["#22c55e", "#f59e0b", "#ef4444", "#3b82f6", "#8b5cf6"];

interface ChartCardProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export const ChartCard = ({ title, description, children }: ChartCardProps) => (
  <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
    <CardHeader>
      <CardTitle className="text-lg">{title}</CardTitle>
      {description && <CardDescription>{description}</CardDescription>}
    </CardHeader>
    <CardContent>
      <div className="h-72 w-full">{children}</div>
    </CardContent>
  </Card>
);

export const RiskPieChart = ({ data }: { data: Array<{ name: string; value: number }> }) => (
  <ResponsiveContainer width="100%" height="100%">
    <PieChart>
      <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={4}>
        {data.map((entry, index) => (
          <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
        ))}
      </Pie>
      <Tooltip />
    </PieChart>
  </ResponsiveContainer>
);

export const AgeGroupBarChart = ({ data }: { data: Array<{ name: string; screenings: number }> }) => (
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={data}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey="name" />
      <YAxis allowDecimals={false} />
      <Tooltip />
      <Bar dataKey="screenings" fill="#3b82f6" radius={[6, 6, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
);

export const DailyScreeningsLineChart = ({ data }: { data: Array<{ date: string; screenings: number }> }) => (
  <ResponsiveContainer width="100%" height="100%">
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey="date" />
      <YAxis allowDecimals={false} />
      <Tooltip />
      <Line type="monotone" dataKey="screenings" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 3 }} />
    </LineChart>
  </ResponsiveContainer>
);

export const ScoreProgressLineChart = ({ data }: { data: Array<{ label: string; date: string; score: number }> }) => (
  <ResponsiveContainer width="100%" height="100%">
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey="label" tick={{ fontSize: 12 }} />
      <YAxis domain={[0, 10]} allowDecimals={false} />
      <Tooltip labelFormatter={(_, payload) => payload?.[0]?.payload?.date || ""} />
      <Line type="monotone" dataKey="score" stroke="#0f766e" strokeWidth={3} dot={{ r: 4 }} />
    </LineChart>
  </ResponsiveContainer>
);
