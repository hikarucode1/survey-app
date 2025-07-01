import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";

// このデータは実際にはDBから取得します
const surveyData = {
  title: "サービス満足度調査",
  description: "今後のサービス向上のため、ご協力をお願いいたします。",
  questions: [
    { id: "q1", type: "single-choice", text: "当社のサービスを総合的に評価してください。", options: ["大変満足", "満足", "普通", "不満", "大変不満"] },
    { id: "q2", type: "multiple-choice", text: "どの機能が特に役立ちましたか？（複数選択可）", options: ["機能A", "機能B", "機能C", "機能D"] },
    { id: "q3", type: "text", text: "その他、ご意見やご要望があればご記入ください。" }
  ]
};

export default function AnswerSurveyPage() {
  return (
    <div className="p-4 md:p-8">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle>{surveyData.title}</CardTitle>
          <CardDescription>{surveyData.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* 質問をループで表示 */}
          {surveyData.questions.map((q, index) => (
            <div key={q.id} className="space-y-4">
              <Label className="font-bold text-base">質問{index + 1}: {q.text}</Label>
              
              {/* 質問形式に応じて表示を切り替える */}
              {q.type === 'single-choice' && (
                <RadioGroup>
                  {q.options?.map(opt => (
                    <div key={opt} className="flex items-center space-x-2">
                      <RadioGroupItem value={opt} id={`${q.id}-${opt}`} />
                      <Label htmlFor={`${q.id}-${opt}`}>{opt}</Label>
                    </div>
                  ))}
                </RadioGroup>
              )}

              {q.type === 'multiple-choice' && (
                <div className="space-y-2">
                  {q.options?.map(opt => (
                     <div key={opt} className="flex items-center space-x-2">
                        <Checkbox id={`${q.id}-${opt}`} />
                        <Label htmlFor={`${q.id}-${opt}`}>{opt}</Label>
                     </div>
                  ))}
                </div>
              )}
              
              {q.type === 'text' && (
                <Textarea placeholder="ご自由にご記入ください" />
              )}
            </div>
          ))}
        </CardContent>
        <CardFooter>
          <Button className="w-full">回答を送信する</Button>
        </CardFooter>
      </Card>
    </div>
  );
}