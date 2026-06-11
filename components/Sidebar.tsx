/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { useEffect, useState } from 'react';
import { useSettings, useUI } from '../lib/state';
import c from 'classnames';
import { useLiveAPIContext } from '../contexts/LiveAPIContext';
import { useAuth, clearUserConversations, db, handleFirestoreError } from '../lib/auth';
import { useHistoryStore, HistoryItem } from '../lib/history';
import { AVAILABLE_LANGUAGES, AVAILABLE_VOICES } from '../lib/constants';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { X, Settings, Download, Trash2, Check, ExternalLink } from 'lucide-react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';

export default function Sidebar() {
  const { isSidebarOpen, toggleSidebar } = useUI();
  const {
    systemPrompt, voice, language1, language2, topic, autoDetect, customLanguages, medicalMode,
    setSystemPrompt, setVoice, setLanguage1, setLanguage2, setTopic, setAutoDetect, setMedicalMode
  } = useSettings();
  const { connected } = useLiveAPIContext();
  const { user } = useAuth();
  const { history, setHistory } = useHistoryStore();

  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }

    const path = `users/${user.id}/translations`;
    const q = query(
      collection(db, path),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: HistoryItem[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate() || new Date(),
      } as HistoryItem));
      setHistory(items);
    }, (error) => {
      handleFirestoreError(error, 'get' as any, path);
    });

    return () => unsubscribe();
  }, [user, setHistory]);

  const handleSave = () => {
    toggleSidebar();
  };

  const handleExport = () => {
    if (history.length === 0) {
      alert("No history to export.");
      return;
    }

    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.text('Dual Translator Chat History', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Exported on: ${new Date().toLocaleString()}`, 14, 30);
    doc.text('Powered by Eburon AI', 14, 36);
    
    const tableData = history.map(item => [
      new Date(item.timestamp).toLocaleString(),
      item.sourceText,
      item.translatedText
    ]);

    autoTable(doc, {
      startY: 40,
      head: [['Time', 'Source Text', 'Translation']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [68, 141, 255] },
      styles: { fontSize: 9, cellPadding: 3 },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 70 },
        2: { cellWidth: 75 }
      }
    });

    doc.save('dual_translator_history.pdf');
  };

  const handleClearHistory = async () => {
    if (!user) return;
    if (confirm('Are you sure you want to clear your translation history?')) {
      await clearUserConversations(user.id);
    }
  };

  return (
    <aside className={c('sidebar', { open: isSidebarOpen })}>
      <div className="sidebar-header">
        <div className="flex items-center gap-2">
          <Settings size={20} className="text-gray-400" />
          <h3 className="text-lg font-medium">Settings</h3>
        </div>
        <button onClick={toggleSidebar} className="close-button p-1 hover:bg-gray-800 rounded-full transition-colors">
          <X size={24} />
        </button>
      </div>
      <div className="sidebar-content">
        <div className="sidebar-section">
          <fieldset disabled={connected}>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
              Languages & Voice
            </label>
            <div className="flex flex-col gap-4">
              <label>
                Staff Language (Language 1)
                <select
                  value={language1}
                  onChange={e => setLanguage1(e.target.value)}
                  className="w-full"
                >
                  {[...AVAILABLE_LANGUAGES.filter(l => l.value !== 'auto'), ...customLanguages].map(lang => (
                    <option key={lang.value} value={lang.value}>
                      {lang.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Guest Language (Language 2)
                <div className="flex flex-col gap-2">
                  <select
                    value={language2}
                    onChange={e => setLanguage2(e.target.value)}
                    disabled={autoDetect}
                    className="w-full"
                  >
                    {[...AVAILABLE_LANGUAGES.filter(l => l.value !== 'auto'), ...customLanguages].map(lang => (
                      <option key={lang.value} value={lang.value}>
                        {lang.name}
                      </option>
                    ))}
                  </select>
                  <label className="checkbox-label flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-blue-500"
                      checked={autoDetect}
                      onChange={e => setAutoDetect(e.target.checked)}
                    />
                    <span className="text-sm">Auto-detect Guest Language</span>
                  </label>
                </div>
              </label>

              <label>
                AI Voice
                <select
                  value={voice}
                  onChange={e => setVoice(e.target.value)}
                  className="w-full"
                >
                  {AVAILABLE_VOICES.map(v => (
                    <option key={v.value} value={v.value}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-col gap-2 mt-6">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Translation Mode</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  className={c("flex items-center justify-center p-2 rounded-lg border text-sm transition-all", medicalMode ? "bg-blue-900/30 border-blue-500 text-blue-400" : "bg-gray-800/50 border-gray-700 text-gray-400")}
                  onClick={() => setMedicalMode(true)}
                >
                  <Check size={14} className={c("mr-2", medicalMode ? "opacity-100" : "opacity-0")} />
                  Medical
                </button>
                <button
                  className={c("flex items-center justify-center p-2 rounded-lg border text-sm transition-all", !medicalMode ? "bg-blue-900/30 border-blue-500 text-blue-400" : "bg-gray-800/50 border-gray-700 text-gray-400")}
                  onClick={() => setMedicalMode(false)}
                >
                  <Check size={14} className={c("mr-2", !medicalMode ? "opacity-100" : "opacity-0")} />
                  General
                </button>
              </div>
            </div>
          </fieldset>
          <button
            onClick={handleSave}
            className="save-settings-button mt-6 w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl shadow-lg transition-all"
            disabled={connected}
          >
            Apply Settings
          </button>
        </div>
        <div className="sidebar-section history-section flex-1 mt-8 min-h-0 flex flex-col">
          <div className="sidebar-section-title-wrapper flex items-center justify-between mb-4">
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Translation History</h4>
            <div className="flex gap-1">
              <button
                onClick={handleExport}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-md transition-all flex items-center gap-1.5 text-xs"
                disabled={history.length === 0}
                title="Export as PDF"
              >
                <Download size={14} />
              </button>
              <button
                onClick={handleClearHistory}
                className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-md transition-all flex items-center gap-1.5 text-xs"
                disabled={history.length === 0}
                title="Clear History"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          <div className="history-list overflow-y-auto pr-1 flex-1">
            {history.length > 0 ? (
              history.map(item => (
                <div key={item.id} className="history-item mb-3 bg-gray-800/30 border border-gray-700/50 p-3 rounded-xl">
                  <div className="history-item-header flex justify-between items-center mb-2">
                    <span className="text-[10px] text-gray-500 font-mono">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-[10px] text-blue-400 font-bold uppercase tracking-tighter">
                      {item.lang2}
                    </span>
                  </div>
                  <div className="text-sm text-gray-200 mb-1">
                    <span className="text-[10px] text-gray-500 mr-2">S</span> {item.sourceText}
                  </div>
                  <div className="text-sm text-white font-medium">
                    <span className="text-[10px] text-gray-500 mr-2">T</span> {item.translatedText}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-10 opacity-30">
                <Trash2 size={40} className="mb-2" />
                <p className="text-sm">No history yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="sidebar-footer p-4 border-t border-gray-800 text-center">
        <span className="text-xs text-gray-600 font-medium tracking-widest uppercase">Powered by Eburon AI</span>
      </div>
    </aside>
  );
}
