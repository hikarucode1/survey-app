import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Trash2 } from "lucide-react";

export default function CreateSurveyPage() {
  return (
    <div className="p-4 md:p-8">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle>アンケートを作成</CardTitle>
          <CardDescription>新しいアンケートのタイトルと質問を設定してください。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* アンケート全体の情報 */}
          <div className="space-y-2">
            <Label htmlFor="title">アンケートタイトル</Label>
            <Input id="title" placeholder="例: サービス満足度調査" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">説明</Label>
            <Textarea id="description" placeholder="アンケートの目的や回答方法について記入します。" />
          </div>

          {/* 質問項目 (この部分を動的に増減させる) */}
          <div className="space-y-4 border-t pt-6">
            <div className="flex justify-between items-center">
                <h3 className="font-semibold">質問1</h3>
                <Button variant="ghost" size="icon">
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="col-span-2 space-y-2">
                    <Label htmlFor="q1-text">質問文</Label>
                    <Input id="q1-text" placeholder="質問内容を記入" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="q1-type">質問形式</Label>
                    <Select>
                    <SelectTrigger id="q1-type">
                        <SelectValue placeholder="形式を選択" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="text">自由記述</SelectItem>
                        <SelectItem value="single-choice">単一選択</SelectItem>
                        <SelectItem value="multiple-choice">複数選択</SelectItem>
                    </SelectContent>
                    </Select>
                </div>
            </div>
          </div>
          
          <Button variant="outline">＋ 質問を追加</Button>

        </CardContent>
        <CardFooter>
          <Button className="w-full">アンケートを保存する</Button>
        </CardFooter>
      </Card>
    </div>
  );
}