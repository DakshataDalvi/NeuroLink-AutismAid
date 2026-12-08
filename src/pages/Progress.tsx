import { CalendarDays, ClipboardCheck, LineChart as LineChartIcon, TrendingDown, TrendingUp } from "lucide-react";
import type { ElementType } from "react";
import { Link } from "react-router-dom";
import { ChartCard, ScoreProgressLineChart } from "@/components/analytics/ScreeningCharts";
import LayoutShell from "@/components/LayoutShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  average,
  getAllScreenings,
  getProgressData,
  getRecentScreenings,
  readLocalScreenings,
  roundOne,
} from "@/lib/screeningAnalytics";

const ProgressStat = ({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  icon: ElementType;
}) => (
  <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
    <CardContent className="flex items-center justify-between gap-4 p-5">
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
      </div>
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
        <Icon className="h-5 w-5" />
      </div>
    </CardContent>
  </Card>
);

const Progress = () => {
  const localRecords = readLocalScreenings();
  const fallbackRecords = getAllScreenings().slice(-8);
  const records = localRecords.length ? localRecords : fallbackRecords;
  const scores = records.map((record) => record.score);
  const lastScreening = getRecentScreenings(records, 1)[0];
  const latestScore = records[records.length - 1]?.score || 0;
  const firstScore = records[0]?.score || 0;
  const trend = records.length > 1 ? firstScore - latestScore : 0;

  return (
    <LayoutShell title="Progress Tracking" bgClass="bg-background">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Screening Progress</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {localRecords.length
                ? "Showing screening results saved in this browser."
                : "Showing demo trend data until multiple local screenings are saved."}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild variant="outline">
              <Link to="/dashboard">Dashboard</Link>
            </Button>
            <Button asChild>
              <Link to="/screening">New Screening</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ProgressStat title="Previous Scores" value={records.length} icon={ClipboardCheck} />
          <ProgressStat title="Average Score" value={roundOne(average(scores))} icon={LineChartIcon} />
          <ProgressStat title="Last Screening Date" value={lastScreening?.date || "None"} icon={CalendarDays} />
          <ProgressStat
            title="Score Change"
            value={trend === 0 ? "No change" : trend > 0 ? `${trend} lower` : `${Math.abs(trend)} higher`}
            icon={trend >= 0 ? TrendingDown : TrendingUp}
          />
        </div>

        <ChartCard title="Improvement Graph" description="Lower scores over time can indicate fewer selected risk-associated responses">
          <ScoreProgressLineChart data={getProgressData(records)} />
        </ChartCard>

        <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg">Previous Scores</CardTitle>
            <CardDescription>All saved screening scores used for the progress graph.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {records.map((record, index) => (
              <div
                key={`${record.date}-${index}`}
                className="flex flex-col gap-2 rounded-lg border bg-white/70 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-foreground">Screening {index + 1}</p>
                  <p className="text-sm text-muted-foreground">
                    {record.date} - Age {record.age} - {record.risk}
                  </p>
                </div>
                <div className="text-2xl font-bold text-primary">{record.score}/10</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </LayoutShell>
  );
};

export default Progress;
