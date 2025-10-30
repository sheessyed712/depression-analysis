'use client';

import type { AnalysisResult } from '@/lib/types';
import { format } from 'date-fns';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Mic, FileText, Image as ImageIcon, Video, Calendar, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface HistoryListProps {
  data: AnalysisResult[];
}

const getCategoryVariant = (category: string): "default" | "secondary" | "destructive" | "outline" => {
  switch (category) {
    case 'Severe': return 'destructive';
    case 'Moderate': return 'default';
    case 'Mild': return 'secondary';
    default: return 'outline';
  }
};

const getIcon = (contentType: string) => {
    switch (contentType) {
        case 'text': return <FileText className="h-4 w-4" />;
        case 'audio': return <Mic className="h-4 w-4" />;
        case 'image': return <ImageIcon className="h-4 w-4" />;
        case 'video': return <Video className="h-4 w-4" />;
        default: return <FileText className="h-4 w-4" />;
    }
};

const getScoreColor = (score: number) => {
  if (score > 80) return 'text-red-500 dark:text-red-400';
  if (score > 60) return 'text-amber-500 dark:text-amber-400';
  return 'text-green-500 dark:text-green-400';
};

export function HistoryList({ data }: HistoryListProps) {
  if (data.length === 0) {
    return (
      <Card className="border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50">
        <CardContent className="flex flex-col items-center justify-center h-48 text-center p-6">
          <div className="rounded-full bg-slate-100 dark:bg-slate-800 p-3 mb-4">
            <Calendar className="h-6 w-6 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-1">No history yet</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
            Your analysis history will appear here once you start analyzing content.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {data.map(item => (
        <Card key={item.id} className="overflow-hidden border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow duration-200">
          <Accordion type="single" collapsible className="w-full border-0">
            <AccordionItem value={item.id} className="border-0">
              <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                <div className="flex w-full items-center justify-between pr-4">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-md ${
                      item.contentType === 'text' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' :
                      item.contentType === 'audio' ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' :
                      item.contentType === 'image' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400' :
                      'bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'
                    }`}>
                      {getIcon(item.contentType)}
                    </div>
                    <div>
                      <div className="font-semibold text-left text-slate-900 dark:text-slate-100">
                        Analysis from {format(item.createdAt.toDate(), 'MMMM d, yyyy')}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                        <TrendingUp className="h-3 w-3" />
                        <span className={getScoreColor(item.score)}>
                          Score: {Math.round(item.score)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Badge variant={getCategoryVariant(item.category)} className="ml-2">
                    {item.category}
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4 pt-0">
                <div className="space-y-4 p-2">
                  <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
                    <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
                      <div className="h-4 w-4 rounded-full bg-blue-500"></div>
                      Explanation
                    </h4>
                    <p className="text-slate-700 dark:text-slate-300">{item.explanation}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
                    <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
                      <div className="h-4 w-4 rounded-full bg-green-500"></div>
                      Recommendation
                    </h4>
                    <p className="text-slate-700 dark:text-slate-300">{item.recommendation}</p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Card>
      ))}
    </div>
  );
}