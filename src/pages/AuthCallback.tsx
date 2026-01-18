import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const AuthCallback = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get the session from URL hash
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error("Auth callback error:", error);
          setStatus("error");
          setErrorMessage(error.message);
          return;
        }

        if (data.session) {
          setStatus("success");
          toast({
            title: "Email Confirmed!",
            description: "Your account is now active. Redirecting to dashboard...",
          });
          
          // Redirect after a short delay
          setTimeout(() => {
            navigate("/dashboard");
          }, 2000);
        } else {
          // No session but no error - might be just loading
          // Check URL for error parameters
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          const errorDesc = hashParams.get("error_description");
          
          if (errorDesc) {
            setStatus("error");
            setErrorMessage(errorDesc);
          } else {
            // Try to exchange the code
            const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(
              window.location.href
            );
            
            if (exchangeError) {
              setStatus("error");
              setErrorMessage(exchangeError.message);
            } else {
              setStatus("success");
              setTimeout(() => navigate("/dashboard"), 2000);
            }
          }
        }
      } catch (err) {
        console.error("Callback processing error:", err);
        setStatus("error");
        setErrorMessage("Failed to process confirmation. Please try again.");
      }
    };

    handleCallback();
  }, [navigate, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl text-foreground">
              Body<span className="text-primary">Clone</span>
            </span>
          </Link>
        </div>

        <Card className="border-border/50 shadow-elevated">
          <CardHeader className="space-y-1 pb-6 text-center">
            <div className="mx-auto mb-4 w-16 h-16 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: status === "success" 
                  ? "hsl(var(--primary) / 0.1)" 
                  : status === "error" 
                  ? "hsl(var(--destructive) / 0.1)"
                  : "hsl(var(--muted))"
              }}
            >
              {status === "loading" && (
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              )}
              {status === "success" && (
                <CheckCircle2 className="w-8 h-8 text-primary" />
              )}
              {status === "error" && (
                <XCircle className="w-8 h-8 text-destructive" />
              )}
            </div>
            
            <CardTitle className="text-2xl font-display font-bold">
              {status === "loading" && "Confirming Email..."}
              {status === "success" && "Email Confirmed!"}
              {status === "error" && "Confirmation Failed"}
            </CardTitle>
            
            <CardDescription className="text-base">
              {status === "loading" && "Please wait while we verify your email address."}
              {status === "success" && "Your account is now active. Redirecting you to the dashboard..."}
              {status === "error" && (errorMessage || "The confirmation link may have expired or is invalid.")}
            </CardDescription>
          </CardHeader>

          {status === "error" && (
            <CardContent className="space-y-3">
              <Link to="/auth?mode=signup" className="block">
                <Button variant="default" className="w-full">
                  Try signing up again
                </Button>
              </Link>
              <Link to="/auth" className="block">
                <Button variant="outline" className="w-full">
                  Back to sign in
                </Button>
              </Link>
            </CardContent>
          )}

          {status === "success" && (
            <CardContent>
              <Link to="/dashboard" className="block">
                <Button variant="default" className="w-full">
                  Go to Dashboard
                </Button>
              </Link>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AuthCallback;
