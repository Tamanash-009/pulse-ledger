import { useEffect, useRef, useState } from "react";

function getVoiceErrorMessage(errorCode) {
  switch (errorCode) {
    case "not-allowed":
      return "Microphone access was blocked. Allow it in the browser and try again.";
    case "no-speech":
      return "No speech was detected. Try speaking a bit closer to the microphone.";
    case "audio-capture":
      return "No microphone was found on this device.";
    default:
      return "Voice input could not start right now.";
  }
}

export function useVoiceInput({ onResult }) {
  const recognitionRef = useRef(null);
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      return undefined;
    }

    setIsSupported(true);

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onstart = () => {
      setIsListening(true);
      setError("");
    };

    recognition.onresult = (event) => {
      const nextTranscript = Array.from(event.results)
        .map((result) => result[0]?.transcript || "")
        .join(" ")
        .trim();

      setTranscript(nextTranscript);

      const finalResult = event.results[event.results.length - 1];
      if (finalResult?.isFinal && onResult) {
        onResult(nextTranscript);
      }
    };

    recognition.onerror = (event) => {
      setError(getVoiceErrorMessage(event.error));
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [onResult]);

  const startListening = () => {
    if (!recognitionRef.current) {
      return;
    }

    setTranscript("");
    setError("");
    recognitionRef.current.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
  };

  return {
    isSupported,
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    clearTranscript: () => setTranscript(""),
  };
}
