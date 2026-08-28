import React, { useState, useRef } from 'react';
import { 
  X, 
  Sparkles, 
  Link as LinkIcon, 
  FileText, 
  Upload, 
  MapPin, 
  Plus, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';
import { CivicDecision } from '../types';
import { trackDocumentAnalysis, trackEvent } from '../utils/analytics';

interface DocumentAnalyzerModalProps {
  isOpen: boolean;
  contextAddress: string;
  onClose: () => void;
  onAddDecisionToFeed: (decision: CivicDecision) => void;
}

export const DocumentAnalyzerModal: React.FC<DocumentAnalyzerModalProps> = ({
  isOpen,
  contextAddress,
  onClose,
  onAddDecisionToFeed,
}) => {
  const [activeTab, setActiveTab] = useState<'pdf' | 'text' | 'url'>('pdf');
  const [inputUrl, setInputUrl] = useState('');
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [pipelineStep, setPipelineStep] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [extractedItems, setExtractedItems] = useState<CivicDecision[]>([]);
  const [addedItemIds, setAddedItemIds] = useState<string[]>([]);

  if (!isOpen) return null;

  const sampleSnippets = [
    {
      title: 'City Council Rezoning Docket Excerpt (Sample)',
      text: `ORDINANCE NO. 2026-441-Z: AN ORDINANCE AMENDING TITLE 17 OF THE MUNICIPAL CODE TO REZONE PARCEL APN 408-112 ALONG OAKLAND AVENUE FROM R-1 (SINGLE FAMILY RESIDENTIAL) TO R-3 (MEDIUM DENSITY MULTIFAMILY RESIDENTIAL) WITH SPECIAL USE PERMIT FOR SENIOR HOUSING; REQUIRING 20% DEED-RESTRICTED UNITS AT OR BELOW 50% AMI; PROVIDING FOR SIDEWALK SETBACK OF 15 FEET AND ON-SITE STORMWATER RETENTION BASIN. PASSED BY ROLL CALL VOTE 6-1 ON SECOND READING.`,
    },
    {
      title: 'Safe Streets & School Crosswalks Hearing (Sample)',
      text: `RESOLUTION NO. 2026-88: AUTHORIZING $450,000 FOR RAISED CROSSWALK SPEED TABLES AND RAPID FLASHING BEACONS ON ELM STREET AND WASHINGTON BLVD NEAR LINCOLN ELEMENTARY SCHOOL. ROLL CALL VOTE: 5 AYES, 0 NOES. ADOPTED.`,
    },
  ];

  const handleFileChange = (file: File) => {
    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      setErrorMsg('Please select a valid PDF agenda file.');
      return;
    }
    setErrorMsg(null);
    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1] || result;
      setPdfBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleRunPipeline = async () => {
    if (activeTab === 'pdf' && !pdfBase64) {
      setErrorMsg('Please upload a PDF meeting agenda file to extract.');
      return;
    }
    if (activeTab === 'text' && !inputText.trim()) {
      setErrorMsg('Please paste official legal text or meeting minutes.');
      return;
    }
    if (activeTab === 'url' && !inputUrl.trim()) {
      setErrorMsg('Please provide a URL to an official city portal agenda.');
      return;
    }

    const docLength = activeTab === 'pdf' ? (selectedFile?.size || 0) : (activeTab === 'url' ? inputUrl.length : inputText.length);
    trackDocumentAnalysis(activeTab === 'text' ? 'paste' : activeTab, docLength);

    setLoading(true);
    setErrorMsg(null);
    setPipelineStep('Ingesting municipal document...');

    try {
      let endpoint = '/api/extract-text';
      let payload: any = { residentAddress: contextAddress, language: 'English' };

      if (activeTab === 'pdf') {
        endpoint = '/api/extract-pdf';
        payload.pdfBase64 = pdfBase64;
        payload.filename = selectedFile?.name || 'meeting_agenda.pdf';
        setPipelineStep('Parsing PDF legal terminology and docket numbers...');
      } else if (activeTab === 'url') {
        endpoint = '/api/extract-url';
        payload.url = inputUrl.trim();
        setPipelineStep(`Crawling verified public record at ${inputUrl.trim()}...`);
      } else {
        payload.text = inputText.trim();
        setPipelineStep('Translating legislative clauses into plain English...');
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Extraction failed: ${res.statusText}`);
      }

      const data = await res.json();
      if (data.decisions && data.decisions.length > 0) {
        setExtractedItems(data.decisions);
        setPipelineStep(null);
      } else {
        setErrorMsg('No distinct council decisions or ordinances could be extracted from this document.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Error executing translation pipeline.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSingleDecision = (decision: CivicDecision) => {
    onAddDecisionToFeed(decision);
    setAddedItemIds((prev) => [...prev, decision.id]);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#162737]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
      <div 
        className="bg-white dark:bg-[#1D3144] text-[#162737] dark:text-[#F7F9FB] w-full max-w-3xl border border-[#688CA5]/25 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-colors duration-200"
        role="dialog"
        aria-labelledby="analyzer-modal-title"
      >
        {/* Header */}
        <div className="p-5 border-b border-[#688CA5]/20 bg-[#F4F7F9] dark:bg-[#162737] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#162737] border border-[#304B65] flex items-center justify-center text-[#E84855] shrink-0 shadow-xs">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 id="analyzer-modal-title" className="text-base font-poppins font-bold flex items-center gap-2 text-[#162737] dark:text-[#F7F9FB]">
                Analyze Meeting Docket & Ordinance
              </h3>
              <p className="text-xs font-inter text-[#536B82] dark:text-[#8EAEC6]">
                Upload official city agendas, PDFs, or paste municipal legal text for instant plain-English analysis
              </p>
            </div>
          </div>
          <button
            id="close-analyzer-btn"
            type="button"
            onClick={onClose}
            className="p-2 text-[#536B82] dark:text-[#8EAEC6] hover:text-[#162737] dark:hover:text-[#F7F9FB] rounded-lg border border-[#688CA5]/30 hover:bg-[#F4F7F9] dark:hover:bg-[#233B52] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-[#688CA5]/20 bg-[#F4F7F9] dark:bg-[#162737]">
          <button
            id="tab-pdf"
            type="button"
            onClick={() => {
              setActiveTab('pdf');
              setErrorMsg(null);
            }}
            className={`flex-1 py-3 text-xs font-poppins font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              activeTab === 'pdf'
                ? 'bg-white dark:bg-[#1D3144] text-[#48C3B5] border-b-2 border-[#48C3B5]'
                : 'text-[#536B82] dark:text-[#8EAEC6] hover:text-[#162737] dark:hover:text-[#F7F9FB]'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload PDF Agenda</span>
          </button>

          <button
            id="tab-text"
            type="button"
            onClick={() => {
              setActiveTab('text');
              setErrorMsg(null);
            }}
            className={`flex-1 py-3 text-xs font-poppins font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              activeTab === 'text'
                ? 'bg-white dark:bg-[#1D3144] text-[#48C3B5] border-b-2 border-[#48C3B5]'
                : 'text-[#536B82] dark:text-[#8EAEC6] hover:text-[#162737] dark:hover:text-[#F7F9FB]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Paste Legal Text</span>
          </button>

          <button
            id="tab-url"
            type="button"
            onClick={() => {
              setActiveTab('url');
              setErrorMsg(null);
            }}
            className={`flex-1 py-3 text-xs font-poppins font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              activeTab === 'url'
                ? 'bg-white dark:bg-[#1D3144] text-[#48C3B5] border-b-2 border-[#48C3B5]'
                : 'text-[#536B82] dark:text-[#8EAEC6] hover:text-[#162737] dark:hover:text-[#F7F9FB]'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>Official Portal URL</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-white dark:bg-[#1D3144] font-inter">
          {/* Tab 1: PDF Upload with Drag & Drop */}
          {activeTab === 'pdf' && (
            <div className="space-y-4">
              <div
                id="pdf-dropzone"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`p-8 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2.5 ${
                  isDragging
                    ? 'border-[#48C3B5] bg-[#48C3B5]/10'
                    : selectedFile
                    ? 'border-[#48C3B5] bg-[#F4F7F9] dark:bg-[#162737]'
                    : 'border-[#688CA5]/40 bg-[#F4F7F9] dark:bg-[#162737] hover:bg-[#EAEFF4] dark:hover:bg-[#233B52]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileChange(e.target.files[0]);
                    }
                  }}
                  className="hidden"
                />

                <div className="w-12 h-12 rounded-xl bg-[#162737] text-[#48C3B5] border border-[#304B65] flex items-center justify-center shadow-xs">
                  <Upload className="w-6 h-6" />
                </div>

                {selectedFile ? (
                  <div className="space-y-1">
                    <span className="font-poppins font-bold text-[#162737] dark:text-[#F7F9FB] text-sm block">
                      {selectedFile.name}
                    </span>
                    <span className="text-xs text-[#536B82] dark:text-[#8EAEC6]">
                      {(selectedFile.size / 1024).toFixed(1)} KB • Click or drop to replace
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <span className="font-poppins font-bold text-[#162737] dark:text-[#F7F9FB] text-sm block">
                      Drag & Drop Official Council Agenda PDF here
                    </span>
                    <span className="text-xs text-[#536B82] dark:text-[#8EAEC6]">
                      or click to browse local files (supports multi-page agendas)
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Text paste with sample snippets */}
          {activeTab === 'text' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-poppins font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6]">
                  Paste Legal Ordinance Text / Minutes
                </label>
                <div className="flex items-center gap-1 text-[11px] text-[#536B82] dark:text-[#8EAEC6]">
                  <span>Samples:</span>
                  {sampleSnippets.map((sample, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setInputText(sample.text)}
                      className="text-[#48C3B5] hover:underline px-1.5 cursor-pointer font-bold"
                    >
                      Sample {i + 1}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste legal ordinance text, zoning notice, or city council minutes..."
                rows={6}
                className="w-full p-3.5 bg-[#F4F7F9] dark:bg-[#162737] text-[#162737] dark:text-[#F7F9FB] placeholder-[#688CA5] text-xs sm:text-sm font-inter rounded-xl border border-[#688CA5]/30 focus:border-[#48C3B5] focus:outline-hidden transition-all"
              />
            </div>
          )}

          {/* Tab 3: URL input */}
          {activeTab === 'url' && (
            <div className="space-y-3">
              <label className="text-xs font-poppins font-bold uppercase tracking-wider text-[#536B82] dark:text-[#8EAEC6] block">
                Official City Portal / Legistar Agenda URL
              </label>
              <input
                type="url"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="https://sanfrancisco.legistar.com/View.ashx?M=A&ID=..."
                className="w-full px-4 py-2.5 bg-[#F4F7F9] dark:bg-[#162737] text-[#162737] dark:text-[#F7F9FB] placeholder-[#688CA5] text-sm font-inter rounded-xl border border-[#688CA5]/30 focus:border-[#48C3B5] focus:outline-hidden transition-all"
              />
            </div>
          )}

          {/* Execute Button: Signal Red */}
          <button
            id="run-pipeline-btn"
            type="button"
            onClick={handleRunPipeline}
            disabled={loading}
            className="w-full py-3 bg-[#E84855] hover:bg-[#D63946] disabled:opacity-50 text-white font-poppins text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-[#E84855]/25"
          >
            <Sparkles className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? pipelineStep || 'Translating docket...' : 'Extract & Generate Plain-English Briefs'}</span>
          </button>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 bg-[#162737] border border-[#E84855]/60 rounded-xl text-[#E84855] text-xs flex items-center gap-2 font-inter shadow-xs">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Extracted Decisions Feed Integration */}
          {extractedItems.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-[#688CA5]/20">
              <div className="flex items-center justify-between">
                <span className="font-poppins text-xs font-bold uppercase tracking-wider text-[#48C3B5]">
                  Extracted {extractedItems.length} Municipal Dockets:
                </span>
                <span className="text-xs text-[#536B82] dark:text-[#8EAEC6]">
                  Click to add directly to your neighborhood feed
                </span>
              </div>

              <div className="space-y-3">
                {extractedItems.map((item) => {
                  const isAdded = addedItemIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="p-4 bg-[#F4F7F9] dark:bg-[#162737] rounded-xl border border-[#688CA5]/25 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-mono font-bold bg-[#162737] text-[#48C3B5] px-2 py-0.5 rounded border border-[#304B65] shadow-xs">
                            Docket #{item.decisionNumber}
                          </span>
                          <h4 className="font-poppins font-bold text-[#162737] dark:text-[#F7F9FB] text-sm sm:text-base mt-1">
                            {item.title}
                          </h4>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddSingleDecision(item)}
                          disabled={isAdded}
                          className={`px-3 py-1.5 rounded-lg text-xs font-poppins font-bold uppercase tracking-wider transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                            isAdded
                              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-700/60'
                              : 'bg-[#48C3B5] hover:bg-[#36B4A6] text-[#162737] shadow-xs'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Added to Feed</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add to Live Feed</span>
                            </>
                          )}
                        </button>
                      </div>

                      <p className="text-xs sm:text-sm font-inter text-[#162737] dark:text-[#F7F9FB] leading-relaxed">
                        {item.plainEnglishSummary}
                      </p>

                      <div className="flex items-center gap-2 text-xs font-inter text-[#536B82] dark:text-[#8EAEC6] pt-1">
                        <MapPin className="w-3.5 h-3.5 text-[#E84855] shrink-0" />
                        <span>{item.location.addressOrArea} ({item.location.neighborhood})</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#F4F7F9] dark:bg-[#162737] border-t border-[#688CA5]/20 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-[#162737] hover:bg-[#233B52] text-[#F7F9FB] rounded-lg font-poppins text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border border-[#304B65]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
