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
import { Mic, FileText, Image as ImageIcon, Video } from 'lucide-react';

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

export function HistoryList({ data }: HistoryListProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-24 items-center justify-center text-muted-foreground">
        No history to display.
      </div>
    );
  }

  return (
    <Accordion type="single" collapsible className="w-full">
      {data.map(item => (
        <AccordionItem value={item.id} key={item.id}>
          <AccordionTrigger>
            <div className="flex w-full items-center justify-between pr-4">
              <div className="flex items-center gap-4">
                 <div className="p-2 bg-muted rounded-md text-muted-foreground">
                    {getIcon(item.contentType)}
                 </div>
                 <div>
                    <div className="font-semibold text-left">
                        Analysis from {format(item.createdAt.toDate(), 'MMMM d, yyyy')}
                    </div>
                    <div className="text-sm text-muted-foreground text-left">
                        Score: {Math.round(item.score)}
                    </div>
                 </div>
              </div>
              <Badge variant={getCategoryVariant(item.category)}>{item.category}</Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4 p-2">
                <div>
                    <h4 className="font-semibold">Explanation</h4>
                    <p className="text-muted-foreground">{item.explanation}</p>
                </div>
                <div>
                    <h4 className="font-semibold">Recommendation</h4>
                    <p className="text-muted-foreground">{item.recommendation}</p>
                </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
