"use client";

import React, { createContext, useContext, useReducer, ReactNode } from "react";

type PrintSides = "Single" | "Double";

interface FileConfig {
  id: string;
  name: string;
  originalPages: number;
  overrides: {
    copies: number | null;
    sides: PrintSides | null;
  };
}

interface PrintState {
  activeTab: "All" | "Files";
  globalCopies: number;
  globalSides: PrintSides;
  files: FileConfig[];
}

type PrintAction =
  | { type: "SET_TAB"; payload: "All" | "Files" }
  | { type: "SET_GLOBAL_COPIES"; payload: number }
  | { type: "SET_GLOBAL_SIDES"; payload: PrintSides }
  | { type: "SET_LOCAL_OVERRIDE"; payload: { fileId: string; property: "copies" | "sides"; value: number | PrintSides } };

const initialState: PrintState = {
  activeTab: "All",
  globalCopies: 1,
  globalSides: "Single",
  files: [
    { id: "A", name: "File A", originalPages: 1, overrides: { copies: null, sides: null } },
    { id: "B", name: "File B", originalPages: 3, overrides: { copies: null, sides: null } },
    { id: "C", name: "File C", originalPages: 1, overrides: { copies: null, sides: null } },
  ],
};

function reducer(state: PrintState, action: PrintAction): PrintState {
  switch (action.type) {
    case "SET_TAB":
      return { ...state, activeTab: action.payload };
    case "SET_GLOBAL_COPIES":
      return { ...state, globalCopies: action.payload };
    case "SET_GLOBAL_SIDES":
      return { ...state, globalSides: action.payload };
    case "SET_LOCAL_OVERRIDE":
      return {
        ...state,
        files: state.files.map((f) =>
          f.id === action.payload.fileId
            ? { ...f, overrides: { ...f.overrides, [action.payload.property]: action.payload.value } }
            : f
        ),
      };
    default:
      return state;
  }
}

const PrintContext = createContext<{ state: PrintState; dispatch: React.Dispatch<PrintAction> } | null>(null);

export function PrintProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return <PrintContext.Provider value={{ state, dispatch }}>{children}</PrintContext.Provider>;
}

export function usePrint() {
  const context = useContext(PrintContext);
  if (!context) throw new Error("usePrint must be used within a PrintProvider");
  return context;
}