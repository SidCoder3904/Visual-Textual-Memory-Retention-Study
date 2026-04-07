"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ParticipantEntry } from "@/components/participant-entry";
import { StimulusPhase } from "@/components/stimulus-phase";
import { TestPhase } from "@/components/test-phase";
import { ResearcherPanel } from "@/components/researcher-panel";
import { CompletionScreen } from "@/components/completion-screen";
import { getAppMode, type AppMode } from "@/lib/store";
import { Settings, BookOpen, ClipboardCheck, Brain, Sparkles, ArrowRight, Lightbulb } from "lucide-react";

type Screen =
  | "home"
  | "participant-entry"
  | "stimulus"
  | "stimulus-complete"
  | "test"
  | "researcher";

export default function Home() {
  const [screen, setScreen] = useState<Screen>("home");
  const [participantId, setParticipantId] = useState("");
  const [appMode, setAppMode] = useState<AppMode>("stimulus");

  useEffect(() => {
    setAppMode(getAppMode());
  }, []);

  const handleParticipantComplete = (id: string) => {
    setParticipantId(id);
    setScreen("stimulus");
  };

  const handleStimulusComplete = () => {
    setScreen("stimulus-complete");
  };

  const handleTestComplete = () => {
    setScreen("home");
  };

  const handleRestart = () => {
    setParticipantId("");
    setScreen("home");
    setAppMode(getAppMode());
  };

  const handleResearcherClose = () => {
    setAppMode(getAppMode());
    setScreen("home");
  };

  // Render different screens based on state
  if (screen === "researcher") {
    return <ResearcherPanel onClose={handleResearcherClose} />;
  }

  if (screen === "participant-entry") {
    return (
      <ParticipantEntry
        onComplete={handleParticipantComplete}
        onBack={() => setScreen("home")}
      />
    );
  }

  if (screen === "stimulus") {
    return (
      <StimulusPhase
        participantId={participantId}
        onComplete={handleStimulusComplete}
        onBack={() => setScreen("home")}
      />
    );
  }

  if (screen === "stimulus-complete") {
    return (
      <CompletionScreen participantId={participantId} onRestart={handleRestart} />
    );
  }

  if (screen === "test") {
    return <TestPhase onComplete={handleTestComplete} onBack={() => setScreen("home")} />;
  }

  // Home screen
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-primary/5">
      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative border-b bg-card/80 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20">
              <Brain className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">HS-506 Course Project</h1>
              <p className="text-xs text-muted-foreground">
                Visual vs Textual Memory Retention
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setScreen("researcher")}
            title="Researcher Panel"
            className="hover:bg-primary/10"
          >
            <Settings className="h-5 w-5" />
            <span className="sr-only">Researcher Panel</span>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 relative">
        <div className="w-full max-w-3xl space-y-8">
          {/* Hero Section */}
          <div className="text-center space-y-4">
            {/* <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <Sparkles className="h-4 w-4" />
              Active Experiment
            </div> */}
            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent">
              Welcome to the Online Study
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              This experiment compares memory retention between text and visual formats.
              Select the appropriate phase below to get started.
            </p>
          </div>

          {/* Mode Indicator */}
          {/* <div className="flex justify-center">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-muted/50 border">
              <span
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  appMode === "stimulus"
                    ? "bg-primary text-primary-foreground shadow-lg"
                    : "text-muted-foreground"
                }`}
              >
                Stimulus Mode
              </span>
              <span
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  appMode === "test"
                    ? "bg-primary text-primary-foreground shadow-lg"
                    : "text-muted-foreground"
                }`}
              >
                Test Mode
              </span>
            </div>
          </div> */}

          {/* Phase Selection */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card
              className={`group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 border-2 ${appMode === "stimulus"
                  ? "border-primary/30 bg-gradient-to-br from-card to-primary/5"
                  : "border-transparent hover:border-primary/20"
                }`}
              onClick={() => setScreen("participant-entry")}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 group-hover:scale-110 transition-transform">
                    <BookOpen className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Stimulus Phase</CardTitle>
                    <CardDescription>New participants start here</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  View and study the experimental stimuli. You will be assigned to
                  either text or visual condition.
                </p>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Enter your entry number
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    View each stimulus for 10-30 seconds
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Remember what you see for later
                  </li>
                </ul>
                <Button className="w-full group-hover:bg-primary/90 shadow-lg">
                  Begin Stimulus Phase
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>

            <Card
              className={`group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 border-2 ${appMode === "test"
                  ? "border-accent/30 bg-gradient-to-br from-card to-accent/5"
                  : "border-transparent hover:border-accent/20"
                }`}
              onClick={() => setScreen("test")}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/10 group-hover:scale-110 transition-transform">
                    <ClipboardCheck className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Test Phase</CardTitle>
                    <CardDescription>Returning participants</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Complete the memory test. You will need your Entry Number from
                  the stimulus phase to continue.
                </p>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                    Enter your entry number
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                    Answer recall questions
                  </li>
                  {/* <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                    Complete multiple choice questions
                  </li> */}
                </ul>
                <Button variant="outline" className="w-full border-2 hover:bg-accent/10 hover:border-accent shadow-lg">
                  Begin Test Phase
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Instructions */}
          {/* <Card className="bg-muted/30 border-dashed border-2">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-xl bg-primary/10">
                  <Lightbulb className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Instructions for Participants</h3>
                  <ol className="text-sm text-muted-foreground space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">1</span>
                      Complete the Stimulus Phase first and remember your Entry Number
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">2</span>
                      Wait for the designated delay period as instructed by the researcher
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">3</span>
                      Return and complete the Test Phase using your Entry Number
                    </li>
                  </ol>
                </div>
              </div>
            </CardContent>
          </Card> */}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative border-t bg-card/80 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 text-center text-sm text-muted-foreground">
          Memory Retention Study - All data stored locally for privacy
        </div>
      </footer>
    </div>
  );
}
