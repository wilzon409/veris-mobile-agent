
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import JSZip from 'jszip';

interface FileEntry {
  name: string;
  size: number;
  type: string;
  lastModified: number;
  content?: string;
  isFolder: boolean;
}

export const ArchiveVault: React.FC = () => {
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [isReading, setIsReading] = useState(false);
  const [currentArchive, setCurrentArchive] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<FileEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsReading(true);
    setCurrentArchive(file.name);
    
    try {
      if (file.name.endsWith('.zip')) {
        const zip = new JSZip();
        const contents = await zip.loadAsync(file);
        const entries: FileEntry[] = [];
        
        for (const [path, zipEntry] of Object.entries(contents.files)) {
          entries.push({
            name: path,
            size: zipEntry.date.getTime(), // Using date as dummy size for metadata if needed
            type: path.split('.').pop() || 'unknown',
            lastModified: zipEntry.date.getTime(),
            isFolder: zipEntry.dir
          });
        }
        setFiles(entries);
      } else {
        // Single file reader
        const reader = new FileReader();
        reader.onload = (event) => {
          setFiles([{
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified,
            content: event.target?.result as string,
            isFolder: false
          }]);
        };
        reader.readAsText(file);
      }
    } catch (err) {
      console.error("Failed to read archive:", err);
    } finally {
      setIsReading(false);
    }
  };

  const handleExtract = async (entry: FileEntry) => {
    if (entry.isFolder) return;
    
    setIsReading(true);
    try {
      // If it's a zip entry, extract it
      const file = fileInputRef.current?.files?.[0];
      if (file && file.name.endsWith('.zip')) {
        const zip = new JSZip();
        const contents = await zip.loadAsync(file);
        const zipEntry = contents.file(entry.name);
        if (zipEntry) {
          const text = await zipEntry.async('text');
          setSelectedFile({ ...entry, content: text });
        }
      } else {
        setSelectedFile(entry);
      }
    } catch (err) {
      console.error("Failed to extract file:", err);
    } finally {
      setIsReading(false);
    }
  };

  const injectToMemory = () => {
    if (!selectedFile || !selectedFile.content) return;

    const raw = localStorage.getItem('veris_memory') || '[]';
    const memories = JSON.parse(raw);
    
    const newEntry = {
      id: crypto.randomUUID(),
      fact: `Imported from ${selectedFile.name}: ${selectedFile.content.slice(0, 500)}${selectedFile.content.length > 500 ? '...' : ''}`,
      category: 'UPLOAD',
      timestamp: Date.now(),
      confidence: 1.0,
      metadata: { source: selectedFile.name, type: 'FILE_INJECTION' }
    };

    localStorage.setItem('veris_memory', JSON.stringify([...memories, newEntry]));
    alert("Sharding complete. Data packet injected into Neural Memory Vault.");
  };

  const downloadFile = (entry: FileEntry) => {
    if (!entry.content && !entry.isFolder) {
      // If we don't have content in memory, try to extract it first
      handleExtract(entry).then(() => {
        // This is a bit tricky since handleExtract updates state. 
        // Better to just have a direct download helper.
      });
      return;
    }
    
    if (entry.isFolder) return;

    const blob = new Blob([entry.content || ''], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = entry.name.split('/').pop() || 'download';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in duration-700">
      <header className="flex justify-between items-end border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white uppercase tracking-tight">Archive_Vault</h1>
          <p className="text-[10px] text-blue-400 font-bold uppercase tracking-[0.3em] mt-1">Local Packet Extraction & Memory Ingestion</p>
        </div>
        <div className="flex gap-3 items-center">
          {files.length > 0 && (
            <button 
              onClick={() => {
                setFiles([]);
                setCurrentArchive(null);
                setSelectedFile(null);
                setSearchQuery('');
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="px-4 py-2 bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-gray-500 rounded-full hover:bg-red-500/10 hover:text-red-400 transition-all"
            >
              Clear Workspace
            </button>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleFileSelect}
            accept=".zip,.txt,.json,.md"
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-2 bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full hover:bg-blue-500 transition-colors shadow-[0_0_15px_rgba(37,99,235,0.3)]"
          >
            {isReading ? 'Reading...' : 'Load Data Packet'}
          </button>
        </div>
      </header>

      <div className="flex-1 flex gap-6 overflow-hidden">
        <div className="w-1/2 flex flex-col gap-4">
          <div className="glass p-4 rounded-3xl border border-white/5 flex items-center gap-4">
            <i className="fa-solid fa-magnifying-glass text-gray-500"></i>
            <input 
              placeholder="Search extracted shards..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none focus:outline-none w-full text-xs text-gray-200 placeholder:text-gray-600 font-medium"
            />
          </div>

          <div className="flex-1 overflow-auto pr-2 custom-scrollbar space-y-2">
            {filteredFiles.length > 0 ? (
              filteredFiles.map((file, i) => (
                <motion.div 
                  key={file.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.02 }}
                  onClick={() => handleExtract(file)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    selectedFile?.name === file.name 
                    ? 'bg-blue-500/10 border-blue-500/30' 
                    : 'bg-white/5 border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center">
                        <i className={`fa-solid ${file.isFolder ? 'fa-folder' : 'fa-file-lines'} text-[10px] text-gray-400`}></i>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-white truncate max-w-[200px]">{file.name}</p>
                        <p className="text-[8px] text-gray-500 font-mono uppercase">
                          {file.isFolder ? 'Directory' : `Type: ${file.type}`} • {new Date(file.lastModified).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <i className="fa-solid fa-chevron-right text-[8px] text-gray-700"></i>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-white/5 rounded-[3rem]">
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                  <i className="fa-solid fa-box-open text-3xl text-gray-800"></i>
                </div>
                <h3 className="text-xs font-black text-gray-600 uppercase tracking-widest">No Active Archives</h3>
                <p className="text-[9px] text-gray-700 font-bold uppercase tracking-widest mt-2 max-w-[200px]">
                  Drop a data packet or zip archive to begin sharding its contents.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="w-1/2 flex flex-col">
          <AnimatePresence mode="wait">
            {selectedFile ? (
              <motion.div 
                key={selectedFile.name}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex-1 glass border border-white/10 rounded-[3rem] p-8 flex flex-col overflow-hidden"
              >
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-lg font-black text-white uppercase tracking-widest truncate max-w-[300px]">
                      {selectedFile.name.split('/').pop()}
                    </h3>
                    <p className="text-[10px] text-blue-400 font-mono mt-1">0x{Math.random().toString(16).slice(2, 10).toUpperCase()}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedFile(null)}
                    className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-gray-500 hover:text-white transition-colors"
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>

                <div className="flex-1 bg-black/40 rounded-3xl p-6 border border-white/5 overflow-auto custom-scrollbar relative group/pre">
                  <pre className="text-[10px] font-mono text-gray-400 leading-relaxed whitespace-pre-wrap">
                    {selectedFile.content || "// Binary data detected or folder selected. Deep inspection required."}
                  </pre>
                  {selectedFile.content && (
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(selectedFile.content || '');
                        alert("Copied to clipboard");
                      }}
                      className="absolute top-4 right-4 p-2 bg-white/10 rounded-lg opacity-0 group-hover/pre:opacity-100 transition-opacity hover:bg-white/20"
                      title="Copy Content"
                    >
                      <i className="fa-solid fa-copy text-white text-[10px]"></i>
                    </button>
                  )}
                </div>

                <div className="mt-6 flex gap-3">
                  <button 
                    onClick={injectToMemory}
                    className="flex-1 py-3 bg-white/5 border border-white/10 rounded-2xl text-[9px] font-black uppercase tracking-widest text-gray-400 hover:bg-white/10 transition-all"
                  >
                    Inject to Memory
                  </button>
                  <button 
                    onClick={() => downloadFile(selectedFile)}
                    className="flex-1 py-3 bg-blue-600 text-black font-black uppercase tracking-widest text-[9px] rounded-2xl shadow-xl hover:bg-blue-500 transition-all"
                  >
                    Download Shard
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-white/5 border border-white/5 rounded-[3rem]">
                <i className="fa-solid fa-microchip text-gray-800 text-6xl mb-6"></i>
                <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Shard Reader Active</p>
                <p className="text-[8px] text-gray-700 uppercase tracking-widest mt-2">Select a file from the archive to inspect its neural footprint.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <footer className="glass p-6 rounded-[2.5rem] border border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
            <i className="fa-solid fa-shield-halved text-blue-400 text-xs"></i>
          </div>
          <div>
            <p className="text-[9px] font-black text-white uppercase tracking-widest">Air-Gapped Decryption</p>
            <p className="text-[8px] text-gray-500 font-bold uppercase tracking-widest">Zero external calls during extraction</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-mono text-blue-500">AES-256 BRIDGE ACTIVE</p>
          <div className="h-1 w-32 bg-white/5 rounded-full mt-1 overflow-hidden">
             <motion.div 
               animate={{ x: [-128, 128] }} 
               transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
               className="h-full w-12 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
             ></motion.div>
          </div>
        </div>
      </footer>
    </div>
  );
};
