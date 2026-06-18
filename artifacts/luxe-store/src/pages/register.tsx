import { Link, useLocation } from "wouter";
import { useGetMe, useRegister } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

const registerSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: me, isLoading: checkingAuth } = useGetMe({ query: { retry: false } });

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
  });

  const registerMutation = useRegister({
    mutation: {
      onSuccess: (data) => {
        localStorage.setItem("luxe_token", data.token);
        toast({ title: "Account created", description: "Welcome to Maison LUXE." });
        window.location.href = "/account"; // Force full reload
      },
      onError: () => {
        toast({ title: "Registration failed", description: "Email might already be in use. Please try again.", variant: "destructive" });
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
    <div className="min-h-screen flex flex-row-reverse">
      {/* Form Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-background z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-12">
            <h1 className="font-serif text-4xl mb-4">Create Account</h1>
            <p className="text-muted-foreground text-sm uppercase tracking-widest">Join Maison LUXE</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => registerMutation.mutate({ data }))} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="uppercase tracking-widest text-[10px]">First Name</FormLabel>
                      <FormControl>
                        <Input placeholder="First Name" className="h-14 rounded-none border-t-0 border-x-0 border-b border-border bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary transition-colors placeholder:text-muted-foreground/50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="uppercase tracking-widest text-[10px]">Last Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Last Name" className="h-14 rounded-none border-t-0 border-x-0 border-b border-border bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary transition-colors placeholder:text-muted-foreground/50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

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
                    <FormLabel className="uppercase tracking-widest text-[10px]">Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Create a password" className="h-14 rounded-none border-t-0 border-x-0 border-b border-border bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary transition-colors placeholder:text-muted-foreground/50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full h-14 rounded-none uppercase tracking-[0.2em] text-xs font-bold mt-8" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? "Creating Account..." : "Create Account"}
              </Button>
            </form>
          </Form>

          <div className="mt-12 text-center">
            <p className="text-muted-foreground text-sm">
              Already have an account?{" "}
              <Link href="/login" className="text-foreground border-b border-foreground pb-0.5 hover:text-primary hover:border-primary transition-colors">
                Sign in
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
          className="w-full h-full object-cover transform -scale-x-100" // Flip image for variety
        />
        <div className="absolute inset-0 bg-black/20" />
      </div>
    </div>
  );
}
