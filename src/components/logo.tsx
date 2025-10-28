import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <title>Mindful Insights Logo</title>
      <path d="M12 2a10 10 0 0 0-10 10c0 5 4.5 9 10 9s10-4 10-9a10 10 0 0 0-10-10z" />
      <path d="M12 12a5 5 0 0 1 5 5" />
      <path d="M12 7a5 5 0 0 0-5 5" />
    </svg>
  );
}
