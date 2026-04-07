"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Home, Sparkles } from "lucide-react";

interface CompletionScreenProps {
  participantId: string;
  onRestart: () => void;
}

export function CompletionScreen({ participantId, onRestart }: CompletionScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-primary/5">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-20 right-20 w-48 h-48 bg-accent/10 rounded-full blur-2xl" />
        <div className="absolute bottom-20 left-20 w-64 h-64 bg-primary/5 rounded-full blur-2xl" />
      </div>

      <Card className="w-full max-w-md text-center relative shadow-2xl border-0 bg-card/95 backdrop-blur-sm">
        <CardHeader className="pb-2">
          <div className="mx-auto mb-4 relative">
            <div className="p-4 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 w-fit">
              <CheckCircle2 className="h-12 w-12 text-primary" />
            </div>
            <Sparkles className="h-5 w-5 text-accent absolute -top-1 -right-1 animate-pulse" />
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Phase Complete!
          </CardTitle>
          <CardDescription className="text-base">
            Thank you for completing the stimulus phase
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-muted/50 to-muted/30 border border-border/50">
            <p className="text-sm text-muted-foreground mb-2">Your Entry Number</p>
            <p className="text-3xl font-mono font-bold text-foreground tracking-wider">
              {participantId}
            </p>
          </div>
          
          <div className="text-left space-y-3 p-4 rounded-xl bg-muted/30 border border-dashed border-border">
            <h4 className="font-semibold text-foreground flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              Important Instructions
            </h4>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                Remember your Entry Number - you will need it for the test phase
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                Wait for the designated delay period as instructed by your researcher
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                Return and select Test Phase to complete the memory assessment
              </li>
            </ul>
          </div>

          <Button 
            variant="outline" 
            onClick={onRestart} 
            className="w-full h-12 text-base border-2 hover:bg-primary/5"
          >
            <Home className="mr-2 h-4 w-4" />
            Return to Home
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
