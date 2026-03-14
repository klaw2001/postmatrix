"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface DataPoint {
  name: string;
  value: number;
}

const COLORS: Record<string, string> = {
  instagram: "#E1306C",
  facebook: "#1877F2",
  twitter: "#1DA1F2",
  linkedin: "#0A66C2",
  tiktok: "#010101",
};

const LABELS: Record<string, string> = {
  twitter: "X / Twitter",
};

interface PlatformChartProps {
  data: DataPoint[];
}

export function PlatformChart({ data }: PlatformChartProps) {
  const labeledData = data.map((d) => ({
    ...d,
    displayName: LABELS[d.name] ?? d.name.charAt(0).toUpperCase() + d.name.slice(1),
  }));

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="text-base">Platform Distribution</CardTitle>
        <CardDescription className="text-xs">Posts published per platform</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
            No published posts yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={labeledData}
                dataKey="value"
                nameKey="displayName"
                cx="50%"
                cy="50%"
                outerRadius={75}
                innerRadius={45}
                paddingAngle={3}
              >
                {labeledData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[entry.name] ?? "hsl(var(--primary))"}
                    opacity={0.9}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(value: number) => [`${value} posts`, ""]}
              />
              <Legend
                wrapperStyle={{ fontSize: "12px" }}
                iconType="circle"
                iconSize={8}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
