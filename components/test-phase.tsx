"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getParticipant,
  saveParticipant,
  getStimuli,
  validateEntryNumber,
  type Stimulus,
} from "@/lib/store";
import { Brain, ClipboardCheck, CheckCircle2, ArrowRight, ArrowLeft } from "lucide-react";

interface TestPhaseProps {
  onComplete: () => void;
  onBack: () => void;
}

type TestStep = "entry" | "question" | "complete";

export function TestPhase({ onComplete, onBack }: TestPhaseProps) {
  const [entryNumber, setEntryNumber] = useState("");
  const [step, setStep] = useState<TestStep>("entry");
  const [stimuli, setStimuli] = useState<Stimulus[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [fillupResponse, setFillupResponse] = useState("");
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
  const [error, setError] = useState("");
  const [participantStimuli, setParticipantStimuli] = useState<Stimulus[]>([]);
  const [selectedRound, setSelectedRound] = useState<1 | 2 | 3>(1);
  const [roundComplete, setRoundComplete] = useState(false);

  useEffect(() => {
    setStimuli(getStimuli());
  }, []);

  const handleEntryNumberChange = (value: string) => {
    const cleaned = value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
    setEntryNumber(cleaned.slice(0, 11));
    setError("");
  };

  const handleLookup = () => {
    if (!validateEntryNumber(entryNumber)) {
      setError("Invalid format. Use YYYYABC1234 (e.g., 2024CSE1234)");
      return;
    }

    const participant = getParticipant(entryNumber);
    
    if (!participant) {
      setError("Entry number not found. Please check and try again.");
      return;
    }

    if (!participant.phaseCompleted.stimulus) {
      setError("This entry has not completed the stimulus phase yet.");
      return;
    }

    if (participant.testRoundsCompleted.includes(selectedRound)) {
      setError(`Round ${selectedRound} is already completed for this entry number.`);
      return;
    }

    // Get stimuli that were shown to this participant
    const shownStimuli = stimuli.filter((s) =>
      participant.stimuliSeen.includes(s.id)
    );
    if (shownStimuli.length === 0) {
      setError("No stimuli found for this participant.");
      return;
    }
    const shuffledStimuli = [...shownStimuli].sort(() => Math.random() - 0.5);
    setParticipantStimuli(shuffledStimuli);
    setCurrentQuestionIndex(0);
    setFillupResponse("");
    setRoundComplete(false);

    // Update timing
    participant.timing.testStart = Date.now();
    saveParticipant(entryNumber, participant);

    setQuestionStartTime(Date.now());
    setStep("question");
    setError("");
  };

  const handleQuestionSubmit = () => {
    const participant = getParticipant(entryNumber);
    if (!participant) return;

    const stimulusIndex = Math.floor(currentQuestionIndex / 2);
    const questionNo = ((currentQuestionIndex % 2) + 1) as 1 | 2;
    const currentStimulus = participantStimuli[stimulusIndex];
    const currentRoundQuestions = currentStimulus.roundQuestions[selectedRound];
    const questionText =
      questionNo === 1
        ? currentRoundQuestions.question1
        : currentRoundQuestions.question2;
    const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);

    const responseKey = `${selectedRound}_${currentStimulus.id}_q${questionNo}`;
    participant.responses.fillups[responseKey] = {
      round: selectedRound,
      stimulusId: currentStimulus.id,
      questionNo,
      questionText,
      response: fillupResponse,
      timeSpent,
    };
    saveParticipant(entryNumber, participant);

    setFillupResponse("");
    setQuestionStartTime(Date.now());
    if (currentQuestionIndex < participantStimuli.length * 2 - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setStep("question");
    } else {
      participant.testRoundsCompleted = Array.from(
        new Set([...(participant.testRoundsCompleted || []), selectedRound])
      ).sort((a, b) => a - b);
      participant.phaseCompleted.test = participant.testRoundsCompleted.length >= 3;
      saveParticipant(entryNumber, participant);
      setRoundComplete(true);
      setStep("complete");
    }
  };

  const progress =
    step === "entry" || step === "complete"
      ? 0
      : ((currentQuestionIndex + 1) / (participantStimuli.length * 2)) * 100;

  if (step === "entry") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-accent/5">
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 right-20 w-72 h-72 bg-accent/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        </div>

        <Card className="w-full max-w-md relative shadow-2xl border-0 bg-card/95 backdrop-blur-sm">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto mb-4 p-4 rounded-2xl bg-gradient-to-br from-accent/20 to-primary/20 w-fit">
              <ClipboardCheck className="h-10 w-10 text-accent" />
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">
              Test Phase
            </CardTitle>
            <CardDescription className="text-base">
              Enter your Entry Number and choose round (1, 2, or 3)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-5">
              <Button type="button" variant="ghost" className="px-2" onClick={onBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div className="space-y-2">
                <Label htmlFor="entryNumber" className="flex items-center gap-2">
                  {/* <Sparkles className="h-4 w-4 text-accent" /> */}
                  Entry Number
                </Label>
                <Input
                  id="entryNumber"
                  placeholder="e.g., 2024CSE1234"
                  value={entryNumber}
                  onChange={(e) => handleEntryNumberChange(e.target.value)}
                  className="font-mono text-lg tracking-wider h-12 border-2 focus:border-accent transition-colors"
                  maxLength={11}
                />
                <p className="text-xs text-muted-foreground">
                  Enter the same Entry Number you used in the stimulus phase
                </p>
                {error && <p className="text-sm text-destructive font-medium">{error}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="round">Test Round</Label>
                <Select
                  value={selectedRound.toString()}
                  onValueChange={(value) => setSelectedRound(Number(value) as 1 | 2 | 3)}
                >
                  <SelectTrigger id="round" className="h-11 border-2 focus:border-accent transition-colors">
                    <SelectValue placeholder="Select round" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Round 1 (Day 1)</SelectItem>
                    <SelectItem value="2">Round 2 (Day 2)</SelectItem>
                    <SelectItem value="3">Round 3 (Day 3)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleLookup}
                className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-accent to-accent/80 hover:from-accent/90 hover:to-accent/70 transition-all shadow-lg"
                disabled={entryNumber.length !== 11}
              >
                Continue to Test
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === "complete") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-accent/5">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/10 rounded-full blur-3xl" />
        </div>

        <Card className="w-full max-w-md text-center relative shadow-2xl border-0 bg-card/95 backdrop-blur-sm">
          <CardHeader>
            <div className="mx-auto mb-4 p-4 rounded-full bg-gradient-to-br from-accent/20 to-accent/10 w-fit">
              <CheckCircle2 className="h-12 w-12 text-accent" />
            </div>
            <CardTitle className="text-3xl font-bold text-accent">
              Test Complete!
            </CardTitle>
            <CardDescription className="text-base">
              Thank you for participating in the memory study
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 rounded-xl bg-muted/50">
              <p className="text-sm text-muted-foreground mb-1">Entry Number</p>
              <p className="font-mono text-lg font-bold">{entryNumber}</p>
            </div>
            <div className="p-4 rounded-xl bg-muted/50">
              <p className="text-sm text-muted-foreground mb-1">Completed</p>
              <p className="font-medium">
                {roundComplete
                  ? `Round ${selectedRound} saved successfully`
                  : "Responses saved"}
              </p>
            </div>
            <p className="text-muted-foreground">
              Your round responses have been recorded locally. You can return for the next round.
            </p>
            <Button onClick={onComplete} className="w-full" variant="outline">
              Return to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stimulusIndex = Math.floor(currentQuestionIndex / 2);
  const questionNo = ((currentQuestionIndex % 2) + 1) as 1 | 2;
  const currentStimulus = participantStimuli[stimulusIndex];
  const currentRoundQuestions = currentStimulus.roundQuestions[selectedRound];
  const currentQuestionText =
    questionNo === 1 ? currentRoundQuestions.question1 : currentRoundQuestions.question2;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-accent/5">
      {/* Decorative background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative border-b bg-card/80 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div className="p-2 rounded-xl bg-accent/10">
                <Brain className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Test Phase
                </p>
                <p className="text-lg font-bold text-foreground">
                  Question {currentQuestionIndex + 1} of{" "}
                  {participantStimuli.length * 2}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">
                Entry Number
              </p>
              <p className="font-mono text-sm font-bold">{entryNumber}</p>
              <p className="text-xs text-muted-foreground mt-1">Round {selectedRound}</p>
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 relative">
        <Card className="w-full max-w-2xl shadow-2xl border-0 bg-card/95 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <span
                className="px-3 py-1 text-xs font-semibold rounded-full bg-primary/10 text-primary"
              >
                Fill-up Question
              </span>
              <span className="text-xs text-muted-foreground">
                Item {stimulusIndex + 1} of {participantStimuli.length} - Q{questionNo}
              </span>
            </div>
            <CardTitle className="text-xl leading-relaxed">
              {currentQuestionText}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Textarea
                placeholder="Type your answer here..."
                value={fillupResponse}
                onChange={(e) => setFillupResponse(e.target.value)}
                rows={4}
                className="resize-none border-2 focus:border-primary transition-colors"
              />
              <Button
                onClick={handleQuestionSubmit}
                className="w-full h-12 text-lg font-semibold shadow-lg"
                disabled={!fillupResponse.trim()}
              >
                Submit Answer
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
