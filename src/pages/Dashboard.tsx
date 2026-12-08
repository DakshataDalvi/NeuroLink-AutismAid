import { Activity, CalendarDays, Gauge, TrendingDown, TrendingUp, Users } from "lucide-react";
import type { ElementType } from "react";
import { Link } from "react-router-dom";
import {
  AgeGroupBarChart,
  ChartCard,
  DailyScreeningsLineChart,
  RiskPieChart,
} from "@/components/analytics/ScreeningCharts";
import LayoutShell from "@/components/LayoutShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  average,
  getAgeGroups,
  getAllScreenings,
  getDailyScreenings,
  getMonthlyScreenings,
  getMostCommonRisk,
  getRecentScreenings,
  getRiskCounts,
  roundOne,
} from "@/lib/screeningAnalytics";

const StatCard = ({
  title,
  value,
  icon: Icon,
  tone = "primary",
}: {
  title: string;
  value: string | number;
  icon: ElementType;
  tone?: "primary" | "green" | "amber" | "red";
}) => {
  const tones = {
    primary: "bg-primary/15 text-primary",
    green: "bg-green-100 text-green-700",
    amber: "bg-amber-100 text-amber-700",
    red: "bg-red-100 text-red-700",
  };

  return (
    <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
      <CardContent className="flex items-center justify-between gap-4 p-5">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
};

const Dashboard = () => {
  const records = getAllScreenings();
  const scores = records.map((record) => record.score);
  const ages = records.map((record) => record.age);
  const riskCounts = getRiskCounts(records);
  const lowCount = riskCounts.find((item) => item.risk === "Low Risk")?.value || 0;
  const moderateCount = riskCounts.find((item) => item.risk === "Moderate Risk")?.value || 0;
  const highCount = riskCounts.find((item) => item.risk === "High Risk")?.value || 0;
  const monthlyScreenings = getMonthlyScreenings(records);
  const latestMonthlyScreening = monthlyScreenings[monthlyScreenings.length - 1];
  const recentScreenings = getRecentScreenings(records);

  return (
    <LayoutShell title="Analytics Dashboard" bgClass="bg-background">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Screening Analytics</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Uses demo records plus screening history saved in this browser.
            </p>
          </div>
          <Button asChild>
            <Link to="/progress">View Progress</Link>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard title="Total Screenings" value={records.length} icon={Users} />
          <StatCard title="Average Score" value={roundOne(average(scores))} icon={Gauge} />
          <StatCard title="Low Risk Count" value={lowCount} icon={Activity} tone="green" />
          <StatCard title="Moderate Risk Count" value={moderateCount} icon={Activity} tone="amber" />
          <StatCard title="High Risk Count" value={highCount} icon={Activity} tone="red" />
          <StatCard title="Average Age" value={roundOne(average(ages))} icon={CalendarDays} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Highest Score" value={Math.max(...scores)} icon={TrendingUp} tone="red" />
          <StatCard title="Lowest Score" value={Math.min(...scores)} icon={TrendingDown} tone="green" />
          <StatCard title="Most Common Risk" value={getMostCommonRisk(records)} icon={Activity} tone="amber" />
          <StatCard
            title="Monthly Screenings"
            value={latestMonthlyScreening?.screenings || 0}
            icon={CalendarDays}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard title="Risk Distribution" description="Low, moderate, and high risk counts">
            <RiskPieChart data={riskCounts} />
          </ChartCard>
          <ChartCard title="Age Groups" description="Screenings grouped by child age">
            <AgeGroupBarChart data={getAgeGroups(records)} />
          </ChartCard>
        </div>

        <ChartCard title="Daily Screenings" description="Screening volume over time">
          <DailyScreeningsLineChart data={getDailyScreenings(records)} />
        </ChartCard>

        <Card className="bg-white/85 shadow-soft backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg">Recent Screenings</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="py-3 pr-4 font-semibold">Date</th>
                  <th className="py-3 pr-4 font-semibold">Age</th>
                  <th className="py-3 pr-4 font-semibold">Gender</th>
                  <th className="py-3 pr-4 font-semibold">Score</th>
                  <th className="py-3 pr-4 font-semibold">Risk</th>
                </tr>
              </thead>
              <tbody>
                {recentScreenings.map((record, index) => (
                  <tr key={`${record.date}-${index}`} className="border-b last:border-0">
                    <td className="py-3 pr-4">{record.date}</td>
                    <td className="py-3 pr-4">{record.age}</td>
                    <td className="py-3 pr-4">{record.gender}</td>
                    <td className="py-3 pr-4 font-semibold">{record.score}/10</td>
                    <td className="py-3 pr-4">{record.risk}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </LayoutShell>
  );
};

export default Dashboard;
