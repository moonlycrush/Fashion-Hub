import { Link, useLocation } from "wouter";
import { useGetMe, useLogin } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: me, isLoading: checkingAuth } = useGetMe({ query: { retry: false } });

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        localStorage.setItem("luxe_token", data.token);
        toast({ title: "Welcome back", description: "Successfully signed in." });
        window.location.href = "/account"; // Force full reload to update context
      },
      onError: () => {
        toast({ title: "Sign in failed", description: "Invalid email or password. Please try again.", variant: "destructive" });
      }
    }
  });

  useEffect(() => {
    if (me && !checkingAuth) {
      setLocation("/account");
    }
  }, [me, checkingAuth, setLocation]);

  if (checkingAuth) return null;

  return (
    <div className="min-h-screen flex">
      {/* Form Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-background z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-12">
            <h1 className="font-serif text-4xl mb-4">Sign In</h1>
            <p className="text-muted-foreground text-sm uppercase tracking-widest">Access your Maison LUXE account</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => loginMutation.mutate({ data }))} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase tracking-widest text-[10px]">Email Address</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your email" className="h-14 rounded-none border-t-0 border-x-0 border-b border-border bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary transition-colors placeholder:text-muted-foreground/50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between items-baseline">
                      <FormLabel className="uppercase tracking-widest text-[10px]">Password</FormLabel>
                      <Link href="/forgot-password" className="text-[10px] text-muted-foreground hover:text-foreground uppercase tracking-widest underline underline-offset-4">Forgot?</Link>
                    </div>
                    <FormControl>
                      <Input type="password" placeholder="Enter your password" className="h-14 rounded-none border-t-0 border-x-0 border-b border-border bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary transition-colors placeholder:text-muted-foreground/50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full h-14 rounded-none uppercase tracking-[0.2em] text-xs font-bold mt-8" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? "Signing In..." : "Sign In"}
              </Button>
            </form>
          </Form>

          <div className="mt-12 text-center">
            <p className="text-muted-foreground text-sm">
              Don't have an account?{" "}
              <Link href="/register" className="text-foreground border-b border-foreground pb-0.5 hover:text-primary hover:border-primary transition-colors">
                Create one
              </Link>
            </p>
          </div>
        </motion.div>
      </div>

      {/* Image Side */}
      <div className="hidden lg:block w-1/2 relative bg-muted">
        <img 
          src="/images/auth-bg.png" 
          alt="Luxury Fashion" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20" />
      </div>
    </div>
  );
}
