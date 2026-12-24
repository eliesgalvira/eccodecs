"use client";

import React, { useState, useCallback } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });
const INVALID_BINARY = "Enter valid UTF-8 bytes as 0s and 1s in groups of 8 bits.";

const textToBinary = (text: string): string =>
  Array.from(encoder.encode(text), (b) => b.toString(2).padStart(8, "0")).join(" ");

const binaryToText = (binary: string): string => {
  const chunks = binary.match(/\S+/g) ?? [];
  if (chunks.some((c) => /[^01]/.test(c) || c.length % 8 !== 0)) {
    throw new Error(INVALID_BINARY);
  }
  const bits = chunks.join("");
  const bytes = Uint8Array.from({ length: bits.length / 8 }, (_, i) =>
    parseInt(bits.slice(i * 8, i * 8 + 8), 2)
  );
  return decoder.decode(bytes);
};

export default function Home() {
  const [currentTab, setCurrentTab] = useState<"ascii" | "binary">("ascii");
  const [textValue, setTextValue] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const handleTabSwitch = useCallback(
    (newTabValue: string) => {
      const newTab = newTabValue as "ascii" | "binary";

      if (newTab === currentTab) return;

      try {
        setTextValue(newTab === "binary" ? textToBinary(textValue) : binaryToText(textValue));
        setCurrentTab(newTab);
        setError(null);
      } catch {
        setError(INVALID_BINARY);
      }
    },
    [textValue, currentTab]
  );

  const handleTextChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTextValue(event.target.value);
    setError(null);
  };

  const getPlaceholderText = () => {
    return currentTab === "ascii"
      ? "Enter ASCII text here..."
      : "Enter Binary text here (e.g., 01101000 01101001)";
  };

  return (
    <main className="container mx-auto p-4 md:p-8">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight items-center justify-center text-center">
        Reed-Solomon Encoder
      </h1>

      <Tabs 
        value={currentTab}
        onValueChange={handleTabSwitch}
        defaultValue="ascii"
        className="w-full items-center justify-center"
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="ascii">ASCII</TabsTrigger>
          <TabsTrigger value="binary">Binary</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="mt-4 w-full items-center justify-center">
        <Label htmlFor="converter-textarea" className="sr-only">
          Input/Output
        </Label>
        <Textarea
          id="converter-textarea"
          value={textValue}
          onChange={handleTextChange}
          placeholder={getPlaceholderText()}
          rows={10}
          aria-invalid={error !== null}
          aria-describedby={error ? "converter-error" : undefined}
          className={`mt-1 text-base ${
            currentTab === "binary" ? "font-mono" : ""
          }`}
        />
        {error && (
          <p id="converter-error" role="alert" className="mt-2 text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
