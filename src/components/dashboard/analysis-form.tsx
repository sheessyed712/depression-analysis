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
import { Loader2, Mic, FileText, Image as ImageIcon, Video, Upload } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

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

  const getTabIcon = (type: ContentType) => {
    switch (type) {
      case 'text': return <FileText className="h-4 w-4" />;
      case 'audio': return <Mic className="h-4 w-4" />;
      case 'image': return <ImageIcon className="h-4 w-4" />;
      case 'video': return <Video className="h-4 w-4" />;
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-lg border-0 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
      <CardHeader className="pb-4">
        <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Content Analysis
        </CardTitle>
        <CardDescription>
          Submit your content for analysis and receive personalized insights
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs defaultValue={activeTab} onValueChange={(value) => setActiveTab(value as ContentType)} className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-6 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                {(['text', 'audio', 'image', 'video'] as ContentType[]).map(type => (
                  <TabsTrigger 
                    key={type} 
                    value={type} 
                    className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:shadow-sm transition-all duration-200"
                  >
                    {getTabIcon(type)}
                    <span className="hidden sm:inline ml-2 capitalize">{type}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
              
              <TabsContent value="text" forceMount className="mt-0">
                <FormField
                  control={form.control}
                  name="text"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">Your text content</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Paste a social media post, journal entry, or any text here..."
                          rows={8}
                          className="resize-none border-slate-200 dark:border-slate-700 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500/20 dark:focus:ring-blue-400/20"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              {(['audio', 'image', 'video'] as ContentType[]).map(type => (
                <TabsContent key={type} value={type} forceMount={activeTab === type} className="mt-0">
                  <FormField
                    control={form.control}
                    name="file"
                    render={({ field: { onChange, value, ...rest } }) => (
                      <FormItem>
                        <FormLabel className="text-base font-medium">Upload your {type} file</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type="file"
                              accept={fileInputAccept[type]}
                              onChange={(e) => handleFileChange(e, { onChange })}
                              className="border-slate-200 dark:border-slate-700 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500/20 dark:focus:ring-blue-400/20 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 dark:file:bg-blue-900/20 dark:file:text-blue-300 hover:file:bg-blue-100 dark:hover:file:bg-blue-900/30"
                              {...rest}
                            />
                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                              <Upload className="h-4 w-4 text-slate-400" />
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </TabsContent>
              ))}
            </Tabs>
            
            <Button 
              type="submit" 
              disabled={loading} 
              className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Analyze Content
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}