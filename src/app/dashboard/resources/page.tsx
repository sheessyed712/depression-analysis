import { Card, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const resources = [
  {
    title: 'National Suicide Prevention Lifeline',
    description: 'Free and confidential support for people in distress, prevention and crisis resources for you or your loved ones.',
    link: 'https://suicidepreventionlifeline.org/',
  },
  {
    title: 'Crisis Text Line',
    description: 'Text HOME to 741741 from anywhere in the US, anytime, about any type of crisis.',
    link: 'https://www.crisistextline.org/',
  },
  {
    title: 'NAMI (National Alliance on Mental Illness)',
    description: 'The nation’s largest grassroots mental health organization dedicated to building better lives for the millions of Americans affected by mental illness.',
    link: 'https://www.nami.org/',
  },
  {
    title: 'Mental Health America (MHA)',
    description: 'The nation’s leading community-based nonprofit dedicated to addressing the needs of those living with mental illness and promoting the overall mental health of all.',
    link: 'https://www.mhanational.org/',
  },
  {
    title: 'The Trevor Project',
    description: 'The leading national organization providing crisis intervention and suicide prevention services to lesbian, gay, bisexual, transgender, queer & questioning (LGBTQ) young people under 25.',
    link: 'https://www.thetrevorproject.org/',
  },
  {
    title: 'BetterHelp',
    description: 'Online counseling & therapy with a licensed therapist. Get help with depression, anxiety, and more.',
    link: 'https://www.betterhelp.com/',
  },
];

export default function ResourcesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Helpful Resources</h1>
      <p className="text-muted-foreground">
        If you are in crisis or need someone to talk to, these resources can provide immediate help.
      </p>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {resources.map((resource) => (
          <Card key={resource.title}>
            <CardHeader>
              <CardTitle>{resource.title}</CardTitle>
              <CardDescription>{resource.description}</CardDescription>
            </CardHeader>
            <CardFooter>
              <Button asChild variant="secondary" className="w-full">
                <Link href={resource.link} target="_blank" rel="noopener noreferrer">
                  Visit Site <ArrowUpRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
