"use client";

import { usePrint } from "./store";

export default function PrintConfigurator() {
  const { state, dispatch } = usePrint();

  const getEffectiveSettings = (file: typeof state.files[0]) => ({
    copies: file.overrides.copies !== null ? file.overrides.copies : state.globalCopies,
    sides: file.overrides.sides !== null ? file.overrides.sides : state.globalSides,
  });

  const checkDuplexError = (file: typeof state.files[0]) => {
    const { copies, sides } = getEffectiveSettings(file);
    return sides === "Double" && (file.originalPages * copies) < 2;
  };

  const hasAnyErrors = state.files.some(checkDuplexError);
  const totalCost = state.files.reduce((acc, file) => acc + (getEffectiveSettings(file).copies * 15), 0);

  return (
    <div className="min-h-screen bg-[#121212] text-gray-100 flex justify-center py-10 px-4 font-sans">
      <div className="w-full max-w-md bg-[#1e1e1e] rounded-2xl shadow-2xl overflow-hidden border border-gray-800 flex flex-col h-[850px]">
        
        <div className="p-6 bg-[#252526] border-b border-gray-800">
          <h1 className="text-xl font-bold text-white mb-2 tracking-wide">PrintEasy</h1>
          <div className="bg-[#1e1e1e] rounded-xl p-4 flex flex-col items-center border border-gray-700">
            <div className="w-16 h-20 bg-gray-100 rounded shadow-inner mb-3 flex items-center justify-center text-[#121212] font-bold text-2xl">PE</div>
            <h2 className="text-lg font-semibold">{state.files.length} Documents</h2>
            <p className="text-sm text-gray-400 mt-1">A4 • {state.globalSides} • B&W</p>
          </div>
        </div>

        <div className="flex border-b border-gray-800">
          <button
            onClick={() => dispatch({ type: "SET_TAB", payload: "All" })}
            className={`flex-1 py-4 text-sm font-semibold transition-colors ${state.activeTab === "All" ? "text-yellow-400 border-b-2 border-yellow-400 bg-[#2d2d2d]" : "text-gray-400 hover:text-white"}`}
          >
            All (Global)
          </button>
          <button
            onClick={() => dispatch({ type: "SET_TAB", payload: "Files" })}
            className={`flex-1 py-4 text-sm font-semibold transition-colors ${state.activeTab === "Files" ? "text-yellow-400 border-b-2 border-yellow-400 bg-[#2d2d2d]" : "text-gray-400 hover:text-white"}`}
          >
            Files (Overrides)
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          
          {state.activeTab === "All" && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Global Configuration</h3>
              <div className="bg-[#252526] p-4 rounded-xl border border-gray-700">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <p className="text-white font-medium">Print Type</p>
                    <p className="text-xs text-gray-400">A4 Document</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#1e1e1e] p-3 rounded-lg border border-gray-700 flex flex-col justify-between">
                    <span className="text-xs text-gray-400 mb-2">Copies (All)</span>
                    <div className="flex items-center justify-between">
                      <button onClick={() => dispatch({ type: "SET_GLOBAL_COPIES", payload: Math.max(1, state.globalCopies - 1) })} className="w-8 h-8 rounded-full bg-[#333] hover:bg-[#444] text-white">-</button>
                      <span className="font-semibold text-lg">{state.globalCopies}</span>
                      <button onClick={() => dispatch({ type: "SET_GLOBAL_COPIES", payload: state.globalCopies + 1 })} className="w-8 h-8 rounded-full bg-[#333] hover:bg-[#444] text-white">+</button>
                    </div>
                  </div>

                  <div className="bg-[#1e1e1e] p-3 rounded-lg border border-gray-700 flex flex-col justify-between">
                    <span className="text-xs text-gray-400 mb-2">Sides (All)</span>
                    <button onClick={() => dispatch({ type: "SET_GLOBAL_SIDES", payload: state.globalSides === "Single" ? "Double" : "Single" })} className="w-full py-2 bg-[#333] hover:bg-[#444] rounded text-sm font-semibold">
                      {state.globalSides}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {state.activeTab === "Files" && (
            <div className="space-y-4 animate-fade-in">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Local Overrides</h3>
              
              {state.files.map((file) => {
                const effective = getEffectiveSettings(file);
                const hasError = checkDuplexError(file);

                return (
                  <div key={file.id} className={`p-4 rounded-xl border transition-colors ${hasError ? 'border-red-500 bg-[#2a1212]' : 'border-gray-700 bg-[#252526]'}`}>
                    <div className="mb-4">
                      <h4 className="text-white font-medium">{file.name}</h4>
                      <p className="text-xs text-gray-400">{file.originalPages} Original Page(s)</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-[#1e1e1e] p-3 rounded-lg border border-gray-700">
                        <span className="text-xs text-gray-400 mb-2 block">Copies</span>
                        <div className="flex items-center justify-between">
                          <button onClick={() => dispatch({ type: "SET_LOCAL_OVERRIDE", payload: { fileId: file.id, property: "copies", value: Math.max(1, effective.copies - 1) } })} className="w-7 h-7 rounded-full bg-[#333] hover:bg-[#444] text-white">-</button>
                          <span className={file.overrides.copies !== null ? "text-yellow-400 font-bold" : "text-white"}>{effective.copies}</span>
                          <button onClick={() => dispatch({ type: "SET_LOCAL_OVERRIDE", payload: { fileId: file.id, property: "copies", value: effective.copies + 1 } })} className="w-7 h-7 rounded-full bg-[#333] hover:bg-[#444] text-white">+</button>
                        </div>
                      </div>

                      <div className="bg-[#1e1e1e] p-3 rounded-lg border border-gray-700">
                        <span className="text-xs text-gray-400 mb-2 block">Sides</span>
                        <button
                          onClick={() => dispatch({ type: "SET_LOCAL_OVERRIDE", payload: { fileId: file.id, property: "sides", value: effective.sides === "Single" ? "Double" : "Single" } })}
                          className={`w-full py-1.5 rounded text-sm font-semibold ${file.overrides.sides !== null ? "bg-yellow-500/20 text-yellow-400" : "bg-[#333] hover:bg-[#444]"}`}
                        >
                          {effective.sides}
                        </button>
                      </div>
                    </div>

                    {hasError && (
                      <div className="mt-3 p-3 bg-red-900/30 border border-red-500/50 rounded-lg">
                        <p className="text-xs text-red-400 leading-relaxed">
                          Insufficient pages. Add more pages or increase copies to enable Double Sided printing.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          
          {hasAnyErrors && state.activeTab === "All" && (
             <div className="p-4 mt-4 bg-red-900/20 border border-red-500/30 rounded-xl animate-fade-in">
               <p className="text-sm text-red-400">⚠️ One or more files have conflicts with the Double Sided setting. Please resolve them in the Files tab.</p>
             </div>
          )}
        </div>

        <div className="p-4 bg-[#1e1e1e] border-t border-gray-800 flex justify-between items-center">
          <button className="px-6 py-3 bg-[#333] hover:bg-[#444] rounded-lg text-sm font-medium transition-colors">Options</button>
          <button 
            className={`px-8 py-3 rounded-lg text-sm font-bold text-[#121212] transition-colors flex items-center gap-2 ${hasAnyErrors ? "bg-gray-600 cursor-not-allowed" : "bg-yellow-400 hover:bg-yellow-300"}`}
            disabled={hasAnyErrors}
          >
            Review <span className="opacity-50">|</span> ₹{totalCost}.00
          </button>
        </div>
      </div>
    </div>
  );
}