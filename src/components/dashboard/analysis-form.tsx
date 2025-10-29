
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useUser, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { analyzeUserContent } from '@/ai/flows/analyze-user-content';
import { saveAnalysisResult } from '@/lib/firestore';
import { useRouter } from 'next/navigation';
import { Loader2, Mic, FileText, Image as ImageIcon, Video } from 'lucide-react';

type ContentType = 'text' | 'audio' | 'image' | 'video';

const formSchema = z.object({
  text: z.string().optional(),
  file: z.any().optional(),
});

export function AnalysisForm() {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<ContentType>('text');
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: '',
      file: undefined,
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, field: any) => {
    if (event.target.files && event.target.files.length > 0) {
      field.onChange(event.target.files[0]);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (isUserLoading) {
      toast({ variant: 'destructive', title: 'Please wait for user authentication to complete.' });
      return;
    }
    if (!user) {
      toast({ variant: 'destructive', title: 'You must be logged in.' });
      return;
    }
    setLoading(true);

    try {
      let content: string;
      let originalContent: string;
      const contentType = activeTab;

      if (contentType === 'text') {
        if (!values.text || values.text.trim().length === 0) {
          form.setError('text', { type: 'manual', message: 'Text content cannot be empty.' });
          setLoading(false);
          return;
        }
        content = values.text;
        originalContent = content;
      } else {
        const file = values.file as File;
        if (!file) {
          form.setError('file', { type: 'manual', message: 'Please select a file.' });
          setLoading(false);
          return;
        }

        content = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = (error) => reject(error);
          reader.readAsDataURL(file);
        });
        originalContent = file.name; // For now, just store the filename for non-text
      }

      const analysisResult = await analyzeUserContent({ contentType, content });
      await saveAnalysisResult(db, user.uid, { ...analysisResult, contentType, content: originalContent });

      toast({
        title: 'Analysis Complete',
        description: 'Your results are ready on the dashboard.',
      });
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: error.message || 'An unknown error occurred.',
      });
    } finally {
      setLoading(false);
    }
  }

  const fileInputAccept: Record<ContentType, string> = {
    text: '',
    audio: 'audio/*',
    image: 'image/*',
    video: 'video/*',
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Tabs defaultValue={activeTab} onValueChange={(value) => setActiveTab(value as ContentType)} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="text"><FileText className="mr-2 h-4 w-4" />Text</TabsTrigger>
            <TabsTrigger value="audio"><Mic className="mr-2 h-4 w-4" />Audio</TabsTrigger>
            <TabsTrigger value="image"><ImageIcon className="mr-2 h-4 w-4" />Image</TabsTrigger>
            <TabsTrigger value="video"><Video className="mr-2 h-4 w-4" />Video</TabsTrigger>
          </TabsList>
          
          <TabsContent value="text" forceMount>
            <FormField
              control={form.control}
              name="text"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your text content</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Paste a social media post, journal entry, or any text here..."
                      rows={8}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>

          {(['audio', 'image', 'video'] as ContentType[]).map(type => (
            <TabsContent key={type} value={type} forceMount={activeTab === type}>
              <FormField
                control={form.control}
                name="file"
                render={({ field: { onChange, value, ...rest } }) => (
                  <FormItem>
                    <FormLabel>Upload your {type} file</FormLabel>
                    <FormControl>
                      <Input
                        type="file"
                        accept={fileInputAccept[type]}
                        onChange={(e) => handleFileChange(e, { onChange })}
                        {...rest}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
          ))}
        </Tabs>
        
        <Button type="submit" disabled={loading} className="w-full sm:w-auto">
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Analyze Content
        </Button>
      </form>
    </Form>
  );
}
