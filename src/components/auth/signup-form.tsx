'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, type AuthError } from 'firebase/auth';
import { useAuth, useFirestore } from '@/firebase';
import { createUserProfile } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Eye, EyeOff, AlertCircle, Check, X } from 'lucide-react';
import Link from 'next/link';

const passwordRequirements = [
  { regex: /.{8,}/, text: "At least 8 characters" },
  { regex: /[A-Z]/, text: "At least one uppercase letter" },
  { regex: /[a-z]/, text: "At least one lowercase letter" },
  { regex: /[0-9]/, text: "At least one number" },
];

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string()
    .min(8, { message: 'Password must be at least 8 characters.' })
    .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter.' })
    .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter.' })
    .regex(/[0-9]/, { message: 'Password must contain at least one number.' }),
  confirmPassword: z.string(),
  agreeToTerms: z.boolean().refine(val => val === true, {
    message: "You must agree to the terms and conditions",
  }),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export function SignupForm() {
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const db = useFirestore();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      agreeToTerms: false,
    },
  });

  const password = form.watch('password');
  const passwordValidation = passwordRequirements.map(req => ({
    ...req,
    met: req.regex.test(password),
  }));

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!auth) return;
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      await createUserProfile(db, userCredential.user, values.name);
      toast({
        title: 'Account Created!',
        description: "Welcome! We're redirecting you to complete your profile.",
      });
      router.push('/consent');
    } catch (error: any) {
      console.error('Signup error:', error);
      const authError = error as AuthError;
      
      if (authError.code === 'auth/email-already-in-use') {
        form.setError('email', {
          type: 'manual',
          message: 'This email is already registered. Please log in instead.',
        });
      } else if (authError.code === 'auth/weak-password') {
        form.setError('password', {
          type: 'manual',
          message: 'Password is too weak. Please choose a stronger password.',
        });
      } else if (authError.code === 'auth/invalid-email') {
        form.setError('email', {
          type: 'manual',
          message: 'Invalid email address format.',
        });
      } else if (authError.code === 'auth/network-request-failed') {
        toast({
          variant: 'destructive',
          title: 'Network Error',
          description: 'Please check your internet connection and try again.',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Sign Up Failed',
          description: authError.message || 'An error occurred during sign up.',
        });
      }
    } finally {
      setLoading(false);
    }
  }
  
  async function handleGoogleSignIn() {
    if (!auth) return;
    setGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const userCredential = await signInWithPopup(auth, provider);
      await createUserProfile(db, userCredential.user, userCredential.user.displayName || 'New User');
      toast({
        title: 'Account Created!',
        description: "Welcome! We're redirecting you to complete your profile.",
      });
      router.push('/consent');
    } catch (error: any) {
      console.error('Google sign-in error:', error);
      let errorMessage = 'An error occurred during Google sign-in.';
      
      if (error.code === 'auth/popup-closed-by-user') {
        errorMessage = 'Sign-in popup was closed before completion.';
      } else if (error.code === 'auth/popup-blocked') {
        errorMessage = 'Sign-in popup was blocked by your browser.';
      } else if (error.code === 'auth/cancelled-popup-request') {
        errorMessage = 'Sign-in was cancelled.';
      }
      
      toast({
        variant: 'destructive',
        title: 'Google Sign-In Failed',
        description: errorMessage,
      });
    } finally {
      setGoogleLoading(false);
    }
  }
  
  const GoogleIcon = (props: any) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.3 1.84-4.32 1.84-3.6 0-6.5-2.95-6.5-6.5s2.9-6.5 6.5-6.5c1.98 0 3.36.73 4.4 1.68l2.52-2.42C17.64 1.95 15.3 1 12.48 1 7.02 1 3 5.02 3 9.5s4.02 8.5 9.48 8.5c2.9 0 5.1-1 6.7-2.6 1.65-1.65 2.34-3.9 2.34-6.2v-1.12h-9.9z" />
    </svg>
  );

  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Create an account</h1>
        <p className="text-sm text-muted-foreground">
          Enter your information to get started
        </p>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="John Doe" 
                    {...field} 
                    className="transition-all duration-200 focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="name@example.com" 
                    {...field}
                    className="transition-all duration-200 focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  />
                </FormControl>
                <FormMessage>
                  {form.formState.errors.email?.message === 'This email is already registered. Please log in instead.' && (
                    <span className="flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      This email is already registered. Please{' '}
                      <Button variant="link" asChild className="p-0 h-auto ml-1">
                        <Link href="/login">log in</Link>
                      </Button>
                      {' '}instead.
                    </span>
                  )}
                </FormMessage>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••" 
                      {...field}
                      className="transition-all duration-200 focus:ring-2 focus:ring-primary focus:ring-offset-2 pr-10"
                      onFocus={() => setPasswordFocused(true)}
                      onBlur={() => setPasswordFocused(false)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </FormControl>
                {passwordFocused && (
                  <div className="mt-2 space-y-1">
                    <p className="text-xs text-muted-foreground">Password must contain:</p>
                    <ul className="space-y-1">
                      {passwordValidation.map((req, index) => (
                        <li key={index} className="flex items-center text-xs">
                          {req.met ? (
                            <Check className="h-3 w-3 mr-1 text-green-500" />
                          ) : (
                            <X className="h-3 w-3 mr-1 text-red-500" />
                          )}
                          <span className={req.met ? "text-green-600" : "text-red-600"}>
                            {req.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input 
                      type={showConfirmPassword ? "text" : "password"} 
                      placeholder="••••••••" 
                      {...field}
                      className="transition-all duration-200 focus:ring-2 focus:ring-primary focus:ring-offset-2 pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="agreeToTerms"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-2 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormLabel className="text-sm font-normal cursor-pointer leading-5">
                  I agree to the{' '}
                  <Button variant="link" asChild className="p-0 h-auto font-normal">
                    <Link href="/terms">Terms of Service</Link>
                  </Button>
                  {' '}and{' '}
                  <Button variant="link" asChild className="p-0 h-auto font-normal">
                    <Link href="/privacy">Privacy Policy</Link>
                  </Button>
                </FormLabel>
              </FormItem>
            )}
          />
          
          <Button 
            type="submit" 
            className="w-full transition-all duration-200" 
            disabled={loading || !auth}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Account
          </Button>
        </form>
      </Form>
      
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Or continue with
          </span>
        </div>
      </div>
      
      <Button 
        variant="outline" 
        className="w-full transition-all duration-200 hover:bg-slate-50" 
        onClick={handleGoogleSignIn} 
        disabled={googleLoading || !auth}
      >
        {googleLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <GoogleIcon className="mr-2 h-4 w-4" />
        )}
        Google
      </Button>
      
      <div className="text-center text-sm">
        Already have an account?{' '}
        <Button variant="link" asChild className="px-0 h-auto font-normal">
          <Link href="/login">Log in</Link>
        </Button>
      </div>
    </div>
  );
}