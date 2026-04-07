"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  getParticipant,
  saveParticipant,
  getStimuli,
  type Stimulus,
} from "@/lib/store";
import { ChevronRight, Clock, Eye, FileText, LogOut, Sparkles, ArrowLeft } from "lucide-react";

interface StimulusPhaseProps {
  participantId: string;
  onComplete: () => void;
  onBack: () => void;
}

const MINIMUM_TIME = 10; // seconds before "Next" is enabled
const AUTO_ADVANCE_TIME = 30; // seconds before auto-advance

export function StimulusPhase({ participantId, onComplete, onBack }: StimulusPhaseProps) {
  const [stimuli, setStimuli] = useState<Stimulus[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [participant, setParticipant] = useState(getParticipant(participantId));
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const autoAdvanceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const loadedStimuli = getStimuli().slice(0, 6);
    setStimuli(loadedStimuli);
    
    // Initialize participant timing
    const p = getParticipant(participantId);
    if (p && !p.timing.stimulusStart) {
      p.timing.stimulusStart = Date.now();
      saveParticipant(participantId, p);
      setParticipant(p);
    }
  }, [participantId]);

  // Timer effect
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentIndex]);

  const handleNext = useCallback(() => {
    const p = getParticipant(participantId);
    if (!p || stimuli.length === 0) return;

    const currentStimulus = stimuli[currentIndex];
    const timeSpent = Math.round((Date.now() - startTime) / 1000);

    // Record stimulus seen and time
    if (!p.stimuliSeen.includes(currentStimulus.id)) {
      p.stimuliSeen.push(currentStimulus.id);
    }
    p.timing.stimulusTimes[currentStimulus.id] = timeSpent;

    if (currentIndex < stimuli.length - 1) {
      // Move to next stimulus
      setCurrentIndex(currentIndex + 1);
      setElapsedTime(0);
      setStartTime(Date.now());
      saveParticipant(participantId, p);
    } else {
      // Complete stimulus phase
      p.phaseCompleted.stimulus = true;
      saveParticipant(participantId, p);
      onComplete();
    }
  }, [participantId, currentIndex, stimuli, startTime, onComplete]);

  // Auto-advance effect
  useEffect(() => {
    if (autoAdvanceRef.current) {
      clearTimeout(autoAdvanceRef.current);
    }

    if (stimuli.length > 0) {
      autoAdvanceRef.current = setTimeout(() => {
        handleNext();
      }, AUTO_ADVANCE_TIME * 1000);
    }

    return () => {
      if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
    };
  }, [currentIndex, stimuli.length, handleNext]);

  const handleEndTest = () => {
    const p = getParticipant(participantId);
    if (!p || stimuli.length === 0) return;

    // Save current stimulus if any time spent
    if (elapsedTime > 0) {
      const currentStimulus = stimuli[currentIndex];
      const timeSpent = Math.round((Date.now() - startTime) / 1000);
      if (!p.stimuliSeen.includes(currentStimulus.id)) {
        p.stimuliSeen.push(currentStimulus.id);
      }
      p.timing.stimulusTimes[currentStimulus.id] = timeSpent;
    }

    // Mark as complete
    p.phaseCompleted.stimulus = true;
    saveParticipant(participantId, p);
    onComplete();
  };

  if (stimuli.length === 0 || !participant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
        <div className="flex items-center gap-3 text-muted-foreground">
          {/* <Sparkles className="h-5 w-5 animate-pulse" /> */}
          <p>Loading stimuli...</p>
        </div>
      </div>
    );
  }

  const currentStimulus = stimuli[currentIndex];
  const progress = ((currentIndex + 1) / stimuli.length) * 100;
  const canProceed = elapsedTime >= MINIMUM_TIME;
  const timeUntilNext = Math.max(0, MINIMUM_TIME - elapsedTime);
  const timeUntilAuto = Math.max(0, AUTO_ADVANCE_TIME - elapsedTime);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-primary/5">
      {/* Decorative background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-accent/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative border-b bg-card/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className={`p-2 rounded-xl ${participant.condition === "text" ? "bg-primary/10" : "bg-accent/10"}`}>
                {participant.condition === "text" ? (
                  <FileText className="h-5 w-5 text-primary" />
                ) : (
                  <Eye className="h-5 w-5 text-accent" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Stimulus Phase
                </p>
                <p className="text-lg font-bold text-foreground">
                  Item {currentIndex + 1} of {stimuli.length}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              {/* Timer display */}
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/50">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="font-mono text-lg font-bold tabular-nums">
                  {elapsedTime}s
                </span>
              </div>

              {/* End Test button */}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive">
                    <LogOut className="h-4 w-4 mr-2" />
                    End Test
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>End the stimulus phase early?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You have viewed {currentIndex + 1} of {stimuli.length} stimuli. 
                      Ending now will save your progress and move to the completion screen.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Continue Viewing</AlertDialogCancel>
                    <AlertDialogAction onClick={handleEndTest}>
                      End Now
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          {/* Progress bar */}
          <div className="space-y-2">
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{Math.round(progress)}% complete</span>
              <span className="capitalize">{participant.condition} condition</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 relative">
        <Card className="w-full max-w-3xl shadow-2xl border-0 bg-card/95 backdrop-blur-sm overflow-hidden">
          <CardContent className="p-0">
            {participant.condition === "text" ? (
              <div className="p-8 md:p-12">
                <p className="text-xl md:text-2xl leading-relaxed text-foreground font-medium">
                  {currentStimulus.text}
                </p>
              </div>
            ) : (
              <div className="relative aspect-video bg-muted/40 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentStimulus.imageUrl}
                  alt="Study stimulus"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="relative border-t bg-card/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              {!canProceed ? (
                <div className="flex items-center gap-3">
                  <div className="w-32">
                    <Progress 
                      value={(elapsedTime / MINIMUM_TIME) * 100} 
                      className="h-2"
                    />
                  </div>
                  <span className="text-sm text-muted-foreground">
                    Next available in <span className="font-mono font-bold">{timeUntilNext}s</span>
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-accent">
                  <Sparkles className="h-4 w-4" />
                  <span>Ready to continue</span>
                  <span className="text-muted-foreground ml-2">
                    (auto-advance in <span className="font-mono">{timeUntilAuto}s</span>)
                  </span>
                </div>
              )}
            </div>

            <Button 
              onClick={handleNext} 
              disabled={!canProceed}
              size="lg"
              className="min-w-[140px] bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg"
            >
              {currentIndex < stimuli.length - 1 ? (
                <>
                  Next
                  <ChevronRight className="ml-2 h-5 w-5" />
                </>
              ) : (
                "Complete"
              )}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
