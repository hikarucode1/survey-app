"use client" // チャートはクライアントコンポーネントである必要があります

import { BarChart, DonutChart } from "@tremor/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// このデータは実際にはDBから集計して作成します
const chartData_q1 = [
  { name: '大変満足', value: 82 },
  { name: '満足', value: 123 },
  { name: '普通', value: 45 },
  { name: '不満', value: 12 },
  { name: '大変不満', value: 5 },
];

const chartData_q2 = [
  { name: "機能A", '回答数': 189 },
  { name: "機能B", '回答数': 98 },
  { name: "機能C", '回答数': 210 },
  { name: "機能D", '回答数': 56 },
];


export default function SurveyResultsPage() {
    return (
        <div className="p-4 md:p-8 space-y-6">
            <div className="text-center">
                <h1 className="text-2xl font-bold">「サービス満足度調査」の回答結果</h1>
                <p className="text-muted-foreground">総回答数: 267件</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Q1: 当社のサービスを総合的に評価してください。</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {/* 円グラフ */}
                        <DonutChart
                            data={chartData_q1}
                            category="value"
                            index="name"
                            colors={["cyan", "sky", "blue", "indigo", "violet"]}
                        />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Q2: どの機能が特に役立ちましたか？</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {/* 棒グラフ */}
                        <BarChart
                            data={chartData_q2}
                            index="name"
                            categories={["回答数"]}
                            colors={["blue"]}
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}