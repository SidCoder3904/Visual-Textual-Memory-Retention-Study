"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  getAppMode,
  setAppMode,
  getParticipants,
  deleteAllParticipants,
  deleteParticipant,
  getStimuli,
  saveStimuli,
  exportToCSV,
  type AppMode,
  type Stimulus,
} from "@/lib/store";
import { Download, Trash2, Plus, Save, Upload } from "lucide-react";

interface ResearcherPanelProps {
  onClose: () => void;
}

export function ResearcherPanel({ onClose }: ResearcherPanelProps) {
  const reindexStimuli = (items: Stimulus[]): Stimulus[] =>
    items.map((stimulus, index) => ({
      ...stimulus,
      id: index + 1,
    }));

  const [mode, setMode] = useState<AppMode>("stimulus");
  const [stimuli, setStimuli] = useState<Stimulus[]>([]);
  const [editingStimulus, setEditingStimulus] = useState<Stimulus | null>(null);
  const [participantList, setParticipantList] = useState<Record<string, ReturnType<typeof getParticipants>[string]>>({});

  useEffect(() => {
    setMode(getAppMode());
    setStimuli(getStimuli());
    setParticipantList(getParticipants());
  }, []);

  const participantCount = Object.keys(participantList).length;

  const handleModeChange = (newMode: AppMode) => {
    setMode(newMode);
    setAppMode(newMode);
  };

  const handleDownloadCSV = () => {
    const csv = exportToCSV();
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `memory_study_data_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleResetData = () => {
    deleteAllParticipants();
    setParticipantList({});
  };

  const handleDeleteParticipant = (id: string) => {
    deleteParticipant(id);
    setParticipantList(getParticipants());
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingStimulus) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingStimulus({
          ...editingStimulus,
          imageUrl: reader.result as string,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddStimulus = () => {
    const newStimulus: Stimulus = {
      id: Math.max(0, ...stimuli.map((s) => s.id)) + 1,
      text: "",
      imageUrl: "",
      roundQuestions: {
        1: { question1: "", question2: "" },
        2: { question1: "", question2: "" },
        3: { question1: "", question2: "" },
      },
    };
    setEditingStimulus(newStimulus);
  };

  const handleSaveStimulus = () => {
    if (!editingStimulus) return;

    const existingIndex = stimuli.findIndex((s) => s.id === editingStimulus.id);
    let updatedStimuli: Stimulus[];

    if (existingIndex >= 0) {
      updatedStimuli = [...stimuli];
      updatedStimuli[existingIndex] = editingStimulus;
    } else {
      updatedStimuli = [...stimuli, editingStimulus];
    }

    setStimuli(updatedStimuli);
    saveStimuli(updatedStimuli);
    setEditingStimulus(null);
  };

  const handleDeleteStimulus = (id: number) => {
    const updatedStimuli = reindexStimuli(stimuli.filter((s) => s.id !== id));
    setStimuli(updatedStimuli);
    saveStimuli(updatedStimuli);
  };

  const completedStimulus = Object.values(participantList).filter(
    (p) => p.phaseCompleted.stimulus
  ).length;
  const completedTest = Object.values(participantList).filter(
    (p) => p.phaseCompleted.test
  ).length;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Researcher Panel</h1>
            <p className="text-muted-foreground">Manage experiment settings and data</p>
          </div>
          <Button variant="outline" onClick={onClose}>
            Close Panel
          </Button>
        </div>

        <Tabs defaultValue="controls" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="controls">Controls</TabsTrigger>
            <TabsTrigger value="data">Data</TabsTrigger>
            <TabsTrigger value="stimuli">Stimuli</TabsTrigger>
          </TabsList>

          <TabsContent value="controls" className="space-y-6">
            {/* Mode Toggle */}
            <Card>
              <CardHeader>
                <CardTitle>Experiment Mode</CardTitle>
                <CardDescription>
                  Toggle between stimulus and test phases
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <Button
                    variant={mode === "stimulus" ? "default" : "outline"}
                    onClick={() => handleModeChange("stimulus")}
                    className="flex-1"
                  >
                    Stimulus Mode
                  </Button>
                  <Button
                    variant={mode === "test" ? "default" : "outline"}
                    onClick={() => handleModeChange("test")}
                    className="flex-1"
                  >
                    Test Mode
                  </Button>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">
                  Current mode: <span className="font-medium capitalize">{mode}</span>
                </p>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 rounded-lg bg-muted">
                    <p className="text-2xl font-bold text-foreground">{participantCount}</p>
                    <p className="text-sm text-muted-foreground">Total Participants</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted">
                    <p className="text-2xl font-bold text-foreground">{completedStimulus}</p>
                    <p className="text-sm text-muted-foreground">Stimulus Complete</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted">
                    <p className="text-2xl font-bold text-foreground">{completedTest}</p>
                    <p className="text-sm text-muted-foreground">Test Complete</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="data" className="space-y-6">
            {/* Data Management */}
            <Card>
              <CardHeader>
                <CardTitle>Data Management</CardTitle>
                <CardDescription>Export or reset experiment data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button onClick={handleDownloadCSV} className="w-full">
                  <Download className="mr-2 h-4 w-4" />
                  Download CSV ({participantCount} participants)
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Reset All Data
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete all participant data. This action
                        cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleResetData}>
                        Delete All Data
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>

            {/* Participant List */}
            <Card>
              <CardHeader>
                <CardTitle>Participants</CardTitle>
                <CardDescription>List of all registered participants by entry number</CardDescription>
              </CardHeader>
              <CardContent>
                {participantCount === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No participants yet
                  </p>
                ) : (
                  <div className="divide-y max-h-64 overflow-y-auto">
                    {Object.entries(participantList).map(([id, p]) => (
                      <div
                        key={id}
                        className="py-3 flex items-center justify-between"
                      >
                        <div>
                          <p className="font-mono text-sm">{id}</p>
                          <p className="text-xs text-muted-foreground">
                            {p.condition} • Age: {p.info.age} • {p.info.gender} • {p.info.preferredLanguage}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs px-2 py-1 rounded ${
                              p.phaseCompleted.stimulus
                                ? "bg-accent/10 text-accent"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            Stimulus
                          </span>
                          <span
                            className={`text-xs px-2 py-1 rounded ${
                              p.phaseCompleted.test
                                ? "bg-accent/10 text-accent"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            Test
                          </span>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                                <Trash2 className="h-3.5 w-3.5 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete participant?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete all data for participant {id}. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteParticipant(id)}>
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stimuli" className="space-y-6">
            {/* Stimuli Editor */}
            {editingStimulus ? (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {stimuli.find((s) => s.id === editingStimulus.id)
                      ? "Edit Stimulus"
                      : "Add New Stimulus"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Text Content</Label>
                    <Textarea
                      value={editingStimulus.text}
                      onChange={(e) =>
                        setEditingStimulus({ ...editingStimulus, text: e.target.value })
                      }
                      rows={4}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Image</Label>
                    <div className="flex gap-2">
                      <Input
                        value={editingStimulus.imageUrl.startsWith("data:") ? "" : editingStimulus.imageUrl}
                        onChange={(e) =>
                          setEditingStimulus({
                            ...editingStimulus,
                            imageUrl: e.target.value,
                          })
                        }
                        placeholder="Paste URL or upload file"
                        className="flex-1"
                      />
                      <Label className="cursor-pointer">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                        <div className="flex items-center justify-center h-9 px-4 rounded-md border bg-background hover:bg-muted transition-colors">
                          <Upload className="h-4 w-4 mr-2" />
                          Upload
                        </div>
                      </Label>
                    </div>
                    {editingStimulus.imageUrl && (
                      <div className="mt-2 rounded-lg border overflow-hidden">
                        <img
                          src={editingStimulus.imageUrl}
                          alt="Preview"
                          className="w-full h-32 object-cover"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-base font-semibold">
                      Round-wise Questions (6 total: only fill-up type)
                    </Label>
                    {[1, 2, 3].map((round) => {
                      const roundKey = round as 1 | 2 | 3;
                      const roundData = editingStimulus.roundQuestions[roundKey];
                      return (
                        <div key={round} className="rounded-lg border p-4 space-y-3">
                          <p className="text-sm font-medium">Round {round}</p>
                          <div className="space-y-2">
                            <Label>Fill-up Question 1</Label>
                            <Input
                              value={roundData.question1}
                              onChange={(e) =>
                                setEditingStimulus({
                                  ...editingStimulus,
                                  roundQuestions: {
                                    ...editingStimulus.roundQuestions,
                                    [roundKey]: { ...roundData, question1: e.target.value },
                                  },
                                })
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Fill-up Question 2</Label>
                            <Input
                              value={roundData.question2}
                              onChange={(e) =>
                                setEditingStimulus({
                                  ...editingStimulus,
                                  roundQuestions: {
                                    ...editingStimulus.roundQuestions,
                                    [roundKey]: { ...roundData, question2: e.target.value },
                                  },
                                })
                              }
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex gap-4">
                    <Button onClick={handleSaveStimulus} className="flex-1">
                      <Save className="mr-2 h-4 w-4" />
                      Save Stimulus
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setEditingStimulus(null)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Stimuli Library</CardTitle>
                      <CardDescription>{stimuli.length} stimuli configured</CardDescription>
                    </div>
                    <Button onClick={handleAddStimulus}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Stimulus
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {stimuli.map((stimulus) => (
                      <div
                        key={stimulus.id}
                        className="p-4 rounded-lg border bg-card"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-sm">
                              Stimulus #{stimulus.id}
                            </p>
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                              {stimulus.text}
                            </p>
                            <p className="text-xs text-muted-foreground mt-2">
                              R1/R2/R3 configured (2 fill-ups each)
                            </p>
                          </div>
                          <div className="flex gap-2 ml-4">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setEditingStimulus(stimulus)}
                            >
                              Edit
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete stimulus?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will permanently remove this stimulus from the
                                    library.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteStimulus(stimulus.id)}
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
