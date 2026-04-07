"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  validateEntryNumber,
  saveParticipant,
  getParticipant,
  type Participant,
  type ParticipantInfo,
} from "@/lib/store";
import { Brain, Sparkles, ArrowRight, ArrowLeft } from "lucide-react";

interface ParticipantEntryProps {
  onComplete: (participantId: string) => void;
  onBack: () => void;
}

export function ParticipantEntry({ onComplete, onBack }: ParticipantEntryProps) {
  const [entryNumber, setEntryNumber] = useState("");
  const [info, setInfo] = useState<ParticipantInfo>({
    age: "21",
    gender: "",
    preferredLanguage: "English",
  });
  const [condition, setCondition] = useState<"text" | "visual">("text");
  const [error, setError] = useState("");

  const handleEntryNumberChange = (value: string) => {
    // Allow only alphanumeric input and convert to uppercase
    const cleaned = value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
    setEntryNumber(cleaned.slice(0, 11)); // Max 11 characters: YYYYABC1234
    setError("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateEntryNumber(entryNumber)) {
      setError("Invalid format. Use YYYYABC1234 (e.g., 2024CSE1234)");
      return;
    }

    // Check if entry number already exists
    if (getParticipant(entryNumber)) {
      setError("This entry number has already been used.");
      return;
    }

    const finalCondition = condition;

    const participant: Participant = {
      info,
      condition: finalCondition,
      phaseCompleted: {
        stimulus: false,
        test: false,
      },
      testRoundsCompleted: [],
      stimuliSeen: [],
      responses: {
        fillups: {},
      },
      timing: {
        stimulusTimes: {},
      },
      createdAt: Date.now(),
    };

    saveParticipant(entryNumber, participant);
    onComplete(entryNumber);
  };

  const isValid =
    info.age &&
    info.gender &&
    info.preferredLanguage &&
    entryNumber.length === 11;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-primary/5">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-md relative shadow-2xl border-0 bg-card/95 backdrop-blur-sm">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 p-4 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 w-fit">
            <Brain className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Memory Study
          </CardTitle>
          <CardDescription className="text-base">
            Enter your details to begin the experiment
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Button type="button" variant="ghost" className="px-2" onClick={onBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <div className="space-y-2">
              <Label htmlFor="entryNumber" className="flex items-center gap-2">
                {/* <Sparkles className="h-4 w-4 text-primary" /> */}
                Entry Number
              </Label>
              <Input
                id="entryNumber"
                placeholder="e.g., 2024CSE1234"
                value={entryNumber}
                onChange={(e) => handleEntryNumberChange(e.target.value)}
                className="font-mono text-lg tracking-wider h-12 border-2 focus:border-primary transition-colors"
                maxLength={11}
                required
              />
              <p className="text-xs text-muted-foreground">
                Format: YYYYABC1234 (Year + 3 letters + 4 digits)
              </p>
              {error && <p className="text-sm text-destructive font-medium">{error}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  min="18"
                  max="100"
                  placeholder="Your age"
                  value={info.age}
                  onChange={(e) => setInfo({ ...info, age: e.target.value })}
                  className="h-11 border-2 focus:border-primary transition-colors"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select
                  value={info.gender}
                  onValueChange={(value) => setInfo({ ...info, gender: value })}
                >
                  <SelectTrigger id="gender" className="h-11 border-2 focus:border-primary transition-colors">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="others">Others</SelectItem>
                    <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Preferred Language for Test</Label>
              <Input
                id="language"
                placeholder="e.g., English, Hindi, etc."
                value={info.preferredLanguage}
                onChange={(e) => setInfo({ ...info, preferredLanguage: e.target.value })}
                className="h-11 border-2 focus:border-primary transition-colors"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="condition">Condition Assignment</Label>
              <Select
                value={condition}
                onValueChange={(value) =>
                  setCondition(value as "text" | "visual")
                }
              >
                <SelectTrigger id="condition" className="h-11 border-2 focus:border-primary transition-colors">
                  <SelectValue placeholder="Select condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text Condition</SelectItem>
                  <SelectItem value="visual">Visual Condition</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 transition-all shadow-lg hover:shadow-xl" 
              disabled={!isValid}
            >
              Begin Experiment
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
